(() => {
  const appEl = document.getElementById("app");
  const modalRoot = document.getElementById("modal-root");
  const toastRoot = document.getElementById("toast-container");

  // Crisp Lucide-style 1.6px stroke SVG icons (zero OS emojis)
  const SVG_PATHS = {
    scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>',
    chart: '<line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/>',
    sliders: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    briefcase: '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>',
  };

  function icon(name, cls = "") {
    const body = SVG_PATHS[name] || "";
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  const state = {
    user: null,
    emailConfigured: true,
    authMode: "login",
    authError: "",
    page: "chat",
    mobileMenu: false,
    messages: [],
    chatSending: false,
    myAppointments: [],
    availableSlots: [],
    selectedSpec: "All",
    selectedLawyer: "All",
    selectedDate: "",
    adminDashboard: null,
    adminLawyers: [],
    adminUsers: [],
    adminBookings: [],
    adminAuditLogs: [],
    adminLawyersTab: "add",
    adminBookingsTab: "list",
    selectedManageLawyer: "",
    lawyerSlots: [],
    userSearch: "",
    bookingStatusFilter: "All",
    bookingLawyerFilter: "All",
    bookingSearch: "",
  };

  function esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderInlineMd(escapedText) {
    return escapedText
      .replace(/`([^`]+)`/g, '<code class="md-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }

  function renderMarkdown(raw) {
    const lines = String(raw ?? "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let listType = null;
    let openLi = false;

    const closeLi = () => {
      if (openLi) {
        out.push("</li>");
        openLi = false;
      }
    };

    const closeList = () => {
      closeLi();
      if (listType) {
        out.push(`</${listType}>`);
        listType = null;
      }
    };

    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      const trimmed = line.trim();
      if (!trimmed) {
        // Keep an ordered list open if the next non-empty line continues the list
        let nextLine = "";
        for (let j = idx + 1; j < lines.length; j++) {
          if (lines[j].trim()) { nextLine = lines[j]; break; }
        }
        if (listType === "ol" && (/^\d+\.\s+/.test(nextLine.trim()) || /^\s{2,}\S/.test(nextLine))) {
          continue;
        }
        closeList();
        continue;
      }

      const heading = trimmed.match(/^#{1,4}\s+(.+)$/);
      if (heading) {
        closeList();
        out.push(`<h4 class="md-h">${renderInlineMd(esc(heading[1]))}</h4>`);
        continue;
      }

      const ol = trimmed.match(/^(\d+)\.\s+(.+)$/);
      if (ol) {
        const startNum = Number(ol[1]);
        if (listType !== "ol") {
          closeList();
          out.push(`<ol class="md-list" start="${startNum}">`);
          listType = "ol";
        } else {
          closeLi();
        }
        out.push(`<li>${renderInlineMd(esc(ol[2]))}`);
        openLi = true;
        continue;
      }

      // Indented sub-line or sub-bullet inside an active numbered list item
      if (listType === "ol" && openLi && /^\s{2,}/.test(line)) {
        const subText = trimmed.replace(/^[-*•]\s+/, "");
        out.push(`<div style="margin-top:0.2rem;color:var(--ink-700)">${renderInlineMd(esc(subText))}</div>`);
        continue;
      }

      const ul = trimmed.match(/^[-*•]\s+(.+)$/);
      if (ul) {
        if (listType !== "ul") {
          closeList();
          out.push('<ul class="md-list">');
          listType = "ul";
        } else {
          closeLi();
        }
        out.push(`<li>${renderInlineMd(esc(ul[1]))}`);
        openLi = true;
        continue;
      }

      closeList();
      out.push(`<p>${renderInlineMd(esc(trimmed))}</p>`);
    }
    closeList();
    return out.join("") || "<p></p>";
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  function toast(message, type = "success", subtext = "") {
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.innerHTML = `<strong>${esc(message)}</strong>${subtext ? `<div class="muted" style="margin-top:4px;font-size:0.82rem">${esc(subtext)}</div>` : ""}`;
    toastRoot.appendChild(el);
    setTimeout(() => el.remove(), 5200);
  }

  async function api(path, options = {}) {
    const res = await fetch(path, {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    let data = {};
    try { data = await res.json(); } catch (_) {}
    if (!res.ok) {
      const detail = Array.isArray(data.detail) ? data.detail.join(" ") : (data.detail || "Request failed.");
      const err = new Error(detail);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function closeModal() {
    modalRoot.innerHTML = "";
  }

  function openModal(title, bodyHtml, onMount) {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-box" role="dialog" aria-modal="true">
          <div class="modal-head">
            <h3>${esc(title)}</h3>
            <button class="btn btn-secondary btn-sm" id="modal-close-btn" type="button">${icon("x", "icon-sm")}</button>
          </div>
          <div>${bodyHtml}</div>
        </div>
      </div>
    `;
    document.getElementById("modal-close-btn").onclick = closeModal;
    document.getElementById("modal-bg").onclick = (e) => {
      if (e.target.id === "modal-bg") closeModal();
    };
    if (onMount) onMount();
  }

  function handleActionResult(res, onSuccess) {
    if (res.success) {
      toast(res.message, "success", res.email || "");
      if (onSuccess) onSuccess();
    } else {
      toast(res.message || "Action failed.", "error");
    }
  }

  // ---------------- Data Loaders ----------------
  async function bootstrap() {
    try {
      const me = await api("/api/me");
      state.user = me.user;
      state.emailConfigured = me.email_configured;
      state.page = state.user.role === "admin" ? "admin_dashboard" : "chat";
      await loadActivePageData();
    } catch (_) {
      state.user = null;
    }
    render();
  }

  async function loadActivePageData() {
    if (!state.user) return;
    if (state.page === "chat") {
      const data = await api("/api/chat/history");
      state.messages = data.messages || [];
    } else if (state.user.role !== "admin") {
      if (state.page === "my_appointments") {
        const data = await api("/api/appointments/mine");
        state.myAppointments = data.appointments || [];
      } else if (state.page === "book_slots") {
        const data = await api("/api/appointments/available");
        state.availableSlots = data.slots || [];
      }
    } else {
      if (state.page === "admin_dashboard") {
        state.adminDashboard = await api("/api/admin/dashboard");
      } else if (state.page === "admin_lawyers") {
        const res = await api("/api/admin/lawyers");
        state.adminLawyers = res.lawyers || [];
        if (state.adminLawyers.length && !state.adminLawyers.some((l) => l.lawyer_name === state.selectedManageLawyer)) {
          state.selectedManageLawyer = state.adminLawyers[0].lawyer_name;
        }
        if (state.selectedManageLawyer) {
          const sres = await api(`/api/admin/lawyers/${encodeURIComponent(state.selectedManageLawyer)}/slots`);
          state.lawyerSlots = sres.slots || [];
        } else {
          state.lawyerSlots = [];
        }
      } else if (state.page === "admin_users") {
        const res = await api("/api/admin/users");
        state.adminUsers = res.users || [];
      } else if (state.page === "admin_bookings") {
        const [bRes, uRes, aRes] = await Promise.all([
          api("/api/admin/bookings"),
          api("/api/admin/users"),
          api("/api/admin/audit-logs"),
        ]);
        state.adminBookings = bRes.appointments || [];
        state.adminUsers = uRes.users || [];
        state.adminAuditLogs = aRes.logs || [];
      }
    }
  }

  async function switchPage(page) {
    state.page = page;
    state.mobileMenu = false;
    render();
    try {
      await loadActivePageData();
      render();
    } catch (e) {
      toast(e.message, "error");
    }
  }

  // ---------------- Auth View ----------------
  function renderAuth() {
    const isLogin = state.authMode === "login";
    appEl.innerHTML = `
      <div class="auth-shell">
        <section class="auth-brand">
          <div>
            <span class="brand-pill">${icon("scale", "icon-sm")} Legal Assistant</span>
          </div>
          <div>
            <h1>Legal Assistant</h1>
            <div class="gold-rule"></div>
            <p class="lead">
              Trusted legal consultations, scheduled effortlessly around your time.
            </p>
            <div class="trust-strip">
              <span class="trust-chip">${icon("briefcase", "icon-sm")} Specialized Attorneys</span>
              <span class="trust-chip">${icon("calendar", "icon-sm")} Flexible Scheduling</span>
              <span class="trust-chip">${icon("mail", "icon-sm")} Instant Confirmations</span>
            </div>
          </div>
        </section>

        <section class="auth-panel">
          <div class="auth-card">
            <div style="margin-bottom:1.25rem">
              <h2 class="serif-title" style="font-size:1.75rem;margin-bottom:0.2rem">${isLogin ? "Welcome back" : "Create your account"}</h2>
              <p class="muted" style="margin:0;font-size:0.86rem">${isLogin ? "Sign in to view and manage your appointments." : "Register in under a minute to book your consultation."}</p>
            </div>
            <div class="segmented">
              <button id="tab-login" class="${isLogin ? "active" : ""}" type="button">${icon("key", "icon-sm")} Sign In</button>
              <button id="tab-register" class="${!isLogin ? "active" : ""}" type="button">${icon("user", "icon-sm")} Create Account</button>
            </div>
            ${state.authError ? `<div class="alert error">${esc(state.authError)}</div>` : ""}
            ${isLogin ? `
              <form id="login-form">
                <div class="field">
                  <label>Username</label>
                  <input class="input" name="username" required placeholder="Enter your username" />
                </div>
                <div class="field">
                  <label>Password</label>
                  <input class="input" type="password" name="password" required placeholder="Enter your password" />
                </div>
                <button class="btn btn-primary" style="width:100%" type="submit">Sign In</button>
              </form>
            ` : `
              <form id="register-form">
                <div class="grid-2">
                  <div class="field"><label>First Name</label><input class="input" name="first_name" required /></div>
                  <div class="field"><label>Last Name</label><input class="input" name="last_name" required /></div>
                </div>
                <div class="field"><label>Username</label><input class="input" name="username" required placeholder="3-30 letters, numbers, _" /></div>
                <div class="field"><label>Email</label><input class="input" type="email" name="email" required placeholder="you@example.com" /></div>
                <div class="grid-2">
                  <div class="field"><label>Mobile</label><input class="input" name="mobile" required placeholder="03001234567" /></div>
                  <div class="field"><label>CNIC</label><input class="input" name="cnic" required placeholder="35202-1234567-1" /></div>
                </div>
                <div class="grid-2">
                  <div class="field"><label>Password</label><input class="input" type="password" name="password" required placeholder="8+ chars, letters & digits" /></div>
                  <div class="field"><label>Confirm Password</label><input class="input" type="password" name="confirm_password" required /></div>
                </div>
                <button class="btn btn-primary" style="width:100%" type="submit">Create Account</button>
              </form>
            `}
          </div>
        </section>
      </div>
    `;

    document.getElementById("tab-login").onclick = () => { state.authMode = "login"; state.authError = ""; render(); };
    document.getElementById("tab-register").onclick = () => { state.authMode = "register"; state.authError = ""; render(); };

    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.onsubmit = async (e) => {
        e.preventDefault();
        state.authError = "";
        const fd = Object.fromEntries(new FormData(loginForm).entries());
        try {
          const res = await api("/api/auth/login", { method: "POST", body: JSON.stringify(fd) });
          state.user = res.user;
          state.emailConfigured = res.email_configured;
          state.page = state.user.role === "admin" ? "admin_dashboard" : "chat";
          await loadActivePageData();
          render();
        } catch (err) {
          state.authError = err.message;
          render();
        }
      };
    }

    const regForm = document.getElementById("register-form");
    if (regForm) {
      regForm.onsubmit = async (e) => {
        e.preventDefault();
        state.authError = "";
        const fd = Object.fromEntries(new FormData(regForm).entries());
        try {
          const res = await api("/api/auth/register", { method: "POST", body: JSON.stringify(fd) });
          state.user = res.user;
          state.emailConfigured = res.email_configured;
          state.page = "chat";
          await loadActivePageData();
          toast("Welcome! Your account has been created.", "success");
          render();
        } catch (err) {
          state.authError = err.message;
          render();
        }
      };
    }
  }

  // ---------------- Shell & Navigation ----------------
  function renderAppShell(contentHtml) {
    const u = state.user;
    const isAdm = u.role === "admin";
    const initials = `${(u.first_name || "U")[0]}${(u.last_name || "")[0] || ""}`.toUpperCase();

    const navItems = isAdm
      ? [
          ["admin_dashboard", "chart", "Dashboard"],
          ["admin_lawyers", "sliders", "Lawyers & Slots"],
          ["admin_users", "users", "Users"],
          ["admin_bookings", "clipboard", "All Bookings & Logs"],
          ["chat", "message", "Concierge Chat"],
        ]
      : [
          ["chat", "message", "Concierge Chat"],
          ["my_appointments", "calendar", "My Appointments"],
          ["book_slots", "clock", "Available Slots & Book"],
        ];

    appEl.innerHTML = `
      <div class="mobile-bar">
        <strong style="display:flex;align-items:center;gap:0.45rem">${icon("scale")} Legal Assistant</strong>
        <button class="btn btn-secondary btn-sm" id="mobile-toggle" type="button">${icon("menu", "icon-sm")} Menu</button>
      </div>
      <div class="app-shell">
        <aside class="sidebar ${state.mobileMenu ? "open" : ""}">
          <div>
            <div class="sidebar-logo">
              <div class="logo-mark">${icon("scale")}</div>
              <div>
                <div class="logo-title">Legal Assistant</div>
                <div class="logo-sub">${isAdm ? "Administration" : "Client Portal"}</div>
              </div>
            </div>
            <div class="profile-card">
              <div class="profile-top">
                <div class="avatar">${esc(initials)}</div>
                <div>
                  <div class="profile-name">${esc(u.first_name)} ${esc(u.last_name)}</div>
                  <div class="profile-email">@${esc(u.username)} · ${esc(u.masked_email)}</div>
                </div>
              </div>
              <span class="role-badge ${isAdm ? "admin" : "user"}">${isAdm ? `${icon("shield", "icon-sm")} Administrator` : "Client Account"}</span>
            </div>

            <div class="nav-section-label">${isAdm ? "Admin Portal" : "Navigation"}</div>
            <div class="nav-list">
              ${navItems
                .map(
                  ([id, ic, label]) => `
                <button class="nav-btn ${state.page === id ? "active" : ""}" data-page="${id}" type="button">
                  ${icon(ic)}<span>${esc(label)}</span>
                </button>`
                )
                .join("")}
            </div>
          </div>

          <div class="sidebar-footer">
            ${!state.emailConfigured ? `<div class="smtp-warn">${icon("mail", "icon-sm")} <span>Email notifications are not configured.</span></div>` : ""}
            <button class="logout-btn" id="logout-btn" type="button">${icon("logout", "icon-sm")} Sign Out</button>
          </div>
        </aside>

        <main class="main-area">
          <div class="portal-banner">
            <div class="banner-kicker">${isAdm ? `${icon("shield", "icon-sm")} Administration` : `${icon("scale", "icon-sm")} Legal Assistant`}</div>
            <h2>${isAdm ? `Welcome back, ${esc(u.first_name)}` : `Hello, ${esc(u.first_name)}`}</h2>
            <p>${isAdm ? "Manage attorneys, appointment schedules, client accounts, and bookings." : "Browse specialized attorneys, schedule consultations, and manage your visits."}</p>
          </div>
          ${contentHtml}
        </main>
      </div>
    `;

    const mobileToggle = document.getElementById("mobile-toggle");
    if (mobileToggle) {
      mobileToggle.onclick = () => { state.mobileMenu = !state.mobileMenu; render(); };
    }
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.onclick = () => switchPage(btn.dataset.page);
    });
    document.getElementById("logout-btn").onclick = async () => {
      await api("/api/auth/logout", { method: "POST" });
      state.user = null;
      state.messages = [];
      render();
    };
  }

  // ---------------- Chat Page ----------------
  function renderChatPage() {
    const isAdm = state.user.role === "admin";
    const quick = isAdm
      ? [
          ["All attorneys", "List all lawyers and their specializations"],
          ["Open slots", "Show all currently available slots"],
        ]
      : [
          ["My appointments", "What appointments do I have?"],
          ["Available attorneys", "Which lawyers are available?"],
          ["Open slots", "Show available slots"],
          ["Book appointment", "I want to book a new appointment"],
        ];

    const msgsHtml = state.messages.length
      ? state.messages
          .map(
            (m) => `
          <div class="msg-row ${m.role === "user" ? "user" : "assistant"}">
            <div class="msg-avatar">${icon(m.role === "user" ? "user" : "scale", "icon-sm")}</div>
            <div class="msg-bubble">${m.role === "assistant" ? renderMarkdown(m.content) : esc(m.content)}</div>
          </div>`
          )
          .join("")
      : `<div class="muted" style="text-align:center;margin:auto;max-width:440px">
           <div style="color:var(--gold-bright);margin-bottom:0.65rem">${icon("scale", "icon-lg")}</div>
           <strong style="color:var(--ink-900);font-size:1.05rem">Welcome, ${esc(state.user.first_name)}</strong>
           <p style="font-size:0.88rem;line-height:1.55;margin-top:0.4rem">Ask about available attorneys, specializations, or your appointments. Your conversation is saved automatically.</p>
         </div>`;

    const typingHtml = state.chatSending
      ? `<div class="msg-row assistant">
           <div class="msg-avatar">${icon("scale", "icon-sm")}</div>
           <div class="msg-bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>
         </div>`
      : "";

    renderAppShell(`
      <div class="page-header">
        <div>
          <h2>${icon("message")} Legal Assistant Chat</h2>
          <p>${isAdm ? "Inspect attorneys, specializations, and upcoming availability." : "Ask naturally to check free slots, book, reschedule, or cancel consultations."}</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="clear-chat-btn" type="button">${icon("trash", "icon-sm")} Clear History</button>
      </div>

      <div class="chat-shell">
        <div class="chat-topbar">
          <div class="pill-row" style="margin:0">
            ${quick.map(([label, _p], i) => `<button class="pill quick-chip" data-idx="${i}" type="button">${esc(label)}</button>`).join("")}
          </div>
        </div>
        <div class="chat-messages" id="chat-scroll">${msgsHtml}${typingHtml}</div>
        <form class="chat-composer" id="chat-form">
          <input class="input" id="chat-input" placeholder="Ask about attorneys, upcoming slots, or your appointments..." ${state.chatSending ? "disabled" : ""} />
          <button class="btn btn-primary" type="submit" ${state.chatSending ? "disabled" : ""}>${icon("send", "icon-sm")} Send</button>
        </form>
      </div>
    `);

    const scroll = document.getElementById("chat-scroll");
    if (scroll) scroll.scrollTop = scroll.scrollHeight;

    async function sendText(text) {
      const clean = (text || "").trim();
      if (!clean || state.chatSending) return;
      state.messages.push({ role: "user", content: clean });
      state.chatSending = true;
      render();
      try {
        const res = await api("/api/chat/send", { method: "POST", body: JSON.stringify({ message: clean }) });
        state.messages.push({ role: "assistant", content: res.reply });
      } catch (err) {
        state.messages.pop();
        toast(err.message, "error");
      } finally {
        state.chatSending = false;
        render();
        const inp = document.getElementById("chat-input");
        if (inp) inp.focus();
      }
    }

    document.querySelectorAll(".quick-chip").forEach((b) => {
      b.onclick = () => sendText(quick[Number(b.dataset.idx)][1]);
    });
    document.getElementById("chat-form").onsubmit = (e) => {
      e.preventDefault();
      sendText(document.getElementById("chat-input").value);
    };
    document.getElementById("clear-chat-btn").onclick = async () => {
      await api("/api/chat/history", { method: "DELETE" });
      state.messages = [];
      toast("Chat history cleared.", "success");
      render();
    };
  }

  // ---------------- Client: My Appointments ----------------
  function renderMyAppointments() {
    const rows = state.myAppointments;
    const cards = rows.length
      ? `<div class="appt-grid">
          ${rows
            .map(
              (r, i) => `
            <div class="appt-card">
              <div>
                <span class="badge navy">${icon("calendar", "icon-sm")} ${esc(r.date_label)}</span>
                <h3 style="margin:0.7rem 0 0.2rem;display:flex;align-items:center;gap:0.45rem">${icon("user", "icon-sm")} ${esc(r.lawyer_title)}</h3>
                <div class="muted" style="font-size:0.86rem;display:flex;align-items:center;gap:0.4rem">${icon("briefcase", "icon-sm")} ${esc(r.specialization_label)}</div>
              </div>
              <div style="display:flex;gap:0.5rem">
                <button class="btn btn-secondary btn-sm resched-btn" data-idx="${i}" type="button" style="flex:1">${icon("refresh", "icon-sm")} Reschedule</button>
                <button class="btn btn-danger btn-sm cancel-btn" data-idx="${i}" type="button" style="flex:1">${icon("x", "icon-sm")} Cancel</button>
              </div>
            </div>`
            )
            .join("")}
        </div>`
      : `<div class="card">
           <p class="text-body" style="margin:0">You have no booked appointments yet. Browse <strong>Available Slots &amp; Book</strong> or open <strong>Concierge Chat</strong>.</p>
         </div>`;

    renderAppShell(`
      <div class="page-header">
        <div>
          <h2>${icon("calendar")} My Appointments</h2>
          <p>View, reschedule, or cancel your scheduled consultations.</p>
        </div>
        <button class="btn btn-primary btn-sm" id="goto-book-btn" type="button">${icon("plus", "icon-sm")} Book New Appointment</button>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card gold"><div class="kpi-label">Your Bookings</div><div class="kpi-val">${rows.length}</div></div>
        <div class="kpi-card emerald"><div class="kpi-label">Next Consultation</div><div class="kpi-val" style="font-size:1.12rem;margin-top:0.65rem">${rows[0] ? esc(`${rows[0].date_label} (${rows[0].lawyer_title})`) : "None"}</div></div>
      </div>
      ${cards}
    `);

    document.getElementById("goto-book-btn").onclick = () => switchPage("book_slots");

    document.querySelectorAll(".cancel-btn").forEach((btn) => {
      btn.onclick = () => {
        const appt = rows[Number(btn.dataset.idx)];
        openModal(
          "Confirm Cancellation",
          `
            <p class="text-body" style="margin-top:0">Are you sure you want to cancel your appointment with <strong>${esc(appt.lawyer_title)}</strong> on <strong>${esc(appt.date_label)}</strong>?</p>
            <div class="alert warn">This frees the time slot immediately and sends a confirmation email.</div>
            <div style="display:flex;gap:0.65rem;justify-content:flex-end">
              <button class="btn btn-secondary" id="m-abort" type="button">Keep Appointment</button>
              <button class="btn btn-danger" id="m-confirm" type="button">Yes, Cancel Slot</button>
            </div>
          `,
          () => {
            document.getElementById("m-abort").onclick = closeModal;
            document.getElementById("m-confirm").onclick = async () => {
              const res = await api("/api/appointments/cancel", {
                method: "POST",
                body: JSON.stringify({ date_slot: appt.date_slot, lawyer_name: appt.lawyer_name }),
              });
              closeModal();
              handleActionResult(res, () => switchPage("my_appointments"));
            };
          }
        );
      };
    });

    document.querySelectorAll(".resched-btn").forEach((btn) => {
      btn.onclick = async () => {
        const appt = rows[Number(btn.dataset.idx)];
        const availRes = await api("/api/appointments/available");
        const candidates = (availRes.slots || []).filter((s) => s.specialization === appt.specialization);
        if (!candidates.length) {
          toast(`No upcoming open slots available in ${appt.specialization_label}.`, "error");
          return;
        }
        openModal(
          "Reschedule Appointment",
          `
            <div class="summary-box">
              Current: <strong>${esc(appt.lawyer_title)}</strong> · ${esc(appt.date_label)}
            </div>
            <form id="resched-modal-form">
              <div class="field">
                <label>Choose New Upcoming Slot (${esc(appt.specialization_label)})</label>
                <select class="select" name="target" required>
                  ${candidates
                    .map((s) => `<option value="${esc(s.lawyer_name)}|${esc(s.date_slot)}">${esc(s.date_label)} · ${esc(s.time_label)} — ${esc(s.lawyer_title)}</option>`)
                    .join("")}
                </select>
              </div>
              <div style="display:flex;gap:0.65rem;justify-content:flex-end">
                <button class="btn btn-secondary" id="r-abort" type="button">Cancel</button>
                <button class="btn btn-primary" type="submit">Confirm Reschedule</button>
              </div>
            </form>
          `,
          () => {
            document.getElementById("r-abort").onclick = closeModal;
            document.getElementById("resched-modal-form").onsubmit = async (e) => {
              e.preventDefault();
              const val = new FormData(e.target).get("target");
              const [newLawyer, newSlot] = val.split("|");
              const res = await api("/api/appointments/reschedule", {
                method: "POST",
                body: JSON.stringify({
                  current_date_slot: appt.date_slot,
                  new_date_slot: newSlot,
                  lawyer_name: newLawyer,
                  current_lawyer_name: appt.lawyer_name,
                }),
              });
              closeModal();
              handleActionResult(res, () => switchPage("my_appointments"));
            };
          }
        );
      };
    });
  }

  // ---------------- Client: Available Slots & One-Click Booking ----------------
  function renderBookSlots() {
    const all = state.availableSlots;
    const specs = [...new Set(all.map((s) => s.specialization_label))].sort();
    const specFiltered = state.selectedSpec === "All" ? all : all.filter((s) => s.specialization_label === state.selectedSpec);
    const lawyers = [...new Set(specFiltered.map((s) => s.lawyer_title))].sort();
    const lawyerFiltered = state.selectedLawyer === "All" ? specFiltered : specFiltered.filter((s) => s.lawyer_title === state.selectedLawyer);
    const filtered = state.selectedDate ? lawyerFiltered.filter((s) => s.date_only === state.selectedDate) : lawyerFiltered;

    const groups = new Map();
    for (const s of filtered) {
      const key = `${s.lawyer_name}|${s.date_only}`;
      if (!groups.has(key)) {
        groups.set(key, {
          lawyer_name: s.lawyer_name,
          lawyer_title: s.lawyer_title,
          specialization_label: s.specialization_label,
          date_label: s.date_label,
          times: [],
        });
      }
      groups.get(key).times.push(s);
    }

    renderAppShell(`
      <div class="page-header">
        <div>
          <h2>${icon("clock")} Available Slots &amp; Booking</h2>
          <p>Only upcoming open slots are shown. Select any time chip to book.</p>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card emerald"><div class="kpi-label">Upcoming Open Slots</div><div class="kpi-val">${filtered.length}</div></div>
        <div class="kpi-card gold"><div class="kpi-label">Available Attorneys</div><div class="kpi-val">${lawyers.length}</div></div>
      </div>

      <div class="card" style="margin-bottom:1.25rem">
        <div class="muted" style="font-size:0.76rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:0.55rem">Practice Area</div>
        <div class="pill-row">
          <button class="pill spec-pill ${state.selectedSpec === "All" ? "active" : ""}" data-spec="All" type="button">All Areas</button>
          ${specs.map((sp) => `<button class="pill spec-pill ${state.selectedSpec === sp ? "active" : ""}" data-spec="${esc(sp)}" type="button">${esc(sp)}</button>`).join("")}
        </div>
        <div class="grid-2">
          <div class="field" style="margin:0">
            <label>Filter by Attorney</label>
            <select class="select" id="book-lawyer-filter">
              <option value="All">All Attorneys</option>
              ${lawyers.map((l) => `<option value="${esc(l)}" ${state.selectedLawyer === l ? "selected" : ""}>${esc(l)}</option>`).join("")}
            </select>
          </div>
          <div class="field" style="margin:0">
            <label>Filter by Date (Optional)</label>
            <div style="display:flex;gap:0.4rem">
              <input class="input" type="date" id="book-date-filter" value="${esc(state.selectedDate)}" />
              ${state.selectedDate ? `<button class="btn btn-secondary btn-sm" id="clear-date-btn" type="button">Clear</button>` : ""}
            </div>
          </div>
        </div>
      </div>

      ${groups.size
        ? `<div class="appt-grid">
            ${Array.from(groups.values())
              .map(
                (g) => `
              <div class="appt-card">
                <div>
                  <span class="badge green">${icon("calendar", "icon-sm")} ${esc(g.date_label)}</span>
                  <h3 style="margin:0.7rem 0 0.2rem;display:flex;align-items:center;gap:0.45rem">${icon("user", "icon-sm")} ${esc(g.lawyer_title)}</h3>
                  <div class="muted" style="font-size:0.84rem;margin-bottom:0.85rem;display:flex;align-items:center;gap:0.4rem">${icon("briefcase", "icon-sm")} ${esc(g.specialization_label)}</div>
                  <div class="slot-chips">
                    ${g.times
                      .map(
                        (t) => `<button class="slot-chip pick-slot-btn" data-lawyer="${esc(t.lawyer_name)}" data-title="${esc(t.lawyer_title)}" data-spec="${esc(t.specialization_label)}" data-dt="${esc(t.date_slot)}" data-label="${esc(t.date_label)} · ${esc(t.time_label)}" type="button">${icon("clock", "icon-sm")} ${esc(t.time_label)}</button>`
                      )
                      .join("")}
                  </div>
                </div>
              </div>`
              )
              .join("")}
          </div>`
        : `<div class="card">
            <strong style="display:block;margin-bottom:0.35rem">No upcoming available slots match your filters</strong>
            <p class="muted" style="margin:0;font-size:0.9rem">Only future open slots are shown. Try clearing a filter or check back once new dates are added by an administrator.</p>
           </div>`
      }
    `);

    document.querySelectorAll(".spec-pill").forEach((p) => {
      p.onclick = () => {
        state.selectedSpec = p.dataset.spec;
        state.selectedLawyer = "All";
        render();
      };
    });
    document.getElementById("book-lawyer-filter").onchange = (e) => {
      state.selectedLawyer = e.target.value;
      render();
    };
    document.getElementById("book-date-filter").onchange = (e) => {
      state.selectedDate = e.target.value;
      render();
    };
    const clrDate = document.getElementById("clear-date-btn");
    if (clrDate) clrDate.onclick = () => { state.selectedDate = ""; render(); };

    document.querySelectorAll(".pick-slot-btn").forEach((b) => {
      b.onclick = () => {
        const { lawyer, title, spec, dt, label } = b.dataset;
        openModal(
          "Confirm Appointment Booking",
          `
            <div class="summary-box">
              <div style="font-weight:700;color:var(--ink-900);font-size:1.05rem;display:flex;align-items:center;gap:0.45rem">${icon("user", "icon-sm")} ${esc(title)}</div>
              <div class="muted" style="font-size:0.86rem;margin-top:0.25rem;display:flex;align-items:center;gap:0.4rem">${icon("briefcase", "icon-sm")} ${esc(spec)}</div>
              <div style="margin-top:0.6rem"><span class="badge gold">${icon("calendar", "icon-sm")} ${esc(label)}</span></div>
            </div>
            <div style="display:flex;gap:0.65rem;justify-content:flex-end">
              <button class="btn btn-secondary" id="b-abort" type="button">Cancel</button>
              <button class="btn btn-primary" id="b-confirm" type="button">${icon("check", "icon-sm")} Confirm Booking</button>
            </div>
          `,
          () => {
            document.getElementById("b-abort").onclick = closeModal;
            document.getElementById("b-confirm").onclick = async () => {
              const res = await api("/api/appointments/book", {
                method: "POST",
                body: JSON.stringify({ lawyer_name: lawyer, date_slot: dt }),
              });
              closeModal();
              handleActionResult(res, () => switchPage("book_slots"));
            };
          }
        );
      };
    });
  }

  // ---------------- Admin: Dashboard ----------------
  function renderAdminDashboard() {
    const d = state.adminDashboard;
    if (!d) {
      renderAppShell(`<div class="card">Loading analytics...</div>`);
      return;
    }
    const k = d.kpis;
    renderAppShell(`
      <div class="page-header">
        <div>
          <h2>${icon("chart")} System Analytics Dashboard</h2>
          <p>Live overview of slots, attorney utilization, and recent bookings.</p>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Total Slots</div><div class="kpi-val">${k.total_slots}</div></div>
        <div class="kpi-card emerald"><div class="kpi-label">Available</div><div class="kpi-val">${k.available_slots}</div></div>
        <div class="kpi-card gold"><div class="kpi-label">Booked</div><div class="kpi-val">${k.booked_slots}</div></div>
        <div class="kpi-card crimson"><div class="kpi-label">Occupancy Rate</div><div class="kpi-val">${k.occupancy_rate}%</div></div>
      </div>

      <div class="grid-2" style="margin-bottom:1.25rem">
        <div class="card">
          <h3 style="margin-bottom:1rem;display:flex;align-items:center;gap:0.45rem">${icon("user", "icon-sm")} Attorney Utilization</h3>
          ${d.lawyer_stats
            .map(
              (l) => `
            <div style="margin-bottom:0.85rem">
              <div style="display:flex;justify-content:space-between;font-size:0.84rem">
                <strong>${esc(l.lawyer)} <span class="muted" style="font-weight:500">(${esc(l.specialization)})</span></strong>
                <span class="muted">${l.booked}/${l.total} (${l.utilization}%)</span>
              </div>
              <div class="bar-track"><div class="bar-fill" style="width:${l.utilization}%"></div></div>
            </div>`
            )
            .join("")}
        </div>

        <div class="card">
          <h3 style="margin-bottom:1rem;display:flex;align-items:center;gap:0.45rem">${icon("briefcase", "icon-sm")} Specialization Breakdown</h3>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Practice Area</th><th>Booked</th><th>Avail</th><th>Util %</th></tr></thead>
              <tbody>
                ${d.spec_stats.map((s) => `<tr><td><strong>${esc(s.specialization)}</strong></td><td>${s.booked}</td><td>${s.available}</td><td>${s.utilization}%</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:0.9rem;display:flex;align-items:center;gap:0.45rem">${icon("calendar", "icon-sm")} Recent Bookings</h3>
        ${d.recent_bookings.length
          ? `<div class="table-wrap"><table class="data-table">
              <thead><tr><th>Date &amp; Time</th><th>Attorney</th><th>Specialization</th><th>Booked By</th></tr></thead>
              <tbody>
                ${d.recent_bookings.map((r) => `<tr><td>${esc(r.date_label)}</td><td>${esc(r.lawyer_title)}</td><td>${esc(r.specialization_label)}</td><td>${esc(r.client)}</td></tr>`).join("")}
              </tbody>
            </table></div>`
          : `<p class="muted" style="margin:0">No bookings recorded yet.</p>`}
      </div>
    `);
  }

  // ---------------- Admin: Lawyers & Slots ----------------
  function renderAdminLawyers() {
    const lawyers = state.adminLawyers;
    const specs = [...new Set(lawyers.map((l) => l.specialization_label))].sort();
    const tab = state.adminLawyersTab;

    let tabBody = "";
    if (tab === "add") {
      const today = new Date().toISOString().slice(0, 10);
      tabBody = `
        <form id="admin-add-slots-form">
          <div class="grid-2">
            <div class="field">
              <label>Target Mode</label>
              <select class="select" id="add-target-mode">
                <option value="existing">Existing Attorney</option>
                <option value="new">New Attorney</option>
              </select>
            </div>
            <div class="field" id="existing-lawyer-wrap">
              <label>Select Attorney</label>
              <select class="select" id="add-existing-lawyer">
                ${lawyers.map((l) => `<option value="${esc(l.lawyer_name)}" data-spec="${esc(l.specialization_label)}">${esc(l.lawyer_title)} (${esc(l.specialization_label)})</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="grid-2" id="new-lawyer-fields" style="display:none">
            <div class="field"><label>New Attorney Name</label><input class="input" id="add-new-lawyer-name" placeholder="e.g. Ayesha Khan" /></div>
            <div class="field">
              <label>Specialization</label>
              <input class="input" id="add-new-lawyer-spec" list="spec-datalist" placeholder="e.g. Corporate Law" />
              <datalist id="spec-datalist">${specs.map((s) => `<option value="${esc(s)}"></option>`).join("")}</datalist>
            </div>
          </div>
          <div class="grid-2">
            <div class="field"><label>Start Date</label><input class="input" type="date" id="add-start-date" value="${today}" required /></div>
            <div class="field"><label>End Date (same day for single date)</label><input class="input" type="date" id="add-end-date" value="${today}" required /></div>
          </div>
          <div class="grid-2">
            <div class="field"><label>Daily Times (24h HH:MM, comma-separated)</label><input class="input" id="add-times" value="09:00, 11:00, 14:00" required /></div>
            <div class="field" style="align-self:center"><label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer"><input type="checkbox" id="add-skip-wknd" /> Skip Saturdays &amp; Sundays</label></div>
          </div>
          <button class="btn btn-primary" type="submit">${icon("plus", "icon-sm")} Generate &amp; Add Slots</button>
        </form>
      `;
    } else if (tab === "edit_lawyer") {
      tabBody = lawyers.length
        ? `<form id="admin-edit-lawyer-form">
            <div class="field">
              <label>Choose Attorney</label>
              <select class="select" id="edit-l-select">
                ${lawyers.map((l) => `<option value="${esc(l.lawyer_name)}" data-title="${esc(l.lawyer_title)}" data-spec="${esc(l.specialization_label)}">${esc(l.lawyer_title)} (${esc(l.specialization_label)})</option>`).join("")}
              </select>
            </div>
            <div class="grid-2">
              <div class="field"><label>Updated Attorney Name</label><input class="input" id="edit-l-name" value="${esc(lawyers[0].lawyer_title)}" required /></div>
              <div class="field"><label>Updated Specialization</label><input class="input" id="edit-l-spec" value="${esc(lawyers[0].specialization_label)}" required /></div>
            </div>
            <button class="btn btn-primary" type="submit">${icon("check", "icon-sm")} Save Attorney Changes</button>
          </form>`
        : `<p class="muted">No attorneys available.</p>`;
    } else if (tab === "manage_slots") {
      tabBody = lawyers.length
        ? `
          <div class="field">
            <label>Select Attorney</label>
            <select class="select" id="manage-l-select">
              ${lawyers.map((l) => `<option value="${esc(l.lawyer_name)}" ${l.lawyer_name === state.selectedManageLawyer ? "selected" : ""}>${esc(l.lawyer_title)} (${esc(l.specialization_label)})</option>`).join("")}
            </select>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Date &amp; Time</th><th>Status</th><th>Booked By</th><th>Actions</th></tr></thead>
              <tbody>
                ${state.lawyerSlots
                  .map(
                    (s, i) => `
                  <tr>
                    <td>${esc(s.date_label)}</td>
                    <td><span class="badge ${s.is_available ? "green" : "gold"}">${s.is_available ? "Available" : "Booked"}</span></td>
                    <td>${esc(s.owner_label)}</td>
                    <td style="display:flex;gap:0.4rem">
                      <button class="btn btn-secondary btn-sm edit-slot-btn" data-idx="${i}" type="button">${icon("clock", "icon-sm")} Edit</button>
                      <button class="btn btn-danger btn-sm del-slot-btn" data-idx="${i}" type="button">${icon("trash", "icon-sm")} Remove</button>
                    </td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`
        : `<p class="muted">No attorneys available.</p>`;
    } else {
      tabBody = lawyers.length
        ? `<form id="admin-remove-lawyer-form">
            <div class="field">
              <label>Attorney to Remove</label>
              <select class="select" id="rem-l-select">
                ${lawyers.map((l) => `<option value="${esc(l.lawyer_name)}">${esc(l.lawyer_title)} — ${l.total_slots} slots (${l.booked_slots} booked)</option>`).join("")}
              </select>
            </div>
            <div class="alert warn">Deleting an attorney removes all their slots and emails emergency cancellation notices to all affected registered users.</div>
            <div class="field"><label>Emergency / Removal Reason</label><input class="input" id="rem-l-reason" value="Lawyer is unavailable due to an emergency." required /></div>
            <button class="btn btn-danger" type="submit">${icon("trash", "icon-sm")} Delete Attorney &amp; Notify Affected Users</button>
          </form>`
        : `<p class="muted">No attorneys available.</p>`;
    }

    renderAppShell(`
      <div class="page-header">
        <div>
          <h2>${icon("sliders")} Manage Lawyers &amp; Slots</h2>
          <p>Add attorneys, generate schedules, edit times, or perform emergency cancellations.</p>
        </div>
      </div>

      <div class="card" style="margin-bottom:1.25rem">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Attorney</th><th>Specialization</th><th>Total</th><th>Upcoming Open</th><th>Booked</th><th>Range</th></tr></thead>
            <tbody>
              ${lawyers.map((l) => `<tr><td><strong>${esc(l.lawyer_title)}</strong></td><td>${esc(l.specialization_label)}</td><td>${l.total_slots}</td><td><span class="badge ${l.available_slots ? "green" : "red"}">${l.available_slots}</span></td><td>${l.booked_slots}</td><td>${esc(l.first_slot)} – ${esc(l.last_slot)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="subtabs">
          <button class="${tab === "add" ? "active" : ""}" data-tab="add" type="button">${icon("plus", "icon-sm")} Add Slots</button>
          <button class="${tab === "edit_lawyer" ? "active" : ""}" data-tab="edit_lawyer" type="button">${icon("edit", "icon-sm")} Edit Attorney</button>
          <button class="${tab === "manage_slots" ? "active" : ""}" data-tab="manage_slots" type="button">${icon("clock", "icon-sm")} Edit / Remove Slots</button>
          <button class="${tab === "remove_lawyer" ? "active" : ""}" data-tab="remove_lawyer" type="button">${icon("trash", "icon-sm")} Remove Attorney</button>
        </div>
        ${tabBody}
      </div>
    `);

    document.querySelectorAll(".subtabs button").forEach((b) => {
      b.onclick = () => { state.adminLawyersTab = b.dataset.tab; render(); };
    });

    if (tab === "add") {
      const modeSel = document.getElementById("add-target-mode");
      const exWrap = document.getElementById("existing-lawyer-wrap");
      const newFields = document.getElementById("new-lawyer-fields");
      const syncMode = () => {
        const isNew = modeSel.value === "new" || !lawyers.length;
        exWrap.style.display = isNew ? "none" : "block";
        newFields.style.display = isNew ? "grid" : "none";
      };
      modeSel.onchange = syncMode;
      syncMode();

      document.getElementById("admin-add-slots-form").onsubmit = async (e) => {
        e.preventDefault();
        const isNew = modeSel.value === "new" || !lawyers.length;
        let lawyerName = "";
        let spec = "";
        if (isNew) {
          lawyerName = document.getElementById("add-new-lawyer-name").value.trim();
          spec = document.getElementById("add-new-lawyer-spec").value.trim();
        } else {
          const sel = document.getElementById("add-existing-lawyer");
          lawyerName = sel.value;
          spec = sel.options[sel.selectedIndex].dataset.spec;
        }
        const startStr = document.getElementById("add-start-date").value;
        const endStr = document.getElementById("add-end-date").value;
        const skipWknd = document.getElementById("add-skip-wknd").checked;
        const times = document.getElementById("add-times").value.split(",").map((t) => t.trim()).filter(Boolean);
        if (!times.every((t) => /^\d{2}:\d{2}$/.test(t))) {
          toast("Use 24-hour HH:MM format, e.g. 09:00, 14:30", "error");
          return;
        }
        const slots = [];
        const cur = new Date(`${startStr}T00:00:00`);
        const end = new Date(`${endStr}T00:00:00`);
        if (end < cur) {
          toast("End date must be on or after start date.", "error");
          return;
        }
        while (cur <= end) {
          const day = cur.getDay();
          if (!(skipWknd && (day === 0 || day === 6))) {
            const yyyy = cur.getFullYear();
            const mm = String(cur.getMonth() + 1).padStart(2, "0");
            const dd = String(cur.getDate()).padStart(2, "0");
            for (const tm of times) slots.push(`${yyyy}-${mm}-${dd}T${tm}:00`);
          }
          cur.setDate(cur.getDate() + 1);
        }
        const res = await api("/api/admin/slots/add", {
          method: "POST",
          body: JSON.stringify({ lawyer_name: lawyerName, specialization: spec, slots }),
        });
        handleActionResult(res, () => switchPage("admin_lawyers"));
      };
    } else if (tab === "edit_lawyer" && lawyers.length) {
      const sel = document.getElementById("edit-l-select");
      sel.onchange = () => {
        const opt = sel.options[sel.selectedIndex];
        document.getElementById("edit-l-name").value = opt.dataset.title;
        document.getElementById("edit-l-spec").value = opt.dataset.spec;
      };
      document.getElementById("admin-edit-lawyer-form").onsubmit = async (e) => {
        e.preventDefault();
        const res = await api("/api/admin/lawyers", {
          method: "PUT",
          body: JSON.stringify({
            current_lawyer_name: sel.value,
            new_lawyer_name: document.getElementById("edit-l-name").value,
            new_specialization: document.getElementById("edit-l-spec").value,
          }),
        });
        handleActionResult(res, () => switchPage("admin_lawyers"));
      };
    } else if (tab === "manage_slots" && lawyers.length) {
      document.getElementById("manage-l-select").onchange = async (e) => {
        state.selectedManageLawyer = e.target.value;
        await loadActivePageData();
        render();
      };
      document.querySelectorAll(".edit-slot-btn").forEach((b) => {
        b.onclick = () => {
          const s = state.lawyerSlots[Number(b.dataset.idx)];
          const [dPart, tPart] = s.date_slot.split("T");
          openModal(
            "Edit Slot Date & Time",
            `
              <form id="m-edit-slot-form">
                <div class="grid-2">
                  <div class="field"><label>New Date</label><input class="input" type="date" id="m-new-d" value="${esc(dPart)}" required /></div>
                  <div class="field"><label>New Time</label><input class="input" type="time" id="m-new-t" value="${esc(tPart.slice(0, 5))}" required /></div>
                </div>
                <div class="field"><label>Notification Note (if booked)</label><input class="input" id="m-edit-reason" placeholder="Schedule adjusted by clinic" /></div>
                <div style="display:flex;gap:0.65rem;justify-content:flex-end">
                  <button class="btn btn-secondary" id="m-ed-abort" type="button">Cancel</button>
                  <button class="btn btn-primary" type="submit">Save Slot</button>
                </div>
              </form>
            `,
            () => {
              document.getElementById("m-ed-abort").onclick = closeModal;
              document.getElementById("m-edit-slot-form").onsubmit = async (e) => {
                e.preventDefault();
                const newDt = `${document.getElementById("m-new-d").value}T${document.getElementById("m-new-t").value}:00`;
                const res = await api("/api/admin/slots", {
                  method: "PUT",
                  body: JSON.stringify({
                    lawyer_name: state.selectedManageLawyer,
                    old_slot: s.date_slot,
                    new_slot: newDt,
                    reason: document.getElementById("m-edit-reason").value,
                  }),
                });
                closeModal();
                handleActionResult(res, () => switchPage("admin_lawyers"));
              };
            }
          );
        };
      });
      document.querySelectorAll(".del-slot-btn").forEach((b) => {
        b.onclick = () => {
          const s = state.lawyerSlots[Number(b.dataset.idx)];
          openModal(
            "Remove Slot (Emergency Cancel)",
            `
              ${!s.is_available ? `<div class="alert warn">This slot is booked by <strong>${esc(s.owner_label)}</strong>. Removing it cancels their booking and sends an emergency email.</div>` : ""}
              <form id="m-del-slot-form">
                <div class="field"><label>Reason</label><input class="input" id="m-del-reason" value="Lawyer is unavailable due to an emergency." required /></div>
                <div style="display:flex;gap:0.65rem;justify-content:flex-end">
                  <button class="btn btn-secondary" id="m-dl-abort" type="button">Keep Slot</button>
                  <button class="btn btn-danger" type="submit">Remove Slot</button>
                </div>
              </form>
            `,
            () => {
              document.getElementById("m-dl-abort").onclick = closeModal;
              document.getElementById("m-del-slot-form").onsubmit = async (e) => {
                e.preventDefault();
                const res = await api("/api/admin/slots/remove", {
                  method: "POST",
                  body: JSON.stringify({
                    lawyer_name: state.selectedManageLawyer,
                    slot: s.date_slot,
                    reason: document.getElementById("m-del-reason").value,
                  }),
                });
                closeModal();
                handleActionResult(res, () => switchPage("admin_lawyers"));
              };
            }
          );
        };
      });
    } else if (tab === "remove_lawyer" && lawyers.length) {
      document.getElementById("admin-remove-lawyer-form").onsubmit = async (e) => {
        e.preventDefault();
        const lName = document.getElementById("rem-l-select").value;
        const reason = document.getElementById("rem-l-reason").value;
        const res = await api(`/api/admin/lawyers/${encodeURIComponent(lName)}/remove`, {
          method: "POST",
          body: JSON.stringify({ reason }),
        });
        handleActionResult(res, () => switchPage("admin_lawyers"));
      };
    }
  }

  // ---------------- Admin: Users ----------------
  function renderAdminUsers() {
    const q = state.userSearch.trim().toLowerCase();
    const filtered = state.adminUsers.filter(
      (u) => !q || `${u.username} ${u.first_name} ${u.last_name} ${u.email}`.toLowerCase().includes(q)
    );

    renderAppShell(`
      <div class="page-header">
        <div>
          <h2>${icon("users")} Manage Users</h2>
          <p>Create accounts, update user profiles &amp; roles, reset passwords, or delete users.</p>
        </div>
        <button class="btn btn-primary btn-sm" id="create-user-modal-btn" type="button">${icon("plus", "icon-sm")} Create User / Admin</button>
      </div>

      <div class="card">
        <div class="field" style="max-width:360px">
          <input class="input" id="user-search-input" placeholder="Search username, name, or email..." value="${esc(state.userSearch)}" />
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>User</th><th>Contact</th><th>CNIC</th><th>Role</th><th>Status</th><th>Bookings</th><th>Actions</th></tr></thead>
            <tbody>
              ${filtered
                .map(
                  (u, idx) => `
                <tr>
                  <td><strong>@${esc(u.username)}</strong><div class="muted" style="font-size:0.8rem">${esc(u.first_name)} ${esc(u.last_name)}</div></td>
                  <td><div>${esc(u.email)}</div><div class="muted" style="font-size:0.8rem">${esc(u.mobile)}</div></td>
                  <td>${esc(u.cnic)}</td>
                  <td><span class="badge ${u.role === "admin" ? "gold" : "navy"}">${esc(u.role)}</span></td>
                  <td><span class="badge ${u.is_active ? "green" : "red"}">${u.is_active ? "Active" : "Disabled"}</span></td>
                  <td>${u.booked_count}</td>
                  <td style="display:flex;gap:0.35rem;flex-wrap:wrap">
                    <button class="btn btn-secondary btn-sm edit-u-btn" data-idx="${idx}" title="Edit User" type="button">${icon("edit", "icon-sm")}</button>
                    <button class="btn btn-secondary btn-sm pw-u-btn" data-idx="${idx}" title="Reset Password" type="button">${icon("key", "icon-sm")}</button>
                    ${u.username !== state.user.username ? `<button class="btn btn-danger btn-sm del-u-btn" data-idx="${idx}" title="Delete User" type="button">${icon("trash", "icon-sm")}</button>` : ""}
                  </td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `);

    const searchInp = document.getElementById("user-search-input");
    searchInp.oninput = (e) => {
      state.userSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const ref = document.getElementById("user-search-input");
      if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
    };

    document.getElementById("create-user-modal-btn").onclick = () => {
      openModal(
        "Create User / Admin",
        `
          <form id="m-create-user-form">
            <div class="grid-2">
              <div class="field"><label>First Name</label><input class="input" name="first_name" required /></div>
              <div class="field"><label>Last Name</label><input class="input" name="last_name" required /></div>
            </div>
            <div class="grid-2">
              <div class="field"><label>Username</label><input class="input" name="username" required /></div>
              <div class="field"><label>Role</label><select class="select" name="role"><option value="user">user</option><option value="admin">admin</option></select></div>
            </div>
            <div class="field"><label>Email</label><input class="input" type="email" name="email" required /></div>
            <div class="grid-2">
              <div class="field"><label>Mobile</label><input class="input" name="mobile" placeholder="03001234567" required /></div>
              <div class="field"><label>CNIC</label><input class="input" name="cnic" placeholder="35202-1234567-1" required /></div>
            </div>
            <div class="grid-2">
              <div class="field"><label>Password</label><input class="input" type="password" name="password" required /></div>
              <div class="field"><label>Confirm Password</label><input class="input" type="password" name="confirm_password" required /></div>
            </div>
            <button class="btn btn-primary" style="width:100%" type="submit">Create Account</button>
          </form>
        `,
        () => {
          document.getElementById("m-create-user-form").onsubmit = async (e) => {
            e.preventDefault();
            try {
              const fd = Object.fromEntries(new FormData(e.target).entries());
              const res = await api("/api/admin/users", { method: "POST", body: JSON.stringify(fd) });
              closeModal();
              handleActionResult(res, () => switchPage("admin_users"));
            } catch (err) {
              toast(err.message, "error");
            }
          };
        }
      );
    };

    document.querySelectorAll(".edit-u-btn").forEach((b) => {
      b.onclick = () => {
        const u = filtered[Number(b.dataset.idx)];
        openModal(
          `Edit @${u.username}`,
          `
            <form id="m-edit-u-form">
              <div class="grid-2">
                <div class="field"><label>First Name</label><input class="input" name="first_name" value="${esc(u.first_name)}" required /></div>
                <div class="field"><label>Last Name</label><input class="input" name="last_name" value="${esc(u.last_name)}" required /></div>
              </div>
              <div class="field"><label>Email</label><input class="input" type="email" name="email" value="${esc(u.email)}" required /></div>
              <div class="grid-2">
                <div class="field"><label>Mobile</label><input class="input" name="mobile" value="${esc(u.mobile)}" required /></div>
                <div class="field"><label>CNIC</label><input class="input" name="cnic" value="${esc(u.cnic)}" required /></div>
              </div>
              <div class="grid-2">
                <div class="field"><label>Role</label><select class="select" name="role"><option value="user" ${u.role === "user" ? "selected" : ""}>user</option><option value="admin" ${u.role === "admin" ? "selected" : ""}>admin</option></select></div>
                <div class="field" style="align-self:center"><label style="display:flex;align-items:center;gap:0.5rem"><input type="checkbox" name="is_active" ${u.is_active ? "checked" : ""} /> Account Active</label></div>
              </div>
              <button class="btn btn-primary" style="width:100%" type="submit">Save Changes</button>
            </form>
          `,
          () => {
            document.getElementById("m-edit-u-form").onsubmit = async (e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              const payload = {
                first_name: fd.get("first_name"),
                last_name: fd.get("last_name"),
                email: fd.get("email"),
                mobile: fd.get("mobile"),
                cnic: fd.get("cnic"),
                role: fd.get("role"),
                is_active: fd.get("is_active") === "on",
              };
              const res = await api(`/api/admin/users/${encodeURIComponent(u.username)}`, {
                method: "PUT",
                body: JSON.stringify(payload),
              });
              closeModal();
              handleActionResult(res, () => switchPage("admin_users"));
            };
          }
        );
      };
    });

    document.querySelectorAll(".pw-u-btn").forEach((b) => {
      b.onclick = () => {
        const u = filtered[Number(b.dataset.idx)];
        openModal(
          `Reset Password for @${u.username}`,
          `
            <form id="m-pw-u-form">
              <div class="field"><label>New Password</label><input class="input" type="password" name="new_password" required /></div>
              <div class="field"><label>Confirm Password</label><input class="input" type="password" name="confirm_password" required /></div>
              <button class="btn btn-primary" style="width:100%" type="submit">Update Password</button>
            </form>
          `,
          () => {
            document.getElementById("m-pw-u-form").onsubmit = async (e) => {
              e.preventDefault();
              const fd = Object.fromEntries(new FormData(e.target).entries());
              const res = await api(`/api/admin/users/${encodeURIComponent(u.username)}/password`, {
                method: "POST",
                body: JSON.stringify(fd),
              });
              closeModal();
              handleActionResult(res);
            };
          }
        );
      };
    });

    document.querySelectorAll(".del-u-btn").forEach((b) => {
      b.onclick = () => {
        const u = filtered[Number(b.dataset.idx)];
        openModal(
          `Delete @${u.username}`,
          `
            <div class="alert warn">Deleting <strong>@${esc(u.username)}</strong> removes their chat history and releases <strong>${u.booked_count}</strong> booked appointment(s).</div>
            <div style="display:flex;gap:0.65rem;justify-content:flex-end">
              <button class="btn btn-secondary" id="du-abort" type="button">Cancel</button>
              <button class="btn btn-danger" id="du-confirm" type="button">Delete User</button>
            </div>
          `,
          () => {
            document.getElementById("du-abort").onclick = closeModal;
            document.getElementById("du-confirm").onclick = async () => {
              const res = await api(`/api/admin/users/${encodeURIComponent(u.username)}`, { method: "DELETE" });
              closeModal();
              handleActionResult(res, () => switchPage("admin_users"));
            };
          }
        );
      };
    });
  }

  // ---------------- Admin: All Bookings & Audit ----------------
  function renderAdminBookings() {
    const all = state.adminBookings;
    const lawyers = [...new Set(all.map((r) => r.lawyer_title))].sort();
    const q = state.bookingSearch.trim().toLowerCase();
    const shown = all.filter((r) => {
      if (state.bookingStatusFilter === "Booked" && r.is_available) return false;
      if (state.bookingStatusFilter === "Available" && !r.is_available) return false;
      if (state.bookingLawyerFilter !== "All" && r.lawyer_title !== state.bookingLawyerFilter) return false;
      if (q && !r.owner_label.toLowerCase().includes(q) && !r.email.toLowerCase().includes(q)) return false;
      return true;
    });

    const bookedRows = all.filter((r) => !r.is_available);
    const futureAvail = all.filter((r) => r.is_available && r.is_future);
    const activeUsers = state.adminUsers.filter((u) => u.is_active);
    const tab = state.adminBookingsTab;

    let bodyHtml = "";
    if (tab === "list") {
      bodyHtml = `
        <div class="grid-2" style="grid-template-columns:repeat(3,1fr);margin-bottom:1rem">
          <div class="field" style="margin:0">
            <label>Status</label>
            <select class="select" id="bk-status">
              <option value="All" ${state.bookingStatusFilter === "All" ? "selected" : ""}>All</option>
              <option value="Booked" ${state.bookingStatusFilter === "Booked" ? "selected" : ""}>Booked</option>
              <option value="Available" ${state.bookingStatusFilter === "Available" ? "selected" : ""}>Available</option>
            </select>
          </div>
          <div class="field" style="margin:0">
            <label>Attorney</label>
            <select class="select" id="bk-lawyer">
              <option value="All">All Attorneys</option>
              ${lawyers.map((l) => `<option value="${esc(l)}" ${state.bookingLawyerFilter === l ? "selected" : ""}>${esc(l)}</option>`).join("")}
            </select>
          </div>
          <div class="field" style="margin:0">
            <label>Search Client</label>
            <input class="input" id="bk-search" value="${esc(state.bookingSearch)}" placeholder="Username, name, or email" />
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Date &amp; Time</th><th>Attorney</th><th>Specialization</th><th>Status</th><th>Booked By</th><th>Actions</th></tr></thead>
            <tbody>
              ${shown
                .map(
                  (r, i) => `
                <tr>
                  <td>${esc(r.date_label)}</td>
                  <td>${esc(r.lawyer_title)}</td>
                  <td>${esc(r.specialization_label)}</td>
                  <td><span class="badge ${r.is_available ? "green" : "gold"}">${r.is_available ? "Available" : "Booked"}</span></td>
                  <td>${esc(r.owner_label)}${r.email ? `<div class="muted" style="font-size:0.78rem">${esc(r.email)}</div>` : ""}</td>
                  <td>${!r.is_available ? `<button class="btn btn-danger btn-sm bk-em-cancel" data-idx="${i}" type="button">${icon("alert", "icon-sm")} Cancel</button>` : (r.is_future ? `<button class="btn btn-secondary btn-sm bk-assign-btn" data-idx="${i}" type="button">${icon("plus", "icon-sm")} Assign</button>` : `<span class="muted" style="font-size:0.78rem">Past</span>`)}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    } else if (tab === "move") {
      bodyHtml = bookedRows.length && futureAvail.length
        ? `<form id="bk-move-form">
            <div class="field">
              <label>Existing Booking</label>
              <select class="select" name="cur" required>
                ${bookedRows.map((r) => `<option value="${esc(r.lawyer_name)}|${esc(r.date_slot)}">${esc(r.date_label)} — ${esc(r.lawyer_title)} — ${esc(r.owner_label)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label>Target Upcoming Open Slot</label>
              <select class="select" name="target" required>
                ${futureAvail.map((r) => `<option value="${esc(r.lawyer_name)}|${esc(r.date_slot)}">${esc(r.date_label)} — ${esc(r.lawyer_title)} (${esc(r.specialization_label)})</option>`).join("")}
              </select>
            </div>
            <div class="field"><label>Reason / Note to User</label><input class="input" name="reason" placeholder="Schedule adjusted by clinic" /></div>
            <button class="btn btn-primary" type="submit">${icon("refresh", "icon-sm")} Move Appointment &amp; Notify User</button>
          </form>`
        : `<p class="muted">Need at least one booked slot and one upcoming available slot to reassign.</p>`;
    } else if (tab === "book_for") {
      bodyHtml = activeUsers.length && futureAvail.length
        ? `<form id="bk-for-form">
            <div class="field">
              <label>User</label>
              <select class="select" name="target_username" required>
                ${activeUsers.map((u) => `<option value="${esc(u.username)}">@${esc(u.username)} — ${esc(u.first_name)} ${esc(u.last_name)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label>Upcoming Available Slot</label>
              <select class="select" name="slot_key" required>
                ${futureAvail.map((r) => `<option value="${esc(r.lawyer_name)}|${esc(r.date_slot)}">${esc(r.date_label)} — ${esc(r.lawyer_title)} (${esc(r.specialization_label)})</option>`).join("")}
              </select>
            </div>
            <button class="btn btn-primary" type="submit">${icon("calendar", "icon-sm")} Book for User</button>
          </form>`
        : `<p class="muted">Need at least one active user and one upcoming open slot.</p>`;
    } else {
      bodyHtml = state.adminAuditLogs.length
        ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>Time</th><th>Admin</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
            <tbody>
              ${state.adminAuditLogs.map((l) => `<tr><td>${esc(l.time)}</td><td>@${esc(l.admin_username)}</td><td><span class="badge navy">${esc(l.action)}</span></td><td>${esc(l.target)}</td><td>${esc(l.details)}</td></tr>`).join("")}
            </tbody>
          </table></div>`
        : `<p class="muted">No admin audit events recorded yet.</p>`;
    }

    renderAppShell(`
      <div class="page-header">
        <div>
          <h2>${icon("clipboard")} All Bookings &amp; Audit Log</h2>
          <p>Unmasked master schedule, emergency booking cancellation, reassignment, and audit trail.</p>
        </div>
      </div>

      <div class="card">
        <div class="subtabs">
          <button class="${tab === "list" ? "active" : ""}" data-tab="list" type="button">${icon("calendar", "icon-sm")} Master Schedule</button>
          <button class="${tab === "move" ? "active" : ""}" data-tab="move" type="button">${icon("refresh", "icon-sm")} Move / Reassign</button>
          <button class="${tab === "book_for" ? "active" : ""}" data-tab="book_for" type="button">${icon("plus", "icon-sm")} Book for User</button>
          <button class="${tab === "audit" ? "active" : ""}" data-tab="audit" type="button">${icon("file", "icon-sm")} Audit Log</button>
        </div>
        ${bodyHtml}
      </div>
    `);

    document.querySelectorAll(".subtabs button").forEach((b) => {
      b.onclick = () => { state.adminBookingsTab = b.dataset.tab; render(); };
    });

    if (tab === "list") {
      document.getElementById("bk-status").onchange = (e) => { state.bookingStatusFilter = e.target.value; render(); };
      document.getElementById("bk-lawyer").onchange = (e) => { state.bookingLawyerFilter = e.target.value; render(); };
      const sInp = document.getElementById("bk-search");
      sInp.oninput = (e) => {
        state.bookingSearch = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const ref = document.getElementById("bk-search");
        if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
      };
      document.querySelectorAll(".bk-em-cancel").forEach((b) => {
        b.onclick = () => {
          const r = shown[Number(b.dataset.idx)];
          openModal(
            "Emergency Cancel Booking",
            `
              <div class="alert warn">Cancelling <strong>${esc(r.owner_label)}</strong> with <strong>${esc(r.lawyer_title)}</strong> on <strong>${esc(r.date_label)}</strong> frees the slot and emails the user.</div>
              <form id="m-em-cancel-form">
                <div class="field"><label>Reason</label><input class="input" id="m-em-reason" value="Lawyer is unavailable due to an emergency." required /></div>
                <div style="display:flex;gap:0.65rem;justify-content:flex-end">
                  <button class="btn btn-secondary" id="em-abort" type="button">Keep</button>
                  <button class="btn btn-danger" type="submit">${icon("alert", "icon-sm")} Confirm Cancel &amp; Email</button>
                </div>
              </form>
            `,
            () => {
              document.getElementById("em-abort").onclick = closeModal;
              document.getElementById("m-em-cancel-form").onsubmit = async (e) => {
                e.preventDefault();
                const res = await api("/api/admin/bookings/cancel", {
                  method: "POST",
                  body: JSON.stringify({
                    lawyer_name: r.lawyer_name,
                    slot: r.date_slot,
                    reason: document.getElementById("m-em-reason").value,
                  }),
                });
                closeModal();
                handleActionResult(res, () => switchPage("admin_bookings"));
              };
            }
          );
        };
      });
      document.querySelectorAll(".bk-assign-btn").forEach((b) => {
        b.onclick = () => {
          const r = shown[Number(b.dataset.idx)];
          if (!activeUsers.length) { toast("No active users found.", "error"); return; }
          openModal(
            "Assign Slot to User",
            `
              <form id="m-assign-form">
                <div class="summary-box"><strong>${esc(r.lawyer_title)}</strong> · ${esc(r.date_label)}</div>
                <div class="field">
                  <label>Select User</label>
                  <select class="select" id="m-assign-u">
                    ${activeUsers.map((u) => `<option value="${esc(u.username)}">@${esc(u.username)} — ${esc(u.first_name)} ${esc(u.last_name)}</option>`).join("")}
                  </select>
                </div>
                <button class="btn btn-primary" style="width:100%" type="submit">${icon("calendar", "icon-sm")} Confirm Booking</button>
              </form>
            `,
            () => {
              document.getElementById("m-assign-form").onsubmit = async (e) => {
                e.preventDefault();
                const res = await api("/api/admin/bookings/book", {
                  method: "POST",
                  body: JSON.stringify({
                    target_username: document.getElementById("m-assign-u").value,
                    lawyer_name: r.lawyer_name,
                    slot: r.date_slot,
                  }),
                });
                closeModal();
                handleActionResult(res, () => switchPage("admin_bookings"));
              };
            }
          );
        };
      });
    } else if (tab === "move" && document.getElementById("bk-move-form")) {
      document.getElementById("bk-move-form").onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const [curL, curS] = fd.get("cur").split("|");
        const [newL, newS] = fd.get("target").split("|");
        const res = await api("/api/admin/bookings/reschedule", {
          method: "POST",
          body: JSON.stringify({
            current_lawyer: curL,
            current_slot: curS,
            new_lawyer: newL,
            new_slot: newS,
            reason: fd.get("reason") || "",
          }),
        });
        handleActionResult(res, () => switchPage("admin_bookings"));
      };
    } else if (tab === "book_for" && document.getElementById("bk-for-form")) {
      document.getElementById("bk-for-form").onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const [lName, dt] = fd.get("slot_key").split("|");
        const res = await api("/api/admin/bookings/book", {
          method: "POST",
          body: JSON.stringify({
            target_username: fd.get("target_username"),
            lawyer_name: lName,
            slot: dt,
          }),
        });
        handleActionResult(res, () => switchPage("admin_bookings"));
      };
    }
  }

  function render() {
    if (!state.user) return renderAuth();
    if (state.page === "chat") return renderChatPage();
    if (state.user.role !== "admin") {
      if (state.page === "my_appointments") return renderMyAppointments();
      return renderBookSlots();
    }
    if (state.page === "admin_lawyers") return renderAdminLawyers();
    if (state.page === "admin_users") return renderAdminUsers();
    if (state.page === "admin_bookings") return renderAdminBookings();
    return renderAdminDashboard();
  }

  bootstrap();
})();
