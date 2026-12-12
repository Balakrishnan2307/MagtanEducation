(function () {
  const D = window.MAGTAN_DATA;

  const state = {
    view: 'prototype',
    screen: 'login',
    loginTab: 'admin', // 'admin' | 'employee'
    role: 'admin', // 'admin' | 'employee'
    activeEmployeeId: 'MIT-104', // Arjun Menon default when logging in as Employee
    dept: 'all',
    searchQuery: '',
    taskFilter: 'All',
    attendTab: 'live', // admin: 'live' | 'leaves' | 'corrections'; employee: 'check' | 'leaves' | 'corrections'
    courseTab: 'active',
    notifFilter: 'all',
    gpsEnabled: true,
    salaryAccess: {
      admin: true,
      manager: false,
      employee: true
    },
    employees: JSON.parse(JSON.stringify(D.employees)),
    tasks: JSON.parse(JSON.stringify(D.tasks)),
    leaves: JSON.parse(JSON.stringify(D.leaveRequests)),
    corrections: JSON.parse(JSON.stringify(D.correctionRequests)),
    courses: JSON.parse(JSON.stringify(D.courses)),
    notifications: JSON.parse(JSON.stringify(D.notifications)),
    auditLogs: JSON.parse(JSON.stringify(D.auditLogs)),
    chatMessages: JSON.parse(JSON.stringify(D.chatMessages || {})),
    activeChatEmpId: null,
    salaryStatus: {},
    // Live attendance records per employee for today (12 Dec 2026)
    todayAttendance: {}
  };

  // Seed today's attendance state & salary status from employee list
  state.employees.forEach((emp, idx) => {
    const isPresent = emp.attendance === 'Present';
    state.todayAttendance[emp.id] = {
      checkedIn: isPresent,
      checkInTime: isPresent ? '09:12 AM' : '--:--',
      checkOutTime: '--:--',
      startedAt: isPresent ? Date.now() - (2 * 3600 + 18 * 60) * 1000 : null,
      status: emp.status === 'Active' ? emp.attendance : 'Inactive',
      gps: isPresent ? 'Office HQ (Verified)' : emp.attendance
    };
    state.salaryStatus[emp.id] = idx % 3 === 2 ? 'Pending' : 'Paid';
    if (!state.chatMessages[emp.id]) state.chatMessages[emp.id] = [];
  });

  const els = {
    screenNav: document.getElementById('screenNav'),
    phoneScreen: document.getElementById('phoneScreen'),
    phoneBottomNav: document.getElementById('phoneBottomNav'),
    statusBar: document.querySelector('.phone-statusbar'),
    stageScreenTitle: document.getElementById('stageScreenTitle'),
    stageScreenDesc: document.getElementById('stageScreenDesc'),
    stageBadges: document.getElementById('stageBadges'),
    specContent: document.getElementById('specContent'),
    roleSelect: document.getElementById('roleSelect'),
    deptFilter: document.getElementById('deptFilter'),
    prototypeView: document.getElementById('prototypeView'),
    boardView: document.getElementById('boardView'),
    screensGrid: document.getElementById('screensGrid'),
    sheet: document.getElementById('phoneSheet'),
    sheetBackdrop: document.getElementById('phoneSheetBackdrop'),
    sheetTitle: document.getElementById('phoneSheetTitle'),
    sheetBody: document.getElementById('phoneSheetBody'),
    sheetClose: document.getElementById('phoneSheetClose'),
    toast: document.getElementById('phoneToast'),
    dsModalBackdrop: document.getElementById('dsModalBackdrop'),
    dsModalBtn: document.getElementById('designSystemBtn'),
    dsModalClose: document.getElementById('dsModalClose'),
    dsModalBody: document.getElementById('dsModalBody')
  };

  let toastTimer = null;

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2400);
  }

  function openSheet(title, html) {
    els.sheetTitle.textContent = title;
    els.sheetBody.innerHTML = html;
    els.sheetBackdrop.classList.add('open');
    els.sheet.classList.add('open');
    els.sheet.setAttribute('aria-hidden', 'false');
  }

  function closeSheet() {
    els.sheetBackdrop.classList.remove('open');
    els.sheet.classList.remove('open');
    els.sheet.setAttribute('aria-hidden', 'true');
  }

  function activeEmployee() {
    return state.employees.find((e) => e.id === state.activeEmployeeId) || state.employees[1];
  }

  function currentUser() {
    if (state.role === 'employee') {
      const emp = activeEmployee();
      return {
        id: 'employee',
        label: 'Employee Portal',
        userName: emp.name,
        designation: emp.designation,
        dept: emp.dept,
        email: emp.email,
        avatar: emp.initials,
        empId: emp.id
      };
    }
    return {
      ...D.roles.admin,
      label: 'Admin Portal'
    };
  }

  function nowClockLabel() {
    const d = new Date();
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  function formatINR(n) {
    return '₹' + Number(n).toLocaleString('en-IN');
  }

  function formatElapsed(empId) {
    const rec = state.todayAttendance[empId];
    if (!rec || !rec.checkedIn || !rec.startedAt) return '00:00:00';
    const sec = Math.max(0, Math.floor((Date.now() - rec.startedAt) / 1000));
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  function getFilteredEmployees() {
    let list = state.employees;
    if (state.dept !== 'all') {
      list = list.filter((e) => e.dept === state.dept);
    }
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q)
      );
    }
    return list;
  }

  function getFilteredTasks() {
    let list = state.tasks;
    if (state.role === 'employee') {
      const emp = activeEmployee();
      list = list.filter((t) => t.assignees.includes(emp.name));
    } else if (state.dept !== 'all') {
      list = list.filter((t) => t.dept === state.dept);
    }
    if (state.taskFilter !== 'All') {
      list = list.filter((t) => t.status === state.taskFilter);
    }
    return list;
  }

  function unreadCount() {
    return state.notifications.filter((n) => n.unread).length;
  }

  function statusChipClass(status) {
    if (['Present', 'Completed', 'Approved', 'Active', 'Paid'].includes(status)) return 'green';
    if (['In Progress', 'Submitted', 'Pending', 'Late', 'On Leave', 'Checked Out'].includes(status)) return 'amber';
    if (['Absent', 'High', 'Inactive', 'Rejected'].includes(status)) return 'red';
    return 'gray';
  }

  function priorityChipClass(p) {
    if (p === 'High') return 'red';
    if (p === 'Medium') return 'amber';
    return 'blue';
  }

  function syncToolbarSelect() {
    if (state.screen === 'login') {
      els.roleSelect.value = 'login';
    } else {
      els.roleSelect.value = state.role;
    }
  }

  function go(screenId) {
    state.screen = screenId;
    if (screenId === 'attendance') {
      state.attendTab = state.role === 'admin' ? 'live' : 'check';
    }
    closeSheet();
    syncToolbarSelect();
    renderAll();
    els.phoneScreen.scrollTop = 0;
  }

  /* ==================== Dual Separate Login Screen ==================== */
  function renderLogin() {
    const isEmp = state.loginTab === 'employee';
    const activeEmps = state.employees.filter((e) => e.status === 'Active');

    return `
      <div class="login-screen ${isEmp ? 'employee-mode' : ''}">
        <div class="login-brand">
          <div class="login-logo">${isEmp ? '👤' : 'M'}</div>
          <h1>MAGTAN ${isEmp ? 'EMPLOYEE' : 'ADMIN'}</h1>
          <p>${isEmp ? 'Employee Self-Service Portal' : 'Administration &amp; Management Portal'}</p>
        </div>

        <div class="portal-tabs" role="tablist" aria-label="Choose Login Portal">
          <button class="portal-tab-btn ${!isEmp ? 'active' : ''}" data-action="switch-login-tab" data-tab="admin" type="button">
            🛡️ Admin Login
          </button>
          <button class="portal-tab-btn ${isEmp ? 'active' : ''}" data-action="switch-login-tab" data-tab="employee" type="button">
            👤 Employee Login
          </button>
        </div>

        ${!isEmp ? `
          <form class="login-card" id="adminLoginForm">
            <div style="font-size:15px;font-weight:800;color:var(--navy-900);margin-bottom:2px;">Admin Sign In</div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:12px;">Manage employees, assign tasks &amp; monitor attendance</div>

            <div class="portal-cred-hint">
              <strong>Demo Admin:</strong> <code>admin@magtan.in</code> • Pass: <code>admin123</code>
            </div>

            <div class="m-field">
              <label for="adminEmail">Admin Email</label>
              <input id="adminEmail" name="email" class="m-input" type="email" value="admin@magtan.in" required />
            </div>

            <div class="m-field">
              <label for="adminPass">Password</label>
              <input id="adminPass" name="pass" class="m-input" type="password" value="admin123" required />
            </div>

            <button class="m-btn primary" type="submit">Login to Admin Portal →</button>
          </form>
        ` : `
          <form class="login-card" id="employeeLoginForm">
            <div style="font-size:15px;font-weight:800;color:#065f46;margin-bottom:2px;">Employee Sign In</div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:12px;">Mark attendance, view assigned tasks &amp; request leave</div>

            <div class="portal-cred-hint emp">
              Pick any employee below to test their personal tasks &amp; attendance!
            </div>

            <div class="m-field">
              <label for="empSelectLogin">Employee ID / Name</label>
              <select id="empSelectLogin" name="empId" class="m-select">
                ${activeEmps
                  .map(
                    (e) =>
                      `<option value="${e.id}" ${e.id === state.activeEmployeeId ? 'selected' : ''}>${e.id} — ${e.name} (${e.dept})</option>`
                  )
                  .join('')}
              </select>
            </div>

            <div class="m-field">
              <label for="empPass">Password</label>
              <input id="empPass" name="pass" class="m-input" type="password" value="emp123" required />
            </div>

            <button class="m-btn emerald" type="submit">Login to Employee Portal →</button>
          </form>
        `}

        <div style="text-align:center;font-size:10.5px;color:var(--text-muted);margin-top:auto;padding-top:16px;">
          Separate Admin &amp; Employee Access • MAGTAN IT &amp; Education
        </div>
      </div>
    `;
  }

  /* ==================== Dashboard ==================== */
  function renderDashboard() {
    if (state.role === 'employee') return renderEmployeeDashboard();
    return renderAdminDashboard();
  }

  function renderAdminDashboard() {
    const user = currentUser();
    const activeEmps = state.employees.filter((e) => e.status === 'Active');
    const presentCount = activeEmps.filter((e) => state.todayAttendance[e.id]?.status === 'Present').length;
    const onLeaveCount = activeEmps.filter((e) => state.todayAttendance[e.id]?.status === 'On Leave').length;
    const absentCount = activeEmps.filter((e) => !['Present', 'On Leave'].includes(state.todayAttendance[e.id]?.status)).length;
    const total = Math.max(1, activeEmps.length);

    const pendingTasks = state.tasks.filter((t) => t.status !== 'Completed').length;
    const reviewTasks = state.tasks.filter((t) => t.status === 'Submitted').length;
    const pendingLeaves = state.leaves.filter((l) => l.status === 'Pending').length;

    const itCount = activeEmps.filter((e) => e.dept === 'IT').length;
    const eduCount = activeEmps.filter((e) => e.dept === 'Education').length;

    const r = 34;
    const c = 2 * Math.PI * r;
    const pLen = (presentCount / total) * c;
    const lLen = (onLeaveCount / total) * c;
    const aLen = (absentCount / total) * c;

    return `
      <div class="m-hero">
        <div class="m-topbar">
          <div>
            <div class="m-greeting">🛡️ Admin Portal</div>
            <div class="m-user-name">${user.userName}</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button class="m-icon-btn" data-nav="notifications" type="button" title="Notifications">
              🔔${unreadCount() ? '<span class="m-dot-badge"></span>' : ''}
            </button>
            <button class="logout-pill" data-action="logout" data-tab="admin" type="button">Logout</button>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="chip" style="background:rgba(255,255,255,0.16);color:#fff;">MAGTAN IT (${itCount}) &amp; Education (${eduCount})</span>
          <span class="chip" style="background:rgba(16,185,129,0.25);color:#a7f3d0;">${presentCount}/${activeEmps.length} Present Today</span>
        </div>
      </div>

      <div class="m-body overlap">
        <div class="m-kpi-grid">
          <div class="m-kpi-card" style="cursor:pointer;" data-nav="employees">
            <div class="m-kpi-label">Active Employees</div>
            <div class="m-kpi-val">${activeEmps.length}</div>
            <div class="m-kpi-sub">IT: ${itCount} • Edu: ${eduCount}</div>
          </div>
          <div class="m-kpi-card" style="cursor:pointer;" data-nav="tasks">
            <div class="m-kpi-label">Open Tasks</div>
            <div class="m-kpi-val">${pendingTasks}</div>
            <div class="m-kpi-sub warn">${reviewTasks} awaiting review</div>
          </div>
        </div>

        <div class="m-card">
          <div class="m-section-head">
            <span class="m-section-title">Admin Quick Actions</span>
          </div>
          <div class="m-btn-row" style="margin-bottom:8px;">
            <button class="m-btn primary sm" style="flex:1;" data-action="new-task" type="button">+ Assign Task</button>
            <button class="m-btn outline sm" style="flex:1;" data-nav="attendance" type="button">📍 In/Out Time</button>
          </div>
          <div class="m-btn-row">
            <button class="m-btn outline sm" style="flex:1;" data-nav="salary" type="button">📊 Salary Sheet</button>
            <button class="m-btn outline sm" style="flex:1;" data-nav="chat" type="button">💬 Team Chat</button>
          </div>
          <div class="m-btn-row" style="margin-top:8px;">
            <button class="m-btn outline sm" style="flex:1;" data-action="add-employee" type="button">+ Add Employee</button>
            <button class="m-btn outline sm" style="flex:1;" data-action="open-leaves-admin" type="button">Leaves (${pendingLeaves})</button>
          </div>
        </div>

        <div class="m-card">
          <div class="m-section-head">
            <span class="m-section-title">Live Attendance Summary</span>
            <button class="m-link-btn" data-nav="attendance" type="button">View all →</button>
          </div>
          <div class="donut-wrap">
            <svg width="86" height="86" viewBox="0 0 86 86" aria-hidden="true">
              <circle cx="43" cy="43" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="10"/>
              <circle cx="43" cy="43" r="${r}" fill="none" stroke="#10b981" stroke-width="10"
                stroke-dasharray="${pLen} ${c}" stroke-dashoffset="0" transform="rotate(-90 43 43)"/>
              <circle cx="43" cy="43" r="${r}" fill="none" stroke="#f59e0b" stroke-width="10"
                stroke-dasharray="${lLen} ${c}" stroke-dashoffset="-${pLen}" transform="rotate(-90 43 43)"/>
              <circle cx="43" cy="43" r="${r}" fill="none" stroke="#ef4444" stroke-width="10"
                stroke-dasharray="${aLen} ${c}" stroke-dashoffset="-${pLen + lLen}" transform="rotate(-90 43 43)"/>
              <text x="43" y="47" text-anchor="middle" font-size="14" font-weight="800" fill="#0f3057">${Math.round((presentCount / total) * 100)}%</text>
            </svg>
            <div class="donut-legend">
              <div class="legend-item"><span><span class="legend-dot" style="background:#10b981;"></span>Present</span><strong>${presentCount}</strong></div>
              <div class="legend-item"><span><span class="legend-dot" style="background:#f59e0b;"></span>On Leave</span><strong>${onLeaveCount}</strong></div>
              <div class="legend-item"><span><span class="legend-dot" style="background:#ef4444;"></span>Absent / Out</span><strong>${absentCount}</strong></div>
            </div>
          </div>
        </div>

        <div class="m-card">
          <div class="m-section-head">
            <span class="m-section-title">Switch to Test Employee View</span>
          </div>
          <p style="margin:0 0 8px;font-size:11.5px;color:var(--text-secondary);">
            After assigning a task, open the Employee Portal to see it live and mark attendance.
          </p>
          <button class="m-btn emerald sm" style="width:100%;" data-action="logout" data-tab="employee" type="button">
            Open Employee Login →
          </button>
        </div>
      </div>
    `;
  }

  function renderEmployeeDashboard() {
    const emp = activeEmployee();
    const rec = state.todayAttendance[emp.id];
    const myTasks = state.tasks.filter((t) => t.assignees.includes(emp.name));
    const openTasks = myTasks.filter((t) => t.status !== 'Completed');

    return `
      <div class="m-hero employee-hero">
        <div class="m-topbar">
          <div>
            <div class="m-greeting">👤 Employee Portal • ${emp.id}</div>
            <div class="m-user-name">${emp.name}</div>
          </div>
          <button class="logout-pill" data-action="logout" data-tab="employee" type="button">Logout</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="chip" style="background:rgba(255,255,255,0.18);color:#fff;">MAGTAN ${emp.dept}</span>
          <span class="chip" style="background:rgba(255,255,255,0.18);color:#fff;">${emp.designation}</span>
        </div>
      </div>

      <div class="m-body overlap">
        <!-- Prominent Live Attendance Card for Employee -->
        <div class="live-punch-card">
          <div class="punch-status-row">
            <div>
              <div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;">Today's Attendance</div>
              <div class="punch-timer" id="liveElapsed">${formatElapsed(emp.id)}</div>
            </div>
            <span class="chip ${rec.checkedIn ? 'green' : 'amber'}">${rec.checkedIn ? '● Checked In' : rec.checkOutTime !== '--:--' ? 'Checked Out' : 'Not Checked In'}</span>
          </div>
          <div style="font-size:11px;color:var(--text-secondary);display:flex;justify-content:space-between;margin-bottom:10px;">
            <span>In: <strong>${rec.checkInTime}</strong></span>
            <span>Out: <strong>${rec.checkOutTime}</strong></span>
            <span>${state.gpsEnabled ? '📍 GPS On' : 'Manual'}</span>
          </div>
          <button class="m-btn ${rec.checkedIn ? 'primary' : 'emerald'}" style="background:${rec.checkedIn ? '#d97706' : '#059669'};" data-action="toggle-checkin" type="button">
            ${rec.checkedIn ? 'Check Out Now' : 'Check In Now'}
          </button>
        </div>

        <div class="m-kpi-grid">
          <div class="m-kpi-card" style="cursor:pointer;" data-nav="tasks">
            <div class="m-kpi-label">My Assigned Tasks</div>
            <div class="m-kpi-val">${myTasks.length}</div>
            <div class="m-kpi-sub warn">${openTasks.length} pending</div>
          </div>
          <div class="m-kpi-card" style="cursor:pointer;" data-nav="courses">
            <div class="m-kpi-label">Training</div>
            <div class="m-kpi-val">${state.courses.length}</div>
            <div class="m-kpi-sub">Assigned courses</div>
          </div>
        </div>

        <div class="m-card">
          <div class="m-section-head">
            <span class="m-section-title">My Tasks (${myTasks.length})</span>
            <button class="m-link-btn" data-nav="tasks" type="button">Open all →</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${myTasks.slice(0, 3).map((t) => `
              <div style="padding:9px 10px;border:1px solid #e9eef5;border-radius:12px;cursor:pointer;" data-action="view-task" data-id="${t.id}">
                <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:3px;">
                  <span class="chip ${priorityChipClass(t.priority)}">${t.priority}</span>
                  <span class="chip ${statusChipClass(t.status)}">${t.status}</span>
                </div>
                <div style="font-size:12.5px;font-weight:700;color:var(--navy-900);">${t.title}</div>
                <div style="font-size:10.5px;color:var(--text-muted);">Due ${t.deadline}</div>
              </div>
            `).join('') || `<div style="font-size:12px;color:var(--text-muted);text-align:center;padding:8px;">No tasks assigned to you yet.</div>`}
          </div>
        </div>

        <div class="m-btn-row">
          <button class="m-btn outline sm" style="flex:1;" data-nav="chat" type="button">💬 Chat Admin</button>
          <button class="m-btn outline sm" style="flex:1;" data-action="request-leave" type="button">+ Leave</button>
          <button class="m-btn outline sm" style="flex:1;" data-nav="salary" type="button">💳 Payslip</button>
        </div>
      </div>
    `;
  }

  /* ==================== Employees Screen ==================== */
  function renderEmployees() {
    const list = getFilteredEmployees();
    const isAdmin = state.role === 'admin';

    return `
      <div class="m-topbar-light">
        <h1 class="m-screen-h1">Employees</h1>
        ${isAdmin ? `<button class="m-btn primary sm" data-action="add-employee" type="button">+ Add</button>` : ''}
      </div>

      <div class="m-body">
        <input class="m-input" id="empSearch" type="search" placeholder="Search name, ID or designation..." value="${state.searchQuery}" />

        <div class="m-tabs">
          <button class="m-tab ${state.dept === 'all' ? 'active' : ''}" data-action="set-dept" data-dept="all" type="button">All (${state.employees.length})</button>
          <button class="m-tab ${state.dept === 'IT' ? 'active' : ''}" data-action="set-dept" data-dept="IT" type="button">MAGTAN IT</button>
          <button class="m-tab ${state.dept === 'Education' ? 'active' : ''}" data-action="set-dept" data-dept="Education" type="button">Education</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${list.map((e) => {
            const rec = state.todayAttendance[e.id];
            return `
            <div class="m-list-item" data-action="view-employee" data-id="${e.id}">
              <div class="m-avatar ${e.dept === 'Education' ? 'edu' : ''}">${e.initials}</div>
              <div class="m-item-main">
                <div class="m-item-title">${e.name}</div>
                <div class="m-item-sub">${e.id} • ${e.designation}</div>
                <div style="margin-top:4px;display:flex;gap:5px;flex-wrap:wrap;">
                  <span class="chip ${e.dept === 'Education' ? 'purple' : 'blue'}">${e.dept}</span>
                  <span class="chip ${statusChipClass(e.status === 'Active' ? rec.status : 'Inactive')}">
                    ${e.status === 'Active' ? rec.status : 'Inactive'}
                  </span>
                </div>
              </div>
              <span style="color:var(--text-muted);font-size:16px;">›</span>
            </div>`;
          }).join('') || `<div class="m-card" style="text-align:center;color:var(--text-muted);font-size:12.5px;">No matching employees found.</div>`}
        </div>
      </div>
    `;
  }

  /* ==================== Attendance Screen ==================== */
  function renderAttendance() {
    const isAdmin = state.role === 'admin';
    const pendingLeaves = state.leaves.filter((l) => l.status === 'Pending');
    const emp = activeEmployee();
    const rec = state.todayAttendance[emp.id];

    return `
      <div class="m-topbar-light">
        <h1 class="m-screen-h1">${isAdmin ? 'Attendance Monitor' : 'My Attendance'}</h1>
        ${!isAdmin ? `<button class="m-btn outline sm" data-action="request-leave" type="button">+ Leave</button>` : `<span class="chip blue">Live</span>`}
      </div>

      <div class="m-body">
        ${!isAdmin ? `
          <div class="checkin-hero" style="background:linear-gradient(135deg,#065f46,#0d9488);">
            <div class="checkin-clock" id="liveElapsed">${formatElapsed(emp.id)}</div>
            <div class="checkin-date">${emp.name} • 12 December 2026</div>
            <div class="gps-toggle-bar">
              <span>${state.gpsEnabled ? '📍 GPS Verified (Office HQ)' : '⚪ Manual Mode (No GPS)'}</span>
              <label class="switch" title="Optional GPS verification">
                <input type="checkbox" id="gpsToggle" ${state.gpsEnabled ? 'checked' : ''} />
                <span class="slider"></span>
              </label>
            </div>
            <button class="checkin-btn ${rec.checkedIn ? 'checked-in' : ''}" data-action="toggle-checkin" type="button">
              ${rec.checkedIn ? 'Check Out Now' : 'Check In Now'}
            </button>
          </div>
        ` : ''}

        <div class="m-tabs">
          ${isAdmin
            ? `<button class="m-tab ${state.attendTab === 'live' ? 'active' : ''}" data-action="attend-tab" data-tab="live" type="button">Today's Status</button>`
            : `<button class="m-tab ${state.attendTab === 'check' ? 'active' : ''}" data-action="attend-tab" data-tab="check" type="button">My History</button>`
          }
          <button class="m-tab ${state.attendTab === 'leaves' ? 'active' : ''}" data-action="attend-tab" data-tab="leaves" type="button">
            Leaves ${pendingLeaves.length && isAdmin ? `(${pendingLeaves.length})` : ''}
          </button>
          <button class="m-tab ${state.attendTab === 'corrections' ? 'active' : ''}" data-action="attend-tab" data-tab="corrections" type="button">Corrections</button>
        </div>

        ${isAdmin && state.attendTab === 'live' ? `
          <div style="display:flex;flex-direction:column;gap:9px;">
            ${state.employees.filter((e) => e.status === 'Active').map((e) => {
              const r = state.todayAttendance[e.id];
              return `
                <div class="m-card" style="padding:11px 12px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <div>
                      <div style="font-size:13px;font-weight:700;color:var(--navy-900);">${e.name} <span style="font-weight:500;color:var(--text-muted);font-size:11px;">(${e.id})</span></div>
                      <div style="font-size:10.5px;color:var(--text-muted);">MAGTAN ${e.dept} • ${r.gps}</div>
                    </div>
                    <span class="chip ${statusChipClass(r.status)}">${r.status}</span>
                  </div>
                  <div class="time-pills-row">
                    <div class="time-pill in"><span>IN TIME</span><strong>${r.checkInTime}</strong></div>
                    <div class="time-pill out"><span>OUT TIME</span><strong>${r.checkOutTime}</strong></div>
                  </div>
                  <div style="display:flex;justify-content:flex-end;margin-top:7px;">
                    <button class="m-btn outline sm" data-action="edit-attendance" data-id="${e.id}" type="button">✎ Edit In / Out Time</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}

        ${!isAdmin && state.attendTab === 'check' ? `
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div class="m-card" style="padding:11px 13px;border-left:3px solid #10b981;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <strong style="font-size:12.5px;color:var(--navy-900);">12 Dec 2026 (Today)</strong>
                <span class="chip ${statusChipClass(rec.status)}">${rec.status}</span>
              </div>
              <div style="font-size:11.5px;color:var(--text-secondary);display:flex;justify-content:space-between;">
                <span>In: <strong>${rec.checkInTime}</strong> • Out: <strong>${rec.checkOutTime}</strong></span>
                <span style="color:var(--text-muted);">${rec.gps}</span>
              </div>
            </div>
            ${D.attendanceHistory.slice(1).map((h) => `
              <div class="m-card" style="padding:11px 13px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <strong style="font-size:12.5px;color:var(--navy-900);">${h.date} (${h.day})</strong>
                  <span class="chip ${statusChipClass(h.status)}">${h.status}</span>
                </div>
                <div style="font-size:11.5px;color:var(--text-secondary);display:flex;justify-content:space-between;">
                  <span>In: <strong>${h.in}</strong> • Out: <strong>${h.out}</strong></span>
                  <span style="color:var(--text-muted);">${h.gps}</span>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${state.attendTab === 'leaves' ? `
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${state.leaves.map((l) => `
              <div class="m-card" style="padding:12px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="font-size:12.5px;color:var(--navy-900);">${l.employee}</strong>
                  <span class="chip ${statusChipClass(l.status)}">${l.status}</span>
                </div>
                <div style="font-size:11.5px;color:var(--text-secondary);margin:3px 0;">
                  ${l.type} • ${l.dates} (${l.days}d)
                </div>
                <div style="font-size:11px;color:var(--text-muted);margin-bottom:${isAdmin && l.status === 'Pending' ? '8px' : '0'};">${l.reason}</div>
                ${isAdmin && l.status === 'Pending' ? `
                  <div class="m-btn-row">
                    <button class="m-btn success sm" style="flex:1;" data-action="leave-decide" data-id="${l.id}" data-status="Approved" type="button">Approve</button>
                    <button class="m-btn danger sm" style="flex:1;" data-action="leave-decide" data-id="${l.id}" data-status="Rejected" type="button">Reject</button>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${state.attendTab === 'corrections' ? `
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${state.corrections.map((c) => `
              <div class="m-card" style="padding:12px;">
                <div style="display:flex;justify-content:space-between;">
                  <strong style="font-size:12.5px;color:var(--navy-900);">${c.employee}</strong>
                  <span class="chip ${statusChipClass(c.status)}">${c.status}</span>
                </div>
                <div style="font-size:11.5px;color:var(--text-secondary);margin:3px 0;">${c.date} • Requested Out: <strong>${c.requestedOut}</strong></div>
                <div style="font-size:11px;color:var(--text-muted);margin-bottom:${isAdmin && c.status === 'Pending' ? '8px' : '0'};">${c.note}</div>
                ${isAdmin && c.status === 'Pending' ? `
                  <button class="m-btn primary sm" data-action="approve-correction" data-id="${c.id}" type="button">Approve Correction</button>
                ` : ''}
              </div>
            `).join('')}
            ${!isAdmin ? `<button class="m-btn outline" data-action="request-correction" type="button">+ Submit Correction Request</button>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  /* ==================== Tasks Screen ==================== */
  function renderTasks() {
    const isAdmin = state.role === 'admin';
    const tasks = getFilteredTasks();
    const statuses = ['All', 'Not Started', 'In Progress', 'Submitted', 'Completed'];

    return `
      <div class="m-topbar-light">
        <h1 class="m-screen-h1">${isAdmin ? 'Assign &amp; Track Tasks' : 'My Tasks'}</h1>
        ${isAdmin ? `<button class="m-btn primary sm" data-action="new-task" type="button">+ Assign</button>` : `<span class="chip green">${tasks.length}</span>`}
      </div>

      <div class="m-body">
        <div class="m-tabs">
          ${statuses.map((s) => `
            <button class="m-tab ${state.taskFilter === s ? 'active' : ''}" data-action="task-filter" data-status="${s}" type="button">${s}</button>
          `).join('')}
        </div>

        <div style="display:flex;flex-direction:column;gap:9px;">
          ${tasks.map((t) => `
            <div class="m-card" style="cursor:pointer;padding:12px;" data-action="view-task" data-id="${t.id}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">
                <span class="chip ${priorityChipClass(t.priority)}">${t.priority}</span>
                <span class="chip ${statusChipClass(t.status)}">${t.status}</span>
              </div>
              <div style="font-size:13.5px;font-weight:700;color:var(--navy-900);margin-bottom:3px;">${t.title}</div>
              <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:6px;">
                ${t.dept} • Due <strong>${t.deadline}</strong> • Assigned to <strong>${t.assignees.join(', ')}</strong>
              </div>
              ${t.attachment ? `<span class="chip gray">📎 ${t.attachment}</span>` : ''}
            </div>
          `).join('') || `<div class="m-card" style="text-align:center;color:var(--text-muted);font-size:12.5px;">No tasks found in this filter.</div>`}
        </div>
      </div>
    `;
  }

  /* ==================== Salary, Courses, Reports, Notifications, Settings ==================== */
  function renderSalary() {
    if (state.role === 'admin') {
      return renderAdminSalarySheet();
    }

    const allowed = state.salaryAccess[state.role];

    if (!allowed) {
      return `
        <div class="m-topbar-light">
          <h1 class="m-screen-h1">Salary &amp; Payslips</h1>
          <span class="chip red">Restricted</span>
        </div>
        <div class="m-body">
          <div class="salary-locked">
            <div class="lock-circle">🔒</div>
            <h3 style="margin:0 0 6px;color:var(--navy-900);font-size:16px;">Access Restricted</h3>
            <p style="margin:0 0 16px;font-size:12.5px;line-height:1.5;color:var(--text-secondary);">
              Salary records are protected and restricted by Admin permission.
            </p>
            <button class="m-btn outline" data-nav="settings" type="button">Open Settings</button>
          </div>
        </div>
      `;
    }

    const emp = activeEmployee();
    const gross = emp.basic + emp.allowance + emp.incentive;
    const net = gross - emp.deduction;
    const pStatus = state.salaryStatus[emp.id] || 'Paid';

    return `
      <div class="m-topbar-light">
        <h1 class="m-screen-h1">My Payslip</h1>
        <span class="chip ${pStatus === 'Paid' ? 'green' : 'amber'}">${pStatus}</span>
      </div>
      <div class="m-body">
        <div class="payslip-hero">
          <div style="font-size:11px;opacity:0.8;text-transform:uppercase;letter-spacing:0.06em;">November 2026 • Net Payable</div>
          <div style="font-size:29px;font-weight:800;margin:4px 0 2px;">${formatINR(net)}</div>
          <div style="font-size:11.5px;opacity:0.85;">${pStatus === 'Paid' ? 'Paid on 30 Nov 2026' : 'Payment Processing'} • ${emp.name}</div>
          <button class="m-btn" style="margin-top:12px;background:rgba(255,255,255,0.18);color:#fff;" data-action="download-payslip" type="button">
            ↓ Preview Payslip PDF
          </button>
        </div>

        <div class="m-card">
          <div class="m-section-head">
            <span class="m-section-title">Monthly Breakdown</span>
            <span class="chip blue">${emp.id}</span>
          </div>
          <div class="payslip-row"><span>Basic Salary</span><strong>${formatINR(emp.basic)}</strong></div>
          <div class="payslip-row"><span>Allowances</span><strong>${formatINR(emp.allowance)}</strong></div>
          <div class="payslip-row"><span>Performance Incentives</span><strong style="color:var(--emerald-600);">+ ${formatINR(emp.incentive)}</strong></div>
          <div class="payslip-row"><span>Deductions (PF / Tax)</span><strong style="color:var(--rose-600);">− ${formatINR(emp.deduction)}</strong></div>
          <div class="payslip-row" style="font-size:13.5px;font-weight:800;color:var(--navy-900);padding-top:10px;">
            <span>Net Salary</span><span>${formatINR(net)}</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderAdminSalarySheet() {
    const activeEmps = state.employees.filter((e) => e.status === 'Active');
    const filtered = state.dept === 'all' ? activeEmps : activeEmps.filter((e) => e.dept === state.dept);
    const totalPayroll = filtered.reduce((sum, e) => sum + (e.basic + e.allowance + e.incentive - e.deduction), 0);
    const paidCount = filtered.filter((e) => state.salaryStatus[e.id] === 'Paid').length;

    return `
      <div class="m-topbar-light">
        <h1 class="m-screen-h1">Salary Sheet</h1>
        <button class="m-btn primary sm" data-action="export-salary-sheet" type="button">↓ Export</button>
      </div>
      <div class="m-body">
        <div class="payslip-hero">
          <div style="font-size:11px;opacity:0.8;text-transform:uppercase;letter-spacing:0.06em;">Monthly Payroll • ${filtered.length} Employees</div>
          <div style="font-size:27px;font-weight:800;margin:4px 0 2px;">${formatINR(totalPayroll)}</div>
          <div style="font-size:11.5px;opacity:0.88;">Paid: <strong>${paidCount}</strong> • Pending: <strong>${filtered.length - paidCount}</strong></div>
        </div>

        <div class="m-tabs">
          <button class="m-tab ${state.dept === 'all' ? 'active' : ''}" data-action="set-dept" data-dept="all" type="button">All (${activeEmps.length})</button>
          <button class="m-tab ${state.dept === 'IT' ? 'active' : ''}" data-action="set-dept" data-dept="IT" type="button">MAGTAN IT</button>
          <button class="m-tab ${state.dept === 'Education' ? 'active' : ''}" data-action="set-dept" data-dept="Education" type="button">Education</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:9px;">
          ${filtered.map((e) => {
            const net = e.basic + e.allowance + e.incentive - e.deduction;
            const st = state.salaryStatus[e.id] || 'Pending';
            return `
              <div class="salary-sheet-card">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <div style="font-size:13px;font-weight:700;color:var(--navy-900);">${e.name}</div>
                    <div style="font-size:10.5px;color:var(--text-muted);">${e.id} • ${e.designation}</div>
                  </div>
                  <span class="chip ${st === 'Paid' ? 'green' : 'amber'}">${st}</span>
                </div>
                <div class="salary-sheet-grid">
                  <div><span>Basic</span><strong>${formatINR(e.basic)}</strong></div>
                  <div><span>Allowance</span><strong>${formatINR(e.allowance)}</strong></div>
                  <div><span>Incentive</span><strong style="color:var(--emerald-600);">+${formatINR(e.incentive)}</strong></div>
                  <div><span>Deduction</span><strong style="color:var(--rose-600);">−${formatINR(e.deduction)}</strong></div>
                </div>
                <div class="salary-sheet-footer">
                  <div style="font-size:12.5px;font-weight:800;color:var(--navy-900);">Net: ${formatINR(net)}</div>
                  <div style="display:flex;gap:6px;">
                    <button class="m-btn outline sm" data-action="edit-salary" data-id="${e.id}" type="button">Edit</button>
                    <button class="m-btn ${st === 'Paid' ? 'outline' : 'success'} sm" data-action="toggle-pay-status" data-id="${e.id}" type="button">
                      ${st === 'Paid' ? 'Mark Pending' : 'Mark Paid'}
                    </button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /* ==================== Team Chat Screen ==================== */
  function renderChat() {
    if (state.role === 'employee') {
      const emp = activeEmployee();
      const msgs = state.chatMessages[emp.id] || [];
      return `
        <div class="chat-screen">
          <div class="m-topbar-light">
            <div>
              <h1 class="m-screen-h1" style="font-size:16px;">Chat with Admin</h1>
              <div style="font-size:10.5px;color:var(--emerald-600);font-weight:600;">● MAGTAN Admin • Online</div>
            </div>
            <span class="chip green">Direct</span>
          </div>
          <div class="chat-messages" id="chatMessagesBox">
            ${msgs.length ? msgs.map((m) => `
              <div class="chat-bubble-wrap ${m.from === 'employee' ? 'mine emp' : 'theirs'}">
                <div class="chat-bubble">${m.text}</div>
                <div class="chat-time">${m.from === 'employee' ? 'You' : 'Admin'} • ${m.time}</div>
              </div>
            `).join('') : `<div style="text-align:center;color:var(--text-muted);font-size:12px;margin-top:30px;">Send a message to MAGTAN Admin!</div>`}
          </div>
          <form class="chat-composer" id="chatForm" data-empid="${emp.id}">
            <input class="m-input" name="text" type="text" placeholder="Type message to Admin..." autocomplete="off" required />
            <button class="chat-send-btn emp" type="submit">Send</button>
          </form>
        </div>
      `;
    }

    // Admin view: conversation list OR active thread
    if (!state.activeChatEmpId) {
      const activeEmps = state.employees.filter((e) => e.status === 'Active');
      return `
        <div class="m-topbar-light">
          <h1 class="m-screen-h1">Team Chat</h1>
          <span class="chip blue">${activeEmps.length} Employees</span>
        </div>
        <div class="m-body">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${activeEmps.map((e) => {
              const msgs = state.chatMessages[e.id] || [];
              const last = msgs[msgs.length - 1];
              return `
                <div class="m-list-item" data-action="open-chat-thread" data-id="${e.id}">
                  <div class="m-avatar ${e.dept === 'Education' ? 'edu' : ''}">${e.initials}</div>
                  <div class="m-item-main">
                    <div class="m-item-title">${e.name} <span style="font-weight:500;color:var(--text-muted);font-size:10.5px;">(${e.id})</span></div>
                    <div class="m-item-sub">${last ? `${last.from === 'admin' ? 'You: ' : ''}${last.text}` : 'Tap to start chat'}</div>
                  </div>
                  <span style="font-size:10px;color:var(--text-muted);">${last ? last.time : ''}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    const emp = state.employees.find((e) => e.id === state.activeChatEmpId) || state.employees[1];
    const msgs = state.chatMessages[emp.id] || [];
    return `
      <div class="chat-screen">
        <div class="m-topbar-light" style="justify-content:flex-start;gap:10px;">
          <button class="m-icon-btn light" data-action="close-chat-thread" type="button" aria-label="Back">←</button>
          <div style="flex:1;min-width:0;">
            <div style="font-size:14px;font-weight:800;color:var(--navy-900);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${emp.name}</div>
            <div style="font-size:10.5px;color:var(--text-muted);">${emp.id} • MAGTAN ${emp.dept}</div>
          </div>
        </div>
        <div class="chat-messages" id="chatMessagesBox">
          ${msgs.length ? msgs.map((m) => `
            <div class="chat-bubble-wrap ${m.from === 'admin' ? 'mine' : 'theirs'}">
              <div class="chat-bubble">${m.text}</div>
              <div class="chat-time">${m.from === 'admin' ? 'You' : emp.name.split(' ')[0]} • ${m.time}</div>
            </div>
          `).join('') : `<div style="text-align:center;color:var(--text-muted);font-size:12px;margin-top:30px;">Start chatting with ${emp.name}</div>`}
        </div>
        <form class="chat-composer" id="chatForm" data-empid="${emp.id}">
          <input class="m-input" name="text" type="text" placeholder="Message ${emp.name.split(' ')[0]}..." autocomplete="off" required />
          <button class="chat-send-btn" type="submit">Send</button>
        </form>
      </div>
    `;
  }

  function renderCourses() {
    const filtered =
      state.courseTab === 'certs'
        ? state.courses.filter((c) => c.progress === 100)
        : state.courses;

    return `
      <div class="m-topbar-light">
        <h1 class="m-screen-h1">Courses &amp; Training</h1>
        <span class="chip blue">${state.courses.length} Assigned</span>
      </div>

      <div class="m-body">
        <div class="m-tabs">
          <button class="m-tab ${state.courseTab === 'active' ? 'active' : ''}" data-action="course-tab" data-tab="active" type="button">My Courses</button>
          <button class="m-tab ${state.courseTab === 'certs' ? 'active' : ''}" data-action="course-tab" data-tab="certs" type="button">Certificates (${state.courses.filter((c) => c.progress === 100).length})</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${filtered.map((c) => `
            <div class="m-card" style="cursor:pointer;" data-action="view-course" data-id="${c.id}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <span class="chip ${c.type === 'Internal' ? 'blue' : 'purple'}">${c.type}</span>
                <span style="font-size:11px;color:var(--text-muted);font-weight:600;">${c.duration}</span>
              </div>
              <div style="font-size:14px;font-weight:700;color:var(--navy-900);margin-bottom:2px;">${c.title}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-bottom:9px;">${c.format} • ${c.dept}</div>
              <div class="m-progress-track">
                <div class="m-progress-fill ${c.progress === 100 ? 'green' : ''}" style="width:${c.progress}%"></div>
              </div>
              ${c.certificate ? `<div style="margin-top:8px;"><span class="chip green">🏅 Certificate: ${c.certificate}</span></div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderReports() {
    return `
      <div class="m-topbar-light">
        <h1 class="m-screen-h1">Performance &amp; Reports</h1>
        <button class="m-btn primary sm" data-action="export-report" type="button">Export</button>
      </div>
      <div class="m-body">
        <div class="m-kpi-grid">
          <div class="m-kpi-card">
            <div class="m-kpi-label">Avg. Attendance</div>
            <div class="m-kpi-val">94.2%</div>
            <div class="m-kpi-sub">+2.1% vs last month</div>
          </div>
          <div class="m-kpi-card">
            <div class="m-kpi-label">Task On-Time</div>
            <div class="m-kpi-val">88%</div>
            <div class="m-kpi-sub warn">${state.tasks.filter((t) => t.status === 'Submitted').length} review pending</div>
          </div>
        </div>
        <div class="m-card">
          <div class="m-section-head"><span class="m-section-title">Department Comparison</span></div>
          <div class="bar-row">
            <div class="bar-meta"><span>MAGTAN IT — Task Completion</span><strong>91%</strong></div>
            <div class="m-progress-track"><div class="m-progress-fill" style="width:91%"></div></div>
          </div>
          <div class="bar-row" style="margin-bottom:0;">
            <div class="bar-meta"><span>MAGTAN Education — Task Completion</span><strong>84%</strong></div>
            <div class="m-progress-track"><div class="m-progress-fill amber" style="width:84%"></div></div>
          </div>
        </div>
      </div>
    `;
  }

  function renderNotifications() {
    const list = state.notifFilter === 'unread' ? state.notifications.filter((n) => n.unread) : state.notifications;
    return `
      <div class="m-topbar-light">
        <h1 class="m-screen-h1">Notifications</h1>
        <button class="m-link-btn" data-action="mark-all-read" type="button">Mark all read</button>
      </div>
      <div class="m-body">
        <div class="m-tabs">
          <button class="m-tab ${state.notifFilter === 'all' ? 'active' : ''}" data-action="notif-filter" data-filter="all" type="button">All (${state.notifications.length})</button>
          <button class="m-tab ${state.notifFilter === 'unread' ? 'active' : ''}" data-action="notif-filter" data-filter="unread" type="button">Unread (${unreadCount()})</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${list.map((n) => `
            <div class="m-list-item" style="${n.unread ? 'border-left:3px solid var(--accent-blue);' : ''}" data-action="open-notif" data-id="${n.id}">
              <div class="m-avatar" style="font-size:17px;">${n.icon}</div>
              <div class="m-item-main">
                <div class="m-item-title">${n.title}</div>
                <div class="m-item-sub" style="white-space:normal;">${n.body}</div>
                <div style="font-size:10px;color:var(--text-muted);margin-top:3px;">${n.cat} • ${n.time}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderSettings() {
    return `
      <div class="m-topbar-light">
        <h1 class="m-screen-h1">Security &amp; Roles</h1>
        <span class="chip ${state.role === 'admin' ? 'blue' : 'green'}">${currentUser().label}</span>
      </div>
      <div class="m-body">
        <div class="m-card">
          <div class="m-section-head"><span class="m-section-title">Salary Access Permissions</span></div>
          <div class="payslip-row" style="align-items:center;">
            <span>Admin Portal</span><span class="chip green">Always On</span>
          </div>
          <div class="payslip-row" style="align-items:center;">
            <span>Employee Own Payslips</span>
            <label class="switch">
              <input type="checkbox" data-action="toggle-salary" data-role="employee" ${state.salaryAccess.employee ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
        </div>

        <div class="m-card">
          <div class="m-section-head"><span class="m-section-title">Recent Audit Logs</span></div>
          ${state.auditLogs.slice(0, 5).map((a) => `
            <div style="padding:7px 0;border-bottom:1px solid #f1f5f9;font-size:11.5px;">
              <div style="font-weight:600;color:var(--navy-900);">${a.action}</div>
              <div style="color:var(--text-muted);font-size:10.5px;">${a.by} • ${a.time}</div>
            </div>
          `).join('')}
        </div>

        <button class="m-btn outline" data-action="logout" data-tab="${state.role}" type="button">Logout (${currentUser().label})</button>
      </div>
    `;
  }

  const screenRenderers = {
    login: renderLogin,
    dashboard: renderDashboard,
    employees: renderEmployees,
    attendance: renderAttendance,
    tasks: renderTasks,
    salary: renderSalary,
    courses: renderCourses,
    reports: renderReports,
    notifications: renderNotifications,
    settings: renderSettings,
    chat: renderChat
  };

  /* ==================== Shell Rendering ==================== */
  function renderSidebar() {
    els.screenNav.innerHTML = D.screens
      .map(
        (s) => `
      <button class="screen-nav-btn ${state.screen === s.id ? 'active' : ''}" data-nav="${s.id}" type="button">
        <span class="nav-icon-box">${s.icon}</span>
        <span class="nav-label-wrap"><span class="nav-title">${s.title}</span></span>
        <span class="nav-phase ${s.phase === 'P1' ? 'p1' : 'p2'}">${s.phase}</span>
      </button>
    `
      )
      .join('');
  }

  function renderBottomNav() {
    if (state.screen === 'login') {
      els.phoneBottomNav.classList.add('hidden');
      return;
    }
    els.phoneBottomNav.classList.remove('hidden');
    const items = state.role === 'admin'
      ? [
          { id: 'dashboard', icon: '🏠', label: 'Home' },
          { id: 'attendance', icon: '📍', label: 'In/Out' },
          { id: 'tasks', icon: '✅', label: 'Assign' },
          { id: 'salary', icon: '📊', label: 'Salary' },
          { id: 'chat', icon: '💬', label: 'Chat' }
        ]
      : [
          { id: 'dashboard', icon: '🏠', label: 'Home' },
          { id: 'attendance', icon: '📍', label: 'Attend' },
          { id: 'tasks', icon: '✅', label: 'Tasks' },
          { id: 'chat', icon: '💬', label: 'Chat' },
          { id: 'salary', icon: '💳', label: 'Payslip' }
        ];

    els.phoneBottomNav.innerHTML = items
      .map(
        (it) => `
      <button class="bnav-btn ${state.screen === it.id ? 'active' : ''}" data-nav="${it.id}" type="button">
        <span class="bnav-icon">${it.icon}</span>
        <span>${it.label}</span>
      </button>
    `
      )
      .join('');
  }

  function renderStageMeta() {
    const meta = D.screens.find((s) => s.id === state.screen);
    els.stageScreenTitle.textContent = meta.title;
    els.stageScreenDesc.textContent = meta.desc;
    els.stageBadges.innerHTML = `
      <span class="badge-pill ${meta.phase === 'P1' ? 'core' : 'next'}">${meta.phase === 'P1' ? 'Phase 1 • Core MVP' : 'Phase 2 • Expansion'}</span>
      <span class="badge-pill navy">${state.screen === 'login' ? 'Dual Portal Login' : currentUser().label}</span>
    `;

    els.specContent.innerHTML = `
      <div class="spec-group">
        <div class="spec-label">Key Capabilities</div>
        <ul class="spec-list">
          ${meta.features.map((f) => `<li>${f}</li>`).join('')}
        </ul>
      </div>
      <div class="spec-group">
        <div class="spec-label">Try the Flow</div>
        <div style="font-size:12px;color:var(--text-secondary);line-height:1.5;">
          1. Log in as <strong>Admin</strong> and click <strong>+ Assign Task</strong> for an employee.<br/>
          2. Log out and open <strong>Employee Login</strong> for that employee.<br/>
          3. Tap <strong>Check In</strong> and view their assigned task.<br/>
          4. Switch back to <strong>Admin → Attendance</strong> to see the live update.
        </div>
      </div>
    `;
  }

  function renderBoard() {
    els.screensGrid.innerHTML = D.screens
      .map((s) => {
        const previewHtml = screenRenderers[s.id]();
        return `
        <article class="board-card" data-jump="${s.id}">
          <div class="mini-phone-stage">
            <div class="mini-phone">
              <div class="mini-phone-inner">${previewHtml}</div>
            </div>
          </div>
          <div class="board-card-body">
            <div class="board-card-top">
              <span class="board-card-title">${s.icon} ${s.title}</span>
              <span class="nav-phase ${s.phase === 'P1' ? 'p1' : 'p2'}">${s.phase}</span>
            </div>
            <div class="board-card-desc">${s.desc}</div>
          </div>
        </article>`;
      })
      .join('');
  }

  function renderAll() {
    renderSidebar();
    const isEmpHero =
      (state.screen === 'login' && state.loginTab === 'employee') ||
      (state.screen === 'dashboard' && state.role === 'employee');
    els.statusBar.classList.toggle('dark', !isEmpHero && (state.screen === 'dashboard' || state.screen === 'login'));
    els.statusBar.classList.toggle('emp-dark', isEmpHero);
    els.phoneScreen.innerHTML = screenRenderers[state.screen]();
    renderBottomNav();
    renderStageMeta();
    syncToolbarSelect();
    if (state.view === 'board') renderBoard();

    els.deptFilter.querySelectorAll('.dept-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.dept === state.dept);
    });
  }

  /* ==================== Design System Modal ==================== */
  function openDesignSystem() {
    const swatches = [
      { name: 'Admin Navy', hex: '#0F3057' },
      { name: 'Employee Emerald', hex: '#065F46' },
      { name: 'Teal Accent', hex: '#0D9488' },
      { name: 'Action Blue', hex: '#2563EB' },
      { name: 'Success Green', hex: '#10B981' },
      { name: 'Pending Amber', hex: '#D97706' },
      { name: 'Alert Rose', hex: '#DC2626' },
      { name: 'Phone Canvas', hex: '#F5F7FA' }
    ];

    els.dsModalBody.innerHTML = `
      <div>
        <h3 style="margin:0 0 10px;font-size:14px;color:var(--navy-900);">Color Tokens (Separate Portal Identity)</h3>
        <div class="swatch-grid">
          ${swatches
            .map(
              (sw) => `
            <div class="swatch-card">
              <div class="swatch-color" style="background:${sw.hex};"></div>
              <div class="swatch-info">
                <div class="swatch-name">${sw.name}</div>
                <div class="swatch-hex">${sw.hex}</div>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>
      <div>
        <h3 style="margin:0 0 8px;font-size:14px;color:var(--navy-900);">Portal Separation Matrix</h3>
        <table class="ds-table">
          <thead>
            <tr><th>Portal</th><th>Login</th><th>Tasks</th><th>Attendance</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Admin Portal</strong></td>
              <td>Admin email + password</td>
              <td>Assign tasks to any employee &amp; review submissions</td>
              <td>Live monitor of all employees' check-in/out &amp; leave approvals</td>
            </tr>
            <tr>
              <td><strong>Employee Portal</strong></td>
              <td>Employee ID + password</td>
              <td>View only assigned tasks, start &amp; submit notes</td>
              <td>Check-in / Check-out with GPS toggle, leave &amp; correction requests</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
    els.dsModalBackdrop.classList.add('open');
  }

  /* ==================== Event Delegation ==================== */
  document.addEventListener('click', (e) => {
    const seg = e.target.closest('.seg-btn');
    if (seg) {
      state.view = seg.dataset.view;
      document.querySelectorAll('.seg-btn').forEach((b) => {
        b.classList.toggle('active', b === seg);
        b.setAttribute('aria-selected', b === seg ? 'true' : 'false');
      });
      els.prototypeView.classList.toggle('active', state.view === 'prototype');
      els.boardView.classList.toggle('active', state.view === 'board');
      if (state.view === 'board') renderBoard();
      return;
    }

    const card = e.target.closest('.board-card');
    if (card) {
      state.view = 'prototype';
      document.querySelectorAll('.seg-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.view === 'prototype');
      });
      els.prototypeView.classList.add('active');
      els.boardView.classList.remove('active');
      go(card.dataset.jump);
      return;
    }

    const deptBtn = e.target.closest('.dept-pill');
    if (deptBtn) {
      state.dept = deptBtn.dataset.dept;
      renderAll();
      return;
    }

    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      go(navBtn.dataset.nav);
      return;
    }

    const act = e.target.closest('[data-action]');
    if (!act) return;
    const action = act.dataset.action;

    if (action === 'switch-login-tab') {
      state.loginTab = act.dataset.tab;
      renderAll();
    } else if (action === 'logout') {
      state.loginTab = act.dataset.tab || 'admin';
      showToast(`Signed out • Open ${state.loginTab === 'admin' ? 'Admin' : 'Employee'} Login`);
      go('login');
    } else if (action === 'open-leaves-admin') {
      state.screen = 'attendance';
      state.attendTab = 'leaves';
      renderAll();
    } else if (action === 'set-dept') {
      state.dept = act.dataset.dept;
      renderAll();
    } else if (action === 'attend-tab') {
      state.attendTab = act.dataset.tab;
      renderAll();
    } else if (action === 'course-tab') {
      state.courseTab = act.dataset.tab;
      renderAll();
    } else if (action === 'task-filter') {
      state.taskFilter = act.dataset.status;
      renderAll();
    } else if (action === 'notif-filter') {
      state.notifFilter = act.dataset.filter;
      renderAll();
    } else if (action === 'toggle-checkin') {
      const emp = activeEmployee();
      const rec = state.todayAttendance[emp.id];
      const tStr = nowClockLabel();
      if (!rec.checkedIn) {
        rec.checkedIn = true;
        rec.checkInTime = tStr;
        rec.checkOutTime = '--:--';
        rec.startedAt = Date.now();
        rec.status = 'Present';
        rec.gps = state.gpsEnabled ? 'Office HQ (Verified)' : 'Manual Check-In';
        state.auditLogs.unshift({
          action: `${emp.name} checked IN (${tStr})`,
          by: emp.name,
          time: 'Just now'
        });
        showToast(`Checked IN at ${tStr} ✓`);
      } else {
        rec.checkedIn = false;
        rec.checkOutTime = tStr;
        rec.startedAt = null;
        rec.status = 'Checked Out';
        state.auditLogs.unshift({
          action: `${emp.name} checked OUT (${tStr})`,
          by: emp.name,
          time: 'Just now'
        });
        showToast(`Checked OUT at ${tStr}`);
      }
      renderAll();
    } else if (action === 'leave-decide') {
      const lv = state.leaves.find((x) => x.id === act.dataset.id);
      if (lv) {
        lv.status = act.dataset.status;
        showToast(`Leave ${lv.status}`);
        renderAll();
      }
    } else if (action === 'approve-correction') {
      const cr = state.corrections.find((x) => x.id === act.dataset.id);
      if (cr) {
        cr.status = 'Approved';
        showToast('Correction approved');
        renderAll();
      }
    } else if (action === 'mark-all-read') {
      state.notifications.forEach((n) => (n.unread = false));
      renderAll();
    } else if (action === 'open-notif') {
      const n = state.notifications.find((x) => x.id === act.dataset.id);
      if (n) {
        n.unread = false;
        go(n.target);
      }
    } else if (action === 'view-employee') {
      const emp = state.employees.find((x) => x.id === act.dataset.id);
      if (!emp) return;
      const r = state.todayAttendance[emp.id];
      openSheet(
        'Employee Profile',
        `
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
          <div class="m-avatar ${emp.dept === 'Education' ? 'edu' : ''}" style="width:52px;height:52px;font-size:18px;">${emp.initials}</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:var(--navy-900);">${emp.name}</div>
            <div style="font-size:12px;color:var(--text-muted);">${emp.designation}</div>
            <span class="chip ${statusChipClass(r.status)}" style="margin-top:4px;">${r.status}</span>
          </div>
        </div>
        <div class="payslip-row"><span>Employee ID</span><strong>${emp.id}</strong></div>
        <div class="payslip-row"><span>Department</span><strong>MAGTAN ${emp.dept}</strong></div>
        <div class="payslip-row"><span>Today In / Out</span><strong>${r.checkInTime} / ${r.checkOutTime}</strong></div>
        <div class="payslip-row"><span>Phone</span><strong>${emp.phone}</strong></div>
        <div class="payslip-row"><span>Email</span><strong>${emp.email}</strong></div>
        ${state.role === 'admin' ? `
          <div class="m-btn-row" style="margin-top:12px;">
            <button class="m-btn primary" data-action="assign-to-emp" data-name="${emp.name}" data-dept="${emp.dept}" type="button">+ Assign Task to ${emp.name.split(' ')[0]}</button>
          </div>
        ` : ''}
      `
      );
    } else if (action === 'assign-to-emp') {
      openTaskAssignSheet(act.dataset.name, act.dataset.dept);
    } else if (action === 'new-task') {
      openTaskAssignSheet();
    } else if (action === 'add-employee') {
      openSheet(
        'Add New Employee',
        `
        <form id="addEmpForm">
          <div class="m-field"><label>Full Name</label><input class="m-input" name="name" required placeholder="e.g. Meera Krishnan" /></div>
          <div class="m-field"><label>Department</label>
            <select class="m-select" name="dept">
              <option value="IT">MAGTAN IT</option>
              <option value="Education">MAGTAN Education</option>
            </select>
          </div>
          <div class="m-field"><label>Designation</label><input class="m-input" name="designation" required placeholder="e.g. UI/UX Designer" /></div>
          <div class="m-field"><label>Email</label><input class="m-input" name="email" type="email" required placeholder="name@magtan.in" /></div>
          <button class="m-btn primary" type="submit">Create Employee Profile</button>
        </form>
      `
      );
    } else if (action === 'request-leave') {
      openSheet(
        'Request Leave',
        `
        <form id="leaveForm">
          <div class="m-field"><label>Leave Type</label>
            <select class="m-select" name="type"><option>Casual Leave</option><option>Sick Leave</option><option>Earned Leave</option></select>
          </div>
          <div class="m-field"><label>Dates</label><input class="m-input" name="dates" required value="18 Dec – 19 Dec" /></div>
          <div class="m-field"><label>Reason</label><textarea class="m-textarea" name="reason" rows="2" required placeholder="Brief reason..."></textarea></div>
          <button class="m-btn emerald" type="submit">Submit Leave Request</button>
        </form>
      `
      );
    } else if (action === 'request-correction') {
      openSheet(
        'Attendance Correction',
        `
        <form id="corrForm">
          <div class="m-field"><label>Date</label><input class="m-input" name="date" required value="11 Dec 2026" /></div>
          <div class="m-field"><label>Requested Check-Out Time</label><input class="m-input" name="time" required value="06:30 PM" /></div>
          <div class="m-field"><label>Note</label><textarea class="m-textarea" name="note" rows="2" required placeholder="Explain missed punch..."></textarea></div>
          <button class="m-btn emerald" type="submit">Send Request</button>
        </form>
      `
      );
    } else if (action === 'view-task') {
      const t = state.tasks.find((x) => x.id === act.dataset.id);
      if (!t) return;
      const isAdmin = state.role === 'admin';
      openSheet(
        t.id + ' • Task Detail',
        `
        <div style="display:flex;gap:6px;margin-bottom:8px;">
          <span class="chip ${priorityChipClass(t.priority)}">${t.priority}</span>
          <span class="chip ${statusChipClass(t.status)}">${t.status}</span>
          <span class="chip gray">${t.dept}</span>
        </div>
        <h4 style="margin:0 0 6px;font-size:15px;color:var(--navy-900);">${t.title}</h4>
        <p style="margin:0 0 12px;font-size:12px;color:var(--text-secondary);line-height:1.5;">${t.desc}</p>
        <div class="payslip-row"><span>Assigned To</span><strong>${t.assignees.join(', ')}</strong></div>
        <div class="payslip-row"><span>Deadline</span><strong>${t.deadline}</strong></div>
        ${t.note ? `<div style="background:var(--navy-50);padding:10px;border-radius:10px;margin:10px 0;font-size:11.5px;"><strong>Work Note:</strong> ${t.note}</div>` : ''}
        ${t.feedback ? `<div style="background:var(--emerald-50);padding:10px;border-radius:10px;margin:10px 0;font-size:11.5px;color:#14532d;"><strong>Admin Feedback:</strong> ${t.feedback}</div>` : ''}
        <div class="m-btn-row" style="margin-top:12px;flex-wrap:wrap;">
          ${t.status === 'Not Started' ? `<button class="m-btn primary" data-action="task-status" data-id="${t.id}" data-status="In Progress" type="button">Start Task</button>` : ''}
          ${t.status === 'In Progress' ? `
            <form id="submitTaskNoteForm" data-id="${t.id}" style="width:100%;">
              <div class="m-field"><label>Submission Note</label><textarea class="m-textarea" name="note" rows="2" placeholder="What did you complete?"></textarea></div>
              <button class="m-btn emerald" type="submit">Submit for Admin Review</button>
            </form>
          ` : ''}
          ${t.status === 'Submitted' && isAdmin ? `
            <button class="m-btn success" style="flex:1;" data-action="task-status" data-id="${t.id}" data-status="Completed" type="button">Approve &amp; Complete</button>
            <button class="m-btn outline" style="flex:1;" data-action="task-status" data-id="${t.id}" data-status="In Progress" type="button">Request Changes</button>
          ` : ''}
        </div>
      `
      );
    } else if (action === 'task-status') {
      const t = state.tasks.find((x) => x.id === act.dataset.id);
      if (t) {
        t.status = act.dataset.status;
        if (t.status === 'Completed') t.feedback = `Approved by ${currentUser().userName}.`;
        closeSheet();
        showToast(`Task updated → ${t.status}`);
        renderAll();
      }
    } else if (action === 'view-course') {
      const c = state.courses.find((x) => x.id === act.dataset.id);
      if (!c) return;
      openSheet(
        'Course Modules',
        `
        <h4 style="margin:0 0 8px;font-size:15px;color:var(--navy-900);">${c.title}</h4>
        <div class="m-progress-track" style="margin-bottom:12px;">
          <div class="m-progress-fill ${c.progress === 100 ? 'green' : ''}" style="width:${c.progress}%"></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${c.lessons.map((l, idx) => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 10px;border:1px solid var(--border-subtle);border-radius:10px;font-size:12px;">
              <span>${l.done ? '✅' : '○'} ${l.title}</span>
              ${!l.done ? `<button class="m-btn primary sm" data-action="complete-lesson" data-cid="${c.id}" data-idx="${idx}" type="button">Done</button>` : ''}
            </div>
          `).join('')}
        </div>
      `
      );
    } else if (action === 'complete-lesson') {
      const c = state.courses.find((x) => x.id === act.dataset.cid);
      if (c) {
        c.lessons[Number(act.dataset.idx)].done = true;
        c.progress = Math.round((c.lessons.filter((l) => l.done).length / c.lessons.length) * 100);
        if (c.progress === 100 && !c.certificate) {
          c.certificate = 'CERT-MGT-2026-' + Math.floor(100 + Math.random() * 899);
        }
        closeSheet();
        showToast('Lesson completed');
        renderAll();
      }
    } else if (action === 'download-payslip') {
      showToast('Payslip PDF preview ready');
    } else if (action === 'export-salary-sheet') {
      showToast('Full Monthly Salary Sheet exported (CSV / Excel)');
    } else if (action === 'export-report') {
      showToast('Report exported (CSV / PDF)');
    } else if (action === 'open-chat-thread') {
      state.activeChatEmpId = act.dataset.id;
      renderAll();
      const box = document.getElementById('chatMessagesBox');
      if (box) box.scrollTop = box.scrollHeight;
    } else if (action === 'close-chat-thread') {
      state.activeChatEmpId = null;
      renderAll();
    } else if (action === 'toggle-pay-status') {
      const id = act.dataset.id;
      state.salaryStatus[id] = state.salaryStatus[id] === 'Paid' ? 'Pending' : 'Paid';
      showToast(`Salary marked as ${state.salaryStatus[id]}`);
      renderAll();
    } else if (action === 'edit-salary') {
      const emp = state.employees.find((x) => x.id === act.dataset.id);
      if (!emp) return;
      openSheet(
        `Edit Salary • ${emp.name}`,
        `
        <form id="editSalaryForm" data-id="${emp.id}">
          <div class="m-field"><label>Basic Salary (₹)</label><input class="m-input" name="basic" type="number" value="${emp.basic}" required /></div>
          <div class="m-field"><label>Allowances (₹)</label><input class="m-input" name="allowance" type="number" value="${emp.allowance}" required /></div>
          <div class="m-field"><label>Incentives (₹)</label><input class="m-input" name="incentive" type="number" value="${emp.incentive}" required /></div>
          <div class="m-field"><label>Deductions (₹)</label><input class="m-input" name="deduction" type="number" value="${emp.deduction}" required /></div>
          <button class="m-btn primary" type="submit">Save Salary Update</button>
        </form>
      `
      );
    } else if (action === 'edit-attendance') {
      const emp = state.employees.find((x) => x.id === act.dataset.id);
      if (!emp) return;
      const r = state.todayAttendance[emp.id];
      openSheet(
        `Edit In / Out • ${emp.name}`,
        `
        <form id="editAttForm" data-id="${emp.id}">
          <div class="m-field"><label>Status</label>
            <select class="m-select" name="status">
              <option ${r.status === 'Present' ? 'selected' : ''}>Present</option>
              <option ${r.status === 'Checked Out' ? 'selected' : ''}>Checked Out</option>
              <option ${r.status === 'Late' ? 'selected' : ''}>Late</option>
              <option ${r.status === 'On Leave' ? 'selected' : ''}>On Leave</option>
              <option ${r.status === 'Absent' ? 'selected' : ''}>Absent</option>
            </select>
          </div>
          <div class="m-field"><label>In Time</label><input class="m-input" name="inTime" value="${r.checkInTime}" placeholder="e.g. 09:10 AM" /></div>
          <div class="m-field"><label>Out Time</label><input class="m-input" name="outTime" value="${r.checkOutTime}" placeholder="e.g. 06:15 PM" /></div>
          <button class="m-btn primary" type="submit">Update Attendance Time</button>
        </form>
      `
      );
    }
  });

  function openTaskAssignSheet(defaultName = '', defaultDept = 'IT') {
    const activeEmps = state.employees.filter((e) => e.status === 'Active');
    openSheet(
      'Assign Task to Employee',
      `
      <form id="taskForm">
        <div class="m-field">
          <label>Select Employee</label>
          <select class="m-select" name="assignee">
            ${activeEmps
              .map(
                (e) =>
                  `<option value="${e.name}" data-dept="${e.dept}" ${e.name === defaultName ? 'selected' : ''}>${e.id} — ${e.name} (${e.dept})</option>`
              )
              .join('')}
          </select>
        </div>
        <div class="m-field"><label>Task Title</label><input class="m-input" name="title" required placeholder="e.g. Complete Attendance GPS QA" /></div>
        <div class="m-field"><label>Description</label><textarea class="m-textarea" name="desc" rows="2" placeholder="Instructions for employee..."></textarea></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div class="m-field"><label>Priority</label>
            <select class="m-select" name="priority"><option>High</option><option selected>Medium</option><option>Low</option></select>
          </div>
          <div class="m-field"><label>Deadline</label><input class="m-input" name="deadline" value="20 Dec" /></div>
        </div>
        <input type="hidden" name="dept" value="${defaultDept}" />
        <button class="m-btn primary" type="submit">Assign Task Now</button>
      </form>
    `
    );
  }

  document.addEventListener('change', (e) => {
    if (e.target === els.roleSelect) {
      const val = e.target.value;
      if (val === 'login') {
        go('login');
      } else {
        state.role = val;
        state.attendTab = val === 'admin' ? 'live' : 'check';
        showToast(`Switched to ${val === 'admin' ? 'Admin' : 'Employee'} Portal`);
        go('dashboard');
      }
    } else if (e.target.id === 'gpsToggle') {
      state.gpsEnabled = e.target.checked;
      showToast(state.gpsEnabled ? 'GPS verification ON' : 'Manual mode ON');
      renderAll();
    } else if (e.target.dataset.action === 'toggle-salary') {
      const r = e.target.dataset.role;
      state.salaryAccess[r] = e.target.checked;
      showToast(`Salary access updated for ${r}`);
      renderAll();
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'empSearch') {
      state.searchQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderAll();
      const input = document.getElementById('empSearch');
      if (input) {
        input.focus();
        input.setSelectionRange(pos, pos);
      }
    }
  });

  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);

    if (e.target.id === 'adminLoginForm') {
      state.role = 'admin';
      state.attendTab = 'live';
      showToast('Welcome to Admin Portal');
      go('dashboard');
    } else if (e.target.id === 'employeeLoginForm') {
      state.role = 'employee';
      state.activeEmployeeId = fd.get('empId');
      state.attendTab = 'check';
      showToast(`Welcome, ${activeEmployee().name}`);
      go('dashboard');
    } else if (e.target.id === 'addEmpForm') {
      const name = fd.get('name').trim();
      const dept = fd.get('dept');
      const id = (dept === 'IT' ? 'MIT-' : 'MED-') + Math.floor(300 + Math.random() * 99);
      const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
      state.employees.unshift({
        id,
        name,
        initials,
        dept,
        designation: fd.get('designation'),
        manager: dept === 'IT' ? 'Priya Narayanan' : 'Dr. Kavitha Iyer',
        joined: '12 Dec 2026',
        phone: '+91 98400 00123',
        email: fd.get('email'),
        status: 'Active',
        attendance: 'Absent',
        basic: 45000,
        allowance: 10000,
        incentive: 2000,
        deduction: 3200
      });
      state.todayAttendance[id] = {
        checkedIn: false,
        checkInTime: '--:--',
        checkOutTime: '--:--',
        startedAt: null,
        status: 'Absent',
        gps: 'Not checked in'
      };
      state.salaryStatus[id] = 'Pending';
      state.chatMessages[id] = [];
      closeSheet();
      showToast(`Added ${name} (${id})`);
      renderAll();
    } else if (e.target.id === 'leaveForm') {
      const emp = activeEmployee();
      state.leaves.unshift({
        id: 'LV-' + Math.floor(400 + Math.random() * 99),
        employee: emp.name,
        dept: emp.dept,
        type: fd.get('type'),
        dates: fd.get('dates'),
        days: 2,
        reason: fd.get('reason'),
        status: 'Pending'
      });
      closeSheet();
      state.attendTab = 'leaves';
      showToast('Leave request sent to Admin');
      renderAll();
    } else if (e.target.id === 'corrForm') {
      const emp = activeEmployee();
      state.corrections.unshift({
        id: 'CR-' + Math.floor(50 + Math.random() * 49),
        employee: emp.name,
        dept: emp.dept,
        date: fd.get('date'),
        requestedOut: fd.get('time'),
        note: fd.get('note'),
        status: 'Pending'
      });
      closeSheet();
      state.attendTab = 'corrections';
      showToast('Correction sent to Admin');
      renderAll();
    } else if (e.target.id === 'taskForm') {
      const assigneeName = fd.get('assignee');
      const emp = state.employees.find((x) => x.name === assigneeName);
      state.tasks.unshift({
        id: 'TSK-' + Math.floor(200 + Math.random() * 99),
        title: fd.get('title'),
        dept: emp ? emp.dept : 'IT',
        assignees: [assigneeName],
        priority: fd.get('priority'),
        status: 'Not Started',
        start: '12 Dec',
        deadline: fd.get('deadline'),
        desc: fd.get('desc') || 'Assigned by Admin via MAGTAN Employee Hub.',
        note: '',
        attachment: '',
        feedback: ''
      });
      state.notifications.unshift({
        id: 'N-' + Date.now(),
        cat: 'Task',
        icon: '✅',
        title: `Task assigned to ${assigneeName}`,
        body: fd.get('title'),
        time: 'Just now',
        unread: true,
        target: 'tasks'
      });
      closeSheet();
      state.taskFilter = 'All';
      showToast(`Assigned to ${assigneeName}`);
      renderAll();
    } else if (e.target.id === 'submitTaskNoteForm') {
      const t = state.tasks.find((x) => x.id === e.target.dataset.id);
      if (t) {
        t.note = fd.get('note') || 'Completed and submitted for review.';
        t.status = 'Submitted';
        closeSheet();
        showToast('Task submitted for Admin review');
        renderAll();
      }
    } else if (e.target.id === 'editSalaryForm') {
      const emp = state.employees.find((x) => x.id === e.target.dataset.id);
      if (emp) {
        emp.basic = Number(fd.get('basic')) || 0;
        emp.allowance = Number(fd.get('allowance')) || 0;
        emp.incentive = Number(fd.get('incentive')) || 0;
        emp.deduction = Number(fd.get('deduction')) || 0;
        closeSheet();
        showToast(`Salary updated for ${emp.name}`);
        renderAll();
      }
    } else if (e.target.id === 'editAttForm') {
      const id = e.target.dataset.id;
      const r = state.todayAttendance[id];
      if (r) {
        r.status = fd.get('status');
        r.checkInTime = fd.get('inTime').trim() || '--:--';
        r.checkOutTime = fd.get('outTime').trim() || '--:--';
        r.checkedIn = r.status === 'Present' || r.status === 'Late';
        r.gps = 'Updated by Admin';
        if (r.checkedIn && !r.startedAt) r.startedAt = Date.now();
        closeSheet();
        showToast('Employee In/Out time updated');
        renderAll();
      }
    } else if (e.target.id === 'chatForm') {
      const empId = e.target.dataset.empid;
      const text = (fd.get('text') || '').trim();
      if (!text) return;
      if (!state.chatMessages[empId]) state.chatMessages[empId] = [];
      state.chatMessages[empId].push({
        from: state.role === 'admin' ? 'admin' : 'employee',
        text,
        time: nowClockLabel()
      });
      renderAll();
      const box = document.getElementById('chatMessagesBox');
      if (box) box.scrollTop = box.scrollHeight;
    }
  });

  els.sheetClose.addEventListener('click', closeSheet);
  els.sheetBackdrop.addEventListener('click', closeSheet);
  els.dsModalBtn.addEventListener('click', openDesignSystem);
  els.dsModalClose.addEventListener('click', () => els.dsModalBackdrop.classList.remove('open'));
  els.dsModalBackdrop.addEventListener('click', (e) => {
    if (e.target === els.dsModalBackdrop) els.dsModalBackdrop.classList.remove('open');
  });

  setInterval(() => {
    const clock = document.getElementById('liveElapsed');
    if (clock && state.role === 'employee') {
      clock.textContent = formatElapsed(state.activeEmployeeId);
    }
  }, 1000);

  renderAll();
})();
