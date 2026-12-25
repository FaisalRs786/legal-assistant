"""
FastAPI web server & REST API for the Legal Assistant Web UI.
Reuses 100% of the existing LangGraph agents, services, auth, and PostgreSQL layer.

Run with:
    python api.py
or:
    uvicorn api:app --host 127.0.0.1 --port 8000
"""
import hashlib
import os
from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path
from typing import List, Optional

import uvicorn
from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from pydantic import BaseModel

from lawyer_agent.auth import (
    authenticate_with_reason,
    get_user,
    is_admin,
    mask_email,
    register_user,
    seed_default_admin,
)
from lawyer_agent.chat_history import clear_history, load_history
from lawyer_agent.chat_service import chat_turn
from lawyer_agent.config.settings import BASE_DIR, DATABASE_URL
from lawyer_agent.db import fetch_all, init_db
from lawyer_agent.notifications import email_configured, send_welcome_email
from lawyer_agent.services import admin_service as admin_svc
from lawyer_agent.services import appointment_service as svc

WEB_DIR = BASE_DIR / "web"
SESSION_COOKIE = "legal_assistant_session"
SESSION_MAX_AGE = 60 * 60 * 24 * 7  # 7 days

_secret_seed = os.getenv("APP_SECRET") or f"{DATABASE_URL}:legal-assistant-session"
_serializer = URLSafeTimedSerializer(hashlib.sha256(_secret_seed.encode("utf-8")).hexdigest())


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    seed_default_admin()
    yield


app = FastAPI(title="Legal Assistant API", lifespan=lifespan)
WEB_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/static", StaticFiles(directory=str(WEB_DIR)), name="static")


# ---------------------------------------------------------------- helpers
def _parse_iso_dt(value: str) -> datetime:
    try:
        return datetime.fromisoformat(value.strip())
    except Exception:
        raise HTTPException(status_code=400, detail=f"Invalid datetime format: {value}")


def _set_session_cookie(response: Response, username: str) -> None:
    token = _serializer.dumps({"u": username})
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=SESSION_MAX_AGE,
    )


def _public_user(user: dict) -> dict:
    return {
        "username": user["username"],
        "first_name": user["first_name"],
        "last_name": user["last_name"],
        "email": user["email"],
        "masked_email": mask_email(user.get("email", "")),
        "mobile": user.get("mobile", ""),
        "cnic": user.get("cnic", ""),
        "role": user.get("role", "user"),
        "is_active": bool(user.get("is_active", True)),
    }


def get_current_user(request: Request) -> dict:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    try:
        payload = _serializer.loads(token, max_age=SESSION_MAX_AGE)
    except (BadSignature, SignatureExpired):
        raise HTTPException(status_code=401, detail="Session expired. Please sign in again.")
    user = get_user(payload.get("u", ""))
    if not user or not user.get("is_active", True):
        raise HTTPException(status_code=401, detail="Account inactive or not found.")
    return user


def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if not is_admin(user):
        raise HTTPException(status_code=403, detail="Administrator access required.")
    return user


def require_client(user: dict = Depends(get_current_user)) -> dict:
    if is_admin(user):
        raise HTTPException(status_code=403, detail="This action is for client accounts.")
    return user


# ---------------------------------------------------------------- schemas
class LoginRequest(BaseModel):
    username: str
    password: str


class RegisterRequest(BaseModel):
    first_name: str
    last_name: str
    username: str
    email: str
    mobile: str
    cnic: str
    password: str
    confirm_password: str


class ChatRequest(BaseModel):
    message: str


class BookRequest(BaseModel):
    lawyer_name: str
    date_slot: str


class CancelRequest(BaseModel):
    date_slot: str
    lawyer_name: str = ""


class RescheduleRequest(BaseModel):
    current_date_slot: str
    new_date_slot: str
    lawyer_name: str
    current_lawyer_name: str = ""


class AddSlotsRequest(BaseModel):
    lawyer_name: str
    specialization: str
    slots: List[str]


class EditLawyerRequest(BaseModel):
    current_lawyer_name: str
    new_lawyer_name: str
    new_specialization: str


class EditSlotRequest(BaseModel):
    lawyer_name: str
    old_slot: str
    new_slot: str
    reason: str = ""


class RemoveSlotRequest(BaseModel):
    lawyer_name: str
    slot: str
    reason: str = "Lawyer is unavailable due to an emergency."


class RemoveLawyerRequest(BaseModel):
    reason: str = "Lawyer is unavailable due to an emergency."


class AdminCancelBookingRequest(BaseModel):
    lawyer_name: str
    slot: str
    reason: str = "Lawyer is unavailable due to an emergency."


class AdminBookRequest(BaseModel):
    target_username: str
    lawyer_name: str
    slot: str


class AdminMoveBookingRequest(BaseModel):
    current_lawyer: str
    current_slot: str
    new_lawyer: str
    new_slot: str
    reason: str = ""


class AdminCreateUserRequest(BaseModel):
    first_name: str
    last_name: str
    username: str
    email: str
    mobile: str
    cnic: str
    password: str
    confirm_password: str
    role: str = "user"


class AdminUpdateUserRequest(BaseModel):
    first_name: str
    last_name: str
    email: str
    mobile: str
    cnic: str
    role: str
    is_active: bool


class AdminResetPasswordRequest(BaseModel):
    new_password: str
    confirm_password: str


# ---------------------------------------------------------------- Web Entry
@app.get("/")
def serve_index():
    return FileResponse(str(WEB_DIR / "index.html"))


# ---------------------------------------------------------------- Auth Routes
@app.get("/api/me")
def api_me(user: dict = Depends(get_current_user)):
    return {"user": _public_user(user), "email_configured": email_configured()}


@app.post("/api/auth/login")
def api_login(body: LoginRequest, response: Response):
    user, err = authenticate_with_reason(body.username, body.password)
    if not user:
        raise HTTPException(status_code=401, detail=err)
    _set_session_cookie(response, user["username"])
    return {"user": _public_user(user), "email_configured": email_configured()}


@app.post("/api/auth/register")
def api_register(body: RegisterRequest, response: Response):
    user, errors = register_user(
        body.first_name,
        body.last_name,
        body.username,
        body.email,
        body.mobile,
        body.cnic,
        body.password,
        body.confirm_password,
    )
    if errors or not user:
        raise HTTPException(status_code=400, detail=errors)
    if email_configured():
        send_welcome_email(user)
    _set_session_cookie(response, user["username"])
    return {"user": _public_user(user), "email_configured": email_configured()}


@app.post("/api/auth/logout")
def api_logout(response: Response):
    response.delete_cookie(SESSION_COOKIE)
    return {"ok": True}


# ---------------------------------------------------------------- Chat Routes
@app.get("/api/chat/history")
def api_chat_history(user: dict = Depends(get_current_user)):
    rows = load_history(user["username"], limit=100)
    return {
        "messages": [
            {
                "role": r["role"],
                "content": r["content"],
                "created_at": r["created_at"].isoformat() if r.get("created_at") else None,
            }
            for r in rows
        ]
    }


@app.post("/api/chat/send")
def api_chat_send(body: ChatRequest, user: dict = Depends(get_current_user)):
    text = (body.message or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")
    reply = chat_turn(user, text)
    return {"reply": reply}


@app.delete("/api/chat/history")
def api_chat_clear(user: dict = Depends(get_current_user)):
    clear_history(user["username"])
    return {"ok": True}


# ---------------------------------------------------------------- Client Routes
@app.get("/api/appointments/mine")
def api_my_appointments(user: dict = Depends(require_client)):
    rows = svc.my_appointments(user["username"])
    return {
        "appointments": [
            {
                "date_slot": r["date_slot"].isoformat(),
                "date_label": r["date_slot"].strftime("%a, %d %b %Y · %H:%M"),
                "lawyer_name": r["lawyer_name"],
                "lawyer_title": r["lawyer_name"].title(),
                "specialization": r["specialization"],
                "specialization_label": svc.pretty_spec(r["specialization"]),
            }
            for r in rows
        ]
    }


@app.get("/api/appointments/available")
def api_available_appointments(_user: dict = Depends(require_client)):
    now = datetime.now()
    rows = fetch_all(
        "SELECT date_slot, specialization, lawyer_name "
        "FROM appointments "
        "WHERE is_available = TRUE AND date_slot > :now "
        "ORDER BY date_slot, lawyer_name",
        {"now": now},
    )
    return {
        "slots": [
            {
                "date_slot": r["date_slot"].isoformat(),
                "date_only": r["date_slot"].strftime("%Y-%m-%d"),
                "date_label": r["date_slot"].strftime("%a, %d %b %Y"),
                "time_label": r["date_slot"].strftime("%H:%M"),
                "lawyer_name": r["lawyer_name"],
                "lawyer_title": r["lawyer_name"].title(),
                "specialization": r["specialization"],
                "specialization_label": svc.pretty_spec(r["specialization"]),
            }
            for r in rows
        ]
    }


@app.post("/api/appointments/book")
def api_book(body: BookRequest, user: dict = Depends(require_client)):
    return svc.book_slot(user["username"], body.lawyer_name, _parse_iso_dt(body.date_slot))


@app.post("/api/appointments/cancel")
def api_cancel(body: CancelRequest, user: dict = Depends(require_client)):
    return svc.cancel_slot(user["username"], _parse_iso_dt(body.date_slot), body.lawyer_name)


@app.post("/api/appointments/reschedule")
def api_reschedule(body: RescheduleRequest, user: dict = Depends(require_client)):
    return svc.reschedule_slot(
        user["username"],
        _parse_iso_dt(body.current_date_slot),
        _parse_iso_dt(body.new_date_slot),
        body.lawyer_name,
        body.current_lawyer_name,
    )


# ---------------------------------------------------------------- Admin Routes
@app.get("/api/admin/dashboard")
def api_admin_dashboard(_admin: dict = Depends(require_admin)):
    rows = admin_svc.list_all_appointments()
    total_slots = len(rows)
    available_slots = sum(1 for r in rows if r["is_available"])
    booked_slots = total_slots - available_slots
    occupancy = round((booked_slots / total_slots * 100), 1) if total_slots else 0.0

    by_lawyer = {}
    by_spec = {}
    for r in rows:
        l_key = r["lawyer_name"]
        s_key = r["specialization"]
        by_lawyer.setdefault(l_key, {"lawyer": l_key.title(), "specialization": svc.pretty_spec(s_key), "total": 0, "booked": 0, "available": 0})
        by_spec.setdefault(s_key, {"specialization": svc.pretty_spec(s_key), "total": 0, "booked": 0, "available": 0})
        by_lawyer[l_key]["total"] += 1
        by_spec[s_key]["total"] += 1
        if r["is_available"]:
            by_lawyer[l_key]["available"] += 1
            by_spec[s_key]["available"] += 1
        else:
            by_lawyer[l_key]["booked"] += 1
            by_spec[s_key]["booked"] += 1

    for bucket in (by_lawyer, by_spec):
        for item in bucket.values():
            item["utilization"] = round(item["booked"] / item["total"] * 100, 1) if item["total"] else 0.0

    recent = sorted((r for r in rows if not r["is_available"]), key=lambda x: x["date_slot"], reverse=True)[:10]
    return {
        "kpis": {
            "total_slots": total_slots,
            "available_slots": available_slots,
            "booked_slots": booked_slots,
            "occupancy_rate": occupancy,
        },
        "lawyer_stats": sorted(by_lawyer.values(), key=lambda x: x["lawyer"]),
        "spec_stats": sorted(by_spec.values(), key=lambda x: x["specialization"]),
        "recent_bookings": [
            {
                "date_label": r["date_slot"].strftime("%a, %d %b %Y · %H:%M"),
                "lawyer_title": r["lawyer_name"].title(),
                "specialization_label": svc.pretty_spec(r["specialization"]),
                "client": (
                    f"@{r['client_to_attend']} ({r['first_name']} {r['last_name']})"
                    if r.get("first_name")
                    else str(r.get("client_to_attend") or "")
                ),
            }
            for r in recent
        ],
    }


@app.get("/api/admin/lawyers")
def api_admin_lawyers(_admin: dict = Depends(require_admin)):
    rows = admin_svc.list_lawyers_summary()
    return {
        "lawyers": [
            {
                "lawyer_name": r["lawyer_name"],
                "lawyer_title": r["lawyer_name"].title(),
                "specialization": r["specialization"],
                "specialization_label": svc.pretty_spec(r["specialization"]),
                "total_slots": int(r["total_slots"]),
                "available_slots": int(r["available_slots"]),
                "booked_slots": int(r["booked_slots"]),
                "first_slot": r["first_slot"].strftime("%d %b %Y"),
                "last_slot": r["last_slot"].strftime("%d %b %Y"),
            }
            for r in rows
        ]
    }


@app.get("/api/admin/lawyers/{lawyer_name}/slots")
def api_admin_lawyer_slots(lawyer_name: str, _admin: dict = Depends(require_admin)):
    rows = admin_svc.list_lawyer_slots(lawyer_name)
    return {
        "slots": [
            {
                "id": r["id"],
                "date_slot": r["date_slot"].isoformat(),
                "date_label": r["date_slot"].strftime("%a, %d %b %Y · %H:%M"),
                "is_available": bool(r["is_available"]),
                "client_to_attend": r.get("client_to_attend") or "",
                "owner_label": (
                    "Available"
                    if r["is_available"]
                    else (
                        f"@{r['client_to_attend']} ({r['first_name']} {r['last_name']})"
                        if r.get("first_name")
                        else f"Legacy ID: {r.get('client_to_attend')}"
                    )
                ),
                "email": r.get("email") or "",
            }
            for r in rows
        ]
    }


@app.post("/api/admin/slots/add")
def api_admin_add_slots(body: AddSlotsRequest, admin: dict = Depends(require_admin)):
    parsed = [_parse_iso_dt(s) for s in body.slots]
    return admin_svc.add_lawyer_slots(admin["username"], body.lawyer_name, body.specialization, parsed)


@app.put("/api/admin/lawyers")
def api_admin_edit_lawyer(body: EditLawyerRequest, admin: dict = Depends(require_admin)):
    return admin_svc.update_lawyer_info(
        admin["username"], body.current_lawyer_name, body.new_lawyer_name, body.new_specialization
    )


@app.put("/api/admin/slots")
def api_admin_edit_slot(body: EditSlotRequest, admin: dict = Depends(require_admin)):
    return admin_svc.edit_slot_datetime(
        admin["username"],
        body.lawyer_name,
        _parse_iso_dt(body.old_slot),
        _parse_iso_dt(body.new_slot),
        body.reason,
    )


@app.post("/api/admin/slots/remove")
def api_admin_remove_slot(body: RemoveSlotRequest, admin: dict = Depends(require_admin)):
    return admin_svc.remove_slot(
        admin["username"], body.lawyer_name, _parse_iso_dt(body.slot), body.reason
    )


@app.post("/api/admin/lawyers/{lawyer_name}/remove")
def api_admin_remove_lawyer(lawyer_name: str, body: RemoveLawyerRequest, admin: dict = Depends(require_admin)):
    return admin_svc.remove_lawyer(admin["username"], lawyer_name, body.reason)


@app.get("/api/admin/bookings")
def api_admin_bookings(_admin: dict = Depends(require_admin)):
    now = datetime.now()
    rows = admin_svc.list_all_appointments()
    return {
        "appointments": [
            {
                "id": r["id"],
                "date_slot": r["date_slot"].isoformat(),
                "date_label": r["date_slot"].strftime("%a, %d %b %Y · %H:%M"),
                "is_future": r["date_slot"] > now,
                "lawyer_name": r["lawyer_name"],
                "lawyer_title": r["lawyer_name"].title(),
                "specialization": r["specialization"],
                "specialization_label": svc.pretty_spec(r["specialization"]),
                "is_available": bool(r["is_available"]),
                "client_to_attend": r.get("client_to_attend") or "",
                "owner_label": (
                    "Available"
                    if r["is_available"]
                    else (
                        f"@{r['client_to_attend']} ({r['first_name']} {r['last_name']})"
                        if r.get("first_name")
                        else f"Legacy ID: {r.get('client_to_attend')}"
                    )
                ),
                "email": r.get("email") or "",
            }
            for r in rows
        ]
    }


@app.post("/api/admin/bookings/cancel")
def api_admin_cancel_booking(body: AdminCancelBookingRequest, admin: dict = Depends(require_admin)):
    return admin_svc.admin_cancel_booking(
        admin["username"], body.lawyer_name, _parse_iso_dt(body.slot), body.reason
    )


@app.post("/api/admin/bookings/reschedule")
def api_admin_move_booking(body: AdminMoveBookingRequest, admin: dict = Depends(require_admin)):
    return admin_svc.admin_reschedule_booking(
        admin["username"],
        body.current_lawyer,
        _parse_iso_dt(body.current_slot),
        body.new_lawyer,
        _parse_iso_dt(body.new_slot),
        body.reason,
    )


@app.post("/api/admin/bookings/book")
def api_admin_book_for_user(body: AdminBookRequest, admin: dict = Depends(require_admin)):
    return admin_svc.admin_book_for_user(
        admin["username"], body.target_username, body.lawyer_name, _parse_iso_dt(body.slot)
    )


@app.get("/api/admin/users")
def api_admin_users(_admin: dict = Depends(require_admin)):
    rows = admin_svc.list_users()
    return {
        "users": [
            {
                "username": u["username"],
                "first_name": u["first_name"],
                "last_name": u["last_name"],
                "email": u["email"],
                "mobile": u["mobile"],
                "cnic": u["cnic"],
                "role": u["role"],
                "is_active": bool(u["is_active"]),
                "booked_count": int(u["booked_count"]),
                "created_at": u["created_at"].strftime("%d %b %Y") if u.get("created_at") else "",
            }
            for u in rows
        ]
    }


@app.post("/api/admin/users")
def api_admin_create_user(body: AdminCreateUserRequest, admin: dict = Depends(require_admin)):
    created, errs = admin_svc.admin_create_user(
        admin["username"],
        body.first_name,
        body.last_name,
        body.username,
        body.email,
        body.mobile,
        body.cnic,
        body.password,
        body.confirm_password,
        role=body.role,
    )
    if errs or not created:
        raise HTTPException(status_code=400, detail=errs)
    return {"success": True, "message": f"Created @{created['username']} ({created['role']})."}


@app.put("/api/admin/users/{target_username}")
def api_admin_update_user(
    target_username: str,
    body: AdminUpdateUserRequest,
    admin: dict = Depends(require_admin),
):
    return admin_svc.admin_update_user(
        admin["username"],
        target_username,
        body.first_name,
        body.last_name,
        body.email,
        body.mobile,
        body.cnic,
        body.role,
        body.is_active,
    )


@app.post("/api/admin/users/{target_username}/password")
def api_admin_reset_password(
    target_username: str,
    body: AdminResetPasswordRequest,
    admin: dict = Depends(require_admin),
):
    return admin_svc.admin_reset_password(
        admin["username"], target_username, body.new_password, body.confirm_password
    )


@app.delete("/api/admin/users/{target_username}")
def api_admin_delete_user(target_username: str, admin: dict = Depends(require_admin)):
    return admin_svc.admin_delete_user(admin["username"], target_username)


@app.get("/api/admin/audit-logs")
def api_admin_audit_logs(_admin: dict = Depends(require_admin)):
    logs = admin_svc.list_audit_logs(100)
    return {
        "logs": [
            {
                "id": l["id"],
                "time": l["created_at"].strftime("%Y-%m-%d %H:%M:%S"),
                "admin_username": l["admin_username"],
                "action": l["action"],
                "target": l["target"],
                "details": l["details"],
            }
            for l in logs
        ]
    }


if __name__ == "__main__":
    uvicorn.run("api:app", host="127.0.0.1", port=8000, reload=False)
