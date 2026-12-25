# ⚖️ Legal Assistant — Lawyer Appointment Management System

An AI-powered **Lawyer Appointment Management System** built with **FastAPI**, **LangGraph**, **OpenAI**, and **PostgreSQL**, featuring a dark luxury **Client & Admin Web Portal**, **multi-agent conversational scheduling**, **per-user persistent chat history**, and **SMTP email notifications**.

---

## Key Features

### Client Portal (`role: user`)
- **Account Registration & Login**: Validates first/last name, unique username (`3–30` chars), email, Pakistani mobile (`03XXXXXXXXX`), 13-digit Pakistani CNIC (`XXXXX-XXXXXXX-X`), and password rules. Passwords are stored as salted **PBKDF2-SHA256** hashes (`260,000` iterations).
- **Concierge Chat (LangGraph Multi-Agent)**:
  - Knows the logged-in user automatically via `RunnableConfig`—never asks for a client ID or username.
  - Strictly scoped to lawyer appointments and availability (redirects off-topic/general-knowledge questions).
  - Resolves minor spelling variations and honorifics in lawyer names (e.g., `"Bilal Shaikh"` / `"Adv. Faisal Rehman"`).
  - Persists the last `20` messages of conversation context in PostgreSQL (`chat_messages`) across logouts and restarts.
- **Upcoming Slots & One-Click Booking**: Shows only **future open slots** (`date_slot > now`) with filters by practice area, attorney, and date, backed by an atomic SQL `UPDATE` so double-booking cannot happen.
- **My Appointments**: View scheduled consultations with inline **Reschedule** (atomic transaction) and **Cancel** modals—completely isolated from other clients' bookings.

### Admin Portal (`role: admin`)
- **System Analytics Dashboard**: Live KPIs (`Total Slots`, `Available`, `Booked`, `Occupancy Rate`), per-attorney utilization bars, specialization breakdown, and recent bookings.
- **Lawyers & Slots Management**:
  - Add new attorneys or generate single/batch schedules for existing attorneys (date range + daily times + weekend skip option).
  - Rename attorneys or update specializations across all their slots.
  - Edit individual slot dates/times (automatically notifies any booked registered user).
  - Remove individual slots or entire attorneys with **Emergency Cancellation** email notifications and custom reason notes.
- **User Management**: Search users, create `user` or `admin` accounts, edit profiles/roles, activate/deactivate accounts, reset passwords, and safely delete users (releasing any booked slots back to available).
- **Master Bookings & Audit Log**: Unmasked schedule view with emergency booking cancellation, move/reassignment, manual booking on behalf of a user, and an `admin_audit_logs` trail.

---

## Architecture

```text
Modern Web UI (web/index.html, styles.css, app.js)  ──►  FastAPI (api.py, signed HttpOnly cookie auth)
CLI Terminal (main.py)                              ──────────────────────────┐
                                                                              ▼
  ┌── Chat Flow ──────────────────────────────────────────────────────────────┴──┐
  │ chat_service.py (loads last 20 messages from chat_messages)                  │
  │   └──► LangGraph (workflows/graph.py)                                        │
  │          └── supervisor (temp=0) ──► info / booking / cancellation /         │
  │                                      rescheduling agents                     │
  │                └── tools (db_reader.py, db_writer.py; username from config)  │
  └──────────────────────────────────────────┬───────────────────────────────────┘
                                             ▼
  services/appointment_service.py  &  services/admin_service.py
         │                                       │
         ▼                                       ▼
    PostgreSQL (db.py)                  notifications.py (SMTP)
    • appointments                      • welcome
    • users                             • booked / cancelled / rescheduled
    • chat_messages                     • emergency_cancelled / admin_rescheduled
    • admin_audit_logs
```

---

## Project Structure

```text
ANLP_PROJECT/
├── api.py                             # FastAPI server, auth cookies, REST API & static serving
├── main.py                            # CLI chat client (login required)
├── 22.csv                             # Initial appointment slots dataset
├── docker-compose.yml                 # Optional PostgreSQL 16 container (lawyer_db)
├── requirements.txt                   # Python dependencies
├── .env                               # Environment variables (API keys, DB URL, SMTP, admin seed)
├── scripts/
│   └── import_csv.py                  # One-time CSV -> PostgreSQL importer (resolves mixed dates)
├── web/
│   ├── index.html                     # Single-page web app entry
│   ├── styles.css                     # Obsidian Black & Brushed Gold theme
│   ├── app.js                         # Client & Admin portal UI + Markdown renderer + SVG icons
│   └── assets/
│       ├── hero-law.jpg               # Login split-screen artwork
│       └── legal-banner.jpg           # Portal header artwork
└── lawyer_agent/
    ├── db.py                          # SQLAlchemy engine, DDL schema, normalizers, fuzzy name resolver
    ├── auth.py                        # Validation, PBKDF2 hashing, role checks, admin seed
    ├── chat_history.py                # Save, load, and clear chat_messages
    ├── chat_service.py                # Runs lawyer_graph for one turn and persists replies
    ├── notifications.py               # SMTP email sender (TLS/SSL) + HTML card templates
    ├── utils.py                       # Message sanitization & user context builder
    ├── config/settings.py             # Loads .env settings
    ├── models/state.py                # AppointmentState TypedDict & routing types
    ├── workflows/graph.py             # Compiled LangGraph StateGraph (lawyer_graph)
    ├── services/
    │   ├── appointment_service.py     # Atomic book, cancel, reschedule + availability queries
    │   └── admin_service.py           # Lawyer, slot, user, booking & audit log operations
    ├── tools/
    │   ├── db_reader.py               # Read tools (future-only slots & lawyer lookup)
    │   └── db_writer.py               # Write tools (session-scoped mutations)
    └── agents/
        ├── supervisor.py              # Deterministic intent router (temperature=0)
        ├── info_agent.py              # Availability, user bookings & scope-guardrail agent
        ├── booking_agent.py           # Slot verification & booking agent
        ├── cancellation_agent.py      # Booking lookup & cancellation agent
        └── rescheduling_agent.py      # Atomic rescheduling agent
```

---

## Database Schema (`lawyer_agent/db.py`)

| Table | Purpose |
|---|---|
| `appointments` | Time slots (`id`, `date_slot`, `specialization`, `lawyer_name`, `is_available`, `client_to_attend`). Unique constraint on `(lawyer_name, date_slot)` and check constraint ensuring booked slots always have a client. |
| `users` | Accounts (`id`, `username`, `password_hash`, `first_name`, `last_name`, `cnic`, `mobile`, `email`, `role` [`'user'`/`'admin'`], `is_active`, `created_at`). |
| `chat_messages` | Per-user chat history (`id`, `username` FK `ON DELETE CASCADE`, `role`, `content`, `created_at`). |
| `admin_audit_logs` | Traceable log of admin mutations (`id`, `admin_username`, `action`, `target`, `details`, `created_at`). |

*(Legacy bookings imported from `22.csv` retain numeric client IDs; they appear as booked to admins and are hidden from client views.)*

---

## Setup & Running

1. **Install dependencies** (with your virtual environment active):
   ```powershell
   pip install -r requirements.txt
   ```
2. **Start PostgreSQL** (either local PostgreSQL or Docker):
   ```powershell
   docker compose up -d
   ```
3. **Configure `.env`** in the project root:
   - `OPENAI_API_KEY` — OpenAI API key
   - `MODEL_NAME` — LLM model (default: `gpt-4o-mini`)
   - `TEMPERATURE` — agent response temperature (default: `0.7`)
   - `DATABASE_URL` — e.g. `postgresql+psycopg2://postgres:PASSWORD@localhost:5432/lawyer_db` (URL-encode special characters such as `@` → `%40`)
   - `CSV_PATH` — path to seed CSV (default: `./22.csv`)
   - Optional Admin seed overrides: `ADMIN_USERNAME` (default `admin`), `ADMIN_PASSWORD` (default `Admin1234`), `ADMIN_EMAIL`, `ADMIN_FIRST_NAME`, `ADMIN_LAST_NAME`
   - Optional session signing secret: `APP_SECRET`
   - Optional SMTP settings: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `SMTP_USE_SSL`, `APP_NAME`
4. **Seed initial slots (first time only):**
   ```powershell
   python scripts/import_csv.py
   ```
   *(Pass `--reset` to replace existing rows, or `--csv path/to/file.csv` for another file.)*
5. **Run the Web Application:**
   ```powershell
   python api.py
   ```
   Open **http://127.0.0.1:8000** in your browser.
   - **Default Admin Login:** `admin` / `Admin1234` (seeded automatically on first startup if no admin exists).
   - **CLI Mode (optional):** `python main.py` (for terminal chat after registering an account).

---

## Confirmation Emails (Gmail SMTP)

1. Turn on **2-Step Verification** on your Google Account.
2. Create an **App Password** at https://myaccount.google.com/apppasswords.
3. Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER`, and `SMTP_PASSWORD` (the 16-character app password) in `.env`.
4. Restart `api.py`. Email sending is non-blocking: if SMTP is unconfigured or fails, bookings still save and the UI/chat reports the email status.

---

## API Endpoints Overview (`api.py`)

- **Auth:** `GET /api/me`, `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout`
- **Chat:** `GET /api/chat/history`, `POST /api/chat/send`, `DELETE /api/chat/history`
- **Client Appointments:** `GET /api/appointments/mine`, `GET /api/appointments/available`, `POST /api/appointments/book`, `POST /api/appointments/cancel`, `POST /api/appointments/reschedule`
- **Admin (`role == 'admin'`):** `GET /api/admin/dashboard`, `GET /api/admin/lawyers`, `GET /api/admin/lawyers/{lawyer_name}/slots`, `POST /api/admin/slots/add`, `PUT /api/admin/lawyers`, `PUT /api/admin/slots`, `POST /api/admin/slots/remove`, `POST /api/admin/lawyers/{lawyer_name}/remove`, `GET /api/admin/bookings`, `POST /api/admin/bookings/cancel`, `POST /api/admin/bookings/reschedule`, `POST /api/admin/bookings/book`, `GET /api/admin/users`, `POST /api/admin/users`, `PUT /api/admin/users/{target_username}`, `POST /api/admin/users/{target_username}/password`, `DELETE /api/admin/users/{target_username}`, `GET /api/admin/audit-logs`

---

## Troubleshooting

- **No available slots shown:** The system filters out past slots (`date_slot > now`). If the original `22.csv` dates (`Aug–Sep 2026`) are in the past relative to your system clock, sign in as **Admin** and add upcoming dates under **Lawyers & Slots → Add Slots**.
- **`[WinError 10048]` on port 8000:** Another `api.py` / `uvicorn` instance is already running on `127.0.0.1:8000`. Stop the existing process before starting a new one.
- **Database connection errors:** Verify PostgreSQL is running and `DATABASE_URL` in `.env` is valid and URL-encoded.
- **Browser shows old UI after updates:** Hard-refresh with `Ctrl + F5`.
