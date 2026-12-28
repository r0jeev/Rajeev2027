/* Rajeev Life Tracker - Modern Offline-First Application Logic (Professional Indian English) */
(function () {
  'use strict';

  const D = window.APP_DATA;
  const STORAGE_KEY = 'rajeev_life_tracker_v1';

  // ==================== DATE HELPERS (Local Timezone Safe / IST) ====================
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toDateStr(dateObj) {
    return `${dateObj.getFullYear()}-${pad2(dateObj.getMonth() + 1)}-${pad2(dateObj.getDate())}`;
  }

  function parseDateStr(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(dateStr, delta) {
    const dt = parseDateStr(dateStr);
    dt.setDate(dt.getDate() + delta);
    return toDateStr(dt);
  }

  function diffDays(aStr, bStr) {
    const a = parseDateStr(aStr);
    const b = parseDateStr(bStr);
    return Math.round((b - a) / 86400000);
  }

  function todayStr() {
    return toDateStr(new Date());
  }

  function currentMonthStr() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
  }

  function addMonths(ym, delta) {
    const [y, m] = ym.split('-').map(Number);
    const dt = new Date(y, m - 1 + delta, 1);
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}`;
  }

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function formatDateShort(dateStr) {
    const dt = parseDateStr(dateStr);
    return `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]} ${dt.getFullYear()}`;
  }

  function formatDateDay(dateStr) {
    const dt = parseDateStr(dateStr);
    return `${DAY_SHORT[dt.getDay()]}, ${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]} ${dt.getFullYear()}`;
  }

  function formatDateNoYear(dateStr) {
    const dt = parseDateStr(dateStr);
    return `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`;
  }

  function formatMonthLabel(ym) {
    const [y, m] = ym.split('-').map(Number);
    return `${MONTH_NAMES[m - 1]} ${y}`;
  }

  function formatRelativeDayLabel(dateStr) {
    const t = todayStr();
    if (dateStr === t) return 'Today';
    if (dateStr === addDays(t, -1)) return 'Yesterday';
    if (dateStr === addDays(t, 1)) return 'Tomorrow';
    const dt = parseDateStr(dateStr);
    return `${DAY_SHORT[dt.getDay()]}, ${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`;
  }

  function formatTime12(timeStr) {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hh = h % 12 || 12;
    return `${hh}:${pad2(m)} ${suffix}`;
  }

  function formatINR(num) {
    const abs = Math.abs(Math.round(Number(num) || 0));
    const formatted = abs.toLocaleString('en-IN');
    return (num < 0 ? '−' : '') + '₹' + formatted;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function uid() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function getWeekForDate(dateStr) {
    for (const w of D.WEEKS) {
      if (dateStr >= w.start && dateStr <= w.end) return w;
    }
    if (dateStr < D.PLAN_START) return D.WEEKS[0];
    return D.WEEKS[D.WEEKS.length - 1];
  }

  function getDatesInWeek(weekObj) {
    const dates = [];
    let cur = weekObj.start;
    while (cur <= weekObj.end) {
      dates.push(cur);
      cur = addDays(cur, 1);
    }
    return dates;
  }

  function getDatesInMonth(ym) {
    const dates = [];
    const [y, m] = ym.split('-').map(Number);
    const total = new Date(y, m, 0).getDate();
    for (let d = 1; d <= total; d++) {
      dates.push(`${y}-${pad2(m)}-${pad2(d)}`);
    }
    return dates;
  }

  // Smooth count-up micro-animation for numeric KPIs
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const numberAnimState = {};

  function animateValue(elId, target, formatter) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (reduceMotion) {
      el.textContent = formatter(target);
      return;
    }
    const startVal = typeof numberAnimState[elId] === 'number' ? numberAnimState[elId] : target;
    numberAnimState[elId] = target;
    if (startVal === target) {
      el.textContent = formatter(target);
      return;
    }
    const duration = 380;
    const startTime = performance.now();
    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (target - startVal) * eased;
      el.textContent = formatter(current);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = formatter(target);
    }
    requestAnimationFrame(step);
  }

  // ==================== STATE & STORAGE ====================
  function createDefaultState() {
    return {
      version: 1,
      activeTab: 'planner',
      tasks: [],
      transactions: [],
      monthlyBudget: D.DEFAULT_BUDGET,
      growthLogs: {}
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return {
        ...createDefaultState(),
        ...parsed,
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        growthLogs: parsed.growthLogs && typeof parsed.growthLogs === 'object' ? parsed.growthLogs : {},
        monthlyBudget: Number(parsed.monthlyBudget) > 0 ? Number(parsed.monthlyBudget) : D.DEFAULT_BUDGET
      };
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('Storage limit reached. Please export a backup.');
    }
  }

  let state = loadState();

  const ui = {
    plannerDate: todayStr(),
    plannerFilter: 'all',
    quickCategory: 'office',
    expMonth: currentMonthStr(),
    chartMode: 'pie',
    txnFilter: 'all',
    growthSelectedDate: todayStr() >= D.PLAN_START && todayStr() <= D.PLAN_END
      ? todayStr()
      : (todayStr() < D.PLAN_START ? D.PLAN_START : D.PLAN_END),
    growthWeekNum: 1,
    editTaskPriority: 'medium',
    editTaskCategory: 'office',
    txnType: 'expense',
    txnCategory: 'khana'
  };
  ui.growthWeekNum = getWeekForDate(ui.growthSelectedDate).week;

  // ==================== TOAST & CONFETTI ====================
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function launchConfetti() {
    if (reduceMotion) return;
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#2dd4bf', '#22c55e', '#38bdf8', '#f59e0b', '#a78bfa'];
    const particles = Array.from({ length: 56 }, () => ({
      x: canvas.width * (0.22 + Math.random() * 0.56),
      y: canvas.height * 0.3,
      vx: (Math.random() - 0.5) * 8,
      vy: -Math.random() * 8.5 - 3,
      size: Math.random() * 5 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.22,
      alpha: 1
    }));

    let frames = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rot += p.vr;
        p.alpha -= 0.015;
        if (p.alpha <= 0) return;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      frames++;
      if (frames < 90) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(tick);
  }

  // ==================== MODAL HELPERS ====================
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  // ==================== MOBILE MENU ====================
  function setMobileMenuOpen(open) {
    const btn = document.getElementById('btnMobileMenu');
    const menu = document.getElementById('mobileNavMenu');
    const backdrop = document.getElementById('mobileNavBackdrop');
    if (!btn || !menu || !backdrop) return;
    menu.classList.toggle('hidden', !open);
    backdrop.classList.toggle('hidden', !open);
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }

  // ==================== TAB SWITCHING ====================
  function switchTab(tabName) {
    state.activeTab = tabName;
    saveState();

    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tabName}`);
    });
    document.querySelectorAll('.nav-tab, .mobile-nav-item').forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      if (isActive) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    setMobileMenuOpen(false);

    const sub = document.getElementById('headerSubtitle');
    if (tabName === 'planner') sub.textContent = `Daily Planner · ${formatDateShort(ui.plannerDate)}`;
    if (tabName === 'expenses') sub.textContent = `Expenses · ${formatMonthLabel(ui.expMonth)}`;
    if (tabName === 'growth') sub.textContent = 'Azure & IAM · Jan–Jun 2027';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== TAB 1: PLANNER ====================
  function getCategoryObj(id) {
    return D.PLANNER_CATEGORIES.find((c) => c.id === id) || D.PLANNER_CATEGORIES[4];
  }

  function getPriorityObj(id) {
    return D.PRIORITIES.find((p) => p.id === id) || D.PRIORITIES[1];
  }

  function renderQuickCategoryPills() {
    const wrap = document.getElementById('quickCategoryPills');
    wrap.innerHTML = D.PLANNER_CATEGORIES.map((c) => `
      <button type="button" class="pill ${ui.quickCategory === c.id ? 'active' : ''}" data-qcat="${c.id}">
        <span class="dot" style="background:${c.color}"></span>${escapeHtml(c.label)}
      </button>
    `).join('');

    wrap.querySelectorAll('[data-qcat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.quickCategory = btn.dataset.qcat;
        renderQuickCategoryPills();
      });
    });
  }

  function renderPlannerFilterBar() {
    const bar = document.getElementById('plannerFilterBar');
    const items = [{ id: 'all', label: 'All' }, ...D.PLANNER_CATEGORIES];
    bar.innerHTML = items.map((c) => `
      <button type="button" class="chip-btn ${ui.plannerFilter === c.id ? 'active' : ''}" data-pfilter="${c.id}">
        ${escapeHtml(c.label)}
      </button>
    `).join('');

    bar.querySelectorAll('[data-pfilter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.plannerFilter = btn.dataset.pfilter;
        renderPlanner();
      });
    });
  }

  function renderPlanner() {
    document.getElementById('plannerDateLabel').textContent = formatRelativeDayLabel(ui.plannerDate);
    document.getElementById('plannerDateSub').textContent = formatDateShort(ui.plannerDate);
    document.getElementById('plannerDateInput').value = ui.plannerDate;
    if (state.activeTab === 'planner') {
      document.getElementById('headerSubtitle').textContent = `Daily Planner · ${formatDateShort(ui.plannerDate)}`;
    }

    const dayTasksAll = state.tasks.filter((t) => t.date === ui.plannerDate);
    const total = dayTasksAll.length;
    const completed = dayTasksAll.filter((t) => t.done).length;
    const pct = total ? Math.round((completed / total) * 100) : 0;

    // Progress Ring
    const circ = 2 * Math.PI * 41;
    const ring = document.getElementById('plannerRingFill');
    const ringSvg = ring.closest('svg');
    ring.style.strokeDasharray = String(circ);
    ring.style.strokeDashoffset = String(circ - (pct / 100) * circ);
    ring.style.stroke = pct === 100 && total > 0 ? '#22c55e' : 'url(#ringGrad)';
    ringSvg.classList.toggle('complete-glow', pct === 100 && total > 0);
    animateValue('plannerRingPct', pct, (v) => `${Math.round(v)}%`);

    const isToday = ui.plannerDate === todayStr();
    const titleEl = document.getElementById('plannerProgressTitle');
    const subEl = document.getElementById('plannerProgressSub');
    if (total === 0) {
      titleEl.textContent = isToday ? 'No tasks scheduled today' : 'No tasks scheduled for this date';
      subEl.textContent = 'Add your first priority below to get started.';
    } else {
      titleEl.textContent = isToday
        ? `${completed} of ${total} tasks completed today`
        : `${completed} of ${total} tasks completed`;
      const pending = total - completed;
      subEl.textContent = pending === 0
        ? 'All tasks finished. Great focus today.'
        : `${pending} ${pending === 1 ? 'task' : 'tasks'} remaining`;
    }

    const highPending = dayTasksAll.filter((t) => !t.done && t.priority === 'high').length;
    const medPending = dayTasksAll.filter((t) => !t.done && t.priority === 'medium').length;
    const badges = [];
    if (highPending) badges.push(`<span class="mini-badge high">${highPending} High</span>`);
    if (medPending) badges.push(`<span class="mini-badge medium">${medPending} Medium</span>`);
    if (completed) badges.push(`<span class="mini-badge done">${completed} Completed</span>`);
    document.getElementById('plannerPrioritySummary').innerHTML = badges.join('');

    renderPlannerFilterBar();

    const filtered = ui.plannerFilter === 'all'
      ? dayTasksAll
      : dayTasksAll.filter((t) => t.category === ui.plannerFilter);

    const prioRank = { high: 0, medium: 1, low: 2 };
    const sortFn = (a, b) => {
      if (prioRank[a.priority] !== prioRank[b.priority]) {
        return prioRank[a.priority] - prioRank[b.priority];
      }
      if (a.time && b.time) return a.time.localeCompare(b.time);
      if (a.time) return -1;
      if (b.time) return 1;
      return (a.createdAt || 0) - (b.createdAt || 0);
    };

    const pendingTasks = filtered.filter((t) => !t.done).sort(sortFn);
    const doneTasks = filtered.filter((t) => t.done).sort(sortFn);

    const wrap = document.getElementById('plannerTaskList');
    if (filtered.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">✦</div>
          <strong>${ui.plannerFilter === 'all' ? 'Your schedule is clear' : 'No tasks in this category'}</strong>
          <p>${ui.plannerFilter === 'all'
            ? 'Plan office duties, Azure study sessions, and health habits in one minimal list.'
            : 'Switch the filter to "All" or add a new task above.'}</p>
          ${ui.plannerFilter === 'all' && dayTasksAll.length === 0
            ? `<button type="button" class="chip-btn today-btn" id="btnAddSampleTasks">Load sample day</button>`
            : ''}
        </div>
      `;
      const sampleBtn = document.getElementById('btnAddSampleTasks');
      if (sampleBtn) {
        sampleBtn.addEventListener('click', () => {
          const d = ui.plannerDate;
          state.tasks.push(
            { id: uid(), title: 'Review support tickets & shift handover', date: d, time: '09:30', priority: 'high', category: 'office', done: false, createdAt: Date.now() },
            { id: uid(), title: 'Azure + IAM study (45 min hands-on lab)', date: d, time: '20:30', priority: 'high', category: 'study', done: false, createdAt: Date.now() + 1 },
            { id: uid(), title: 'Evening walk (30 min) & hydration check', date: d, time: '18:30', priority: 'medium', category: 'health', done: false, createdAt: Date.now() + 2 }
          );
          saveState();
          renderPlanner();
          showToast('Sample day added to your planner.');
        });
      }
      return;
    }

    let html = '';
    if (pendingTasks.length) {
      html += `<div class="section-label">Remaining (${pendingTasks.length})</div>`;
      html += pendingTasks.map(taskItemHtml).join('');
    }
    if (doneTasks.length) {
      html += `<div class="section-label">Completed (${doneTasks.length})</div>`;
      html += doneTasks.map(taskItemHtml).join('');
    }
    wrap.innerHTML = html;

    wrap.querySelectorAll('[data-toggle-task]').forEach((btn) => {
      btn.addEventListener('click', () => toggleTaskDone(btn.dataset.toggleTask));
    });
    wrap.querySelectorAll('[data-edit-task]').forEach((btn) => {
      btn.addEventListener('click', () => openEditTaskModal(btn.dataset.editTask));
    });
    wrap.querySelectorAll('[data-del-task]').forEach((btn) => {
      btn.addEventListener('click', () => deleteTask(btn.dataset.delTask));
    });
  }

  function taskItemHtml(t) {
    const cat = getCategoryObj(t.category);
    const prio = getPriorityObj(t.priority);
    return `
      <div class="task-item prio-${t.priority} ${t.done ? 'done' : ''}">
        <button type="button" class="task-check-btn" data-toggle-task="${t.id}" aria-label="${t.done ? 'Mark incomplete' : 'Mark complete'}">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
        </button>
        <div class="task-body" data-edit-task="${t.id}">
          <div class="task-title">${escapeHtml(t.title)}</div>
          <div class="task-meta">
            ${t.time ? `<span class="tag">${formatTime12(t.time)}</span>` : ''}
            <span class="tag ${t.priority}">${prio.label}</span>
            <span class="tag"><span class="dot" style="background:${cat.color}"></span>${escapeHtml(cat.label)}</span>
          </div>
        </div>
        <div class="task-actions">
          <button type="button" class="mini-icon-btn" data-edit-task="${t.id}" aria-label="Edit task">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>
          </button>
          <button type="button" class="mini-icon-btn del" data-del-task="${t.id}" aria-label="Delete task">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>
          </button>
        </div>
      </div>
    `;
  }

  function toggleTaskDone(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    task.done = !task.done;
    saveState();
    renderPlanner();

    const dayTasks = state.tasks.filter((t) => t.date === ui.plannerDate);
    if (task.done && dayTasks.length > 0 && dayTasks.every((t) => t.done)) {
      launchConfetti();
      showToast('All tasks completed for the day. Well done.');
    }
  }

  function deleteTask(id) {
    state.tasks = state.tasks.filter((t) => t.id !== id);
    saveState();
    renderPlanner();
    showToast('Task removed.');
  }

  function renderEditTaskPills() {
    const pWrap = document.getElementById('editTaskPriorityPills');
    pWrap.innerHTML = D.PRIORITIES.map((p) => `
      <button type="button" class="pill ${ui.editTaskPriority === p.id ? 'active' : ''}" data-eprio="${p.id}">
        <span class="dot" style="background:${p.color}"></span>${p.label}
      </button>
    `).join('');
    pWrap.querySelectorAll('[data-eprio]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.editTaskPriority = b.dataset.eprio;
        renderEditTaskPills();
      });
    });

    const cWrap = document.getElementById('editTaskCategoryPills');
    cWrap.innerHTML = D.PLANNER_CATEGORIES.map((c) => `
      <button type="button" class="pill ${ui.editTaskCategory === c.id ? 'active' : ''}" data-ecat="${c.id}">
        <span class="dot" style="background:${c.color}"></span>${escapeHtml(c.label)}
      </button>
    `).join('');
    cWrap.querySelectorAll('[data-ecat]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.editTaskCategory = b.dataset.ecat;
        renderEditTaskPills();
      });
    });
  }

  function openEditTaskModal(id) {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    document.getElementById('editTaskId').value = t.id;
    document.getElementById('editTaskTitle').value = t.title;
    document.getElementById('editTaskDate').value = t.date;
    document.getElementById('editTaskTime').value = t.time || '';
    ui.editTaskPriority = t.priority;
    ui.editTaskCategory = t.category;
    renderEditTaskPills();
    openModal('taskModal');
  }

  // ==================== TAB 2: EXPENSES ====================
  function getExpCatObj(type, id) {
    const list = type === 'income' ? D.INCOME_CATEGORIES : D.EXPENSE_CATEGORIES;
    return list.find((c) => c.id === id) || list[list.length - 1];
  }

  function renderFixedCosts() {
    const row = document.getElementById('fixedCostsRow');
    row.innerHTML = D.FIXED_COSTS.map((fc) => `
      <button type="button" class="fixed-cost-btn ${fc.type}" data-fc-id="${fc.id}">
        <strong>${escapeHtml(fc.label)}</strong>
        <span>${escapeHtml(fc.sub)}</span>
      </button>
    `).join('');

    row.querySelectorAll('[data-fc-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fc = D.FIXED_COSTS.find((x) => x.id === btn.dataset.fcId);
        if (!fc) return;
        openTxnModal({
          type: fc.type,
          category: fc.category,
          amount: fc.amount,
          note: fc.note,
          date: ui.expMonth === currentMonthStr() ? todayStr() : `${ui.expMonth}-01`
        });
      });
    });
  }

  function renderExpenses() {
    document.getElementById('expMonthLabel').textContent = formatMonthLabel(ui.expMonth);
    document.getElementById('expMonthInput').value = ui.expMonth;
    if (state.activeTab === 'expenses') {
      document.getElementById('headerSubtitle').textContent = `Expenses · ${formatMonthLabel(ui.expMonth)}`;
    }

    const monthTxns = state.transactions.filter((t) => (t.date || '').startsWith(ui.expMonth));
    const totalExpense = monthTxns.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
    const totalIncome = monthTxns.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
    const savings = totalIncome - totalExpense;

    animateValue('expTotalExpense', totalExpense, formatINR);
    animateValue('expTotalIncome', totalIncome, formatINR);
    animateValue('expTotalSavings', savings, formatINR);

    const savingsBadge = document.getElementById('expSavingsStatus');
    savingsBadge.className = 'savings-badge';
    if (totalIncome === 0 && totalExpense === 0) {
      savingsBadge.textContent = 'No entries';
    } else if (savings >= 0) {
      savingsBadge.classList.add('positive');
      const savePct = totalIncome > 0 ? Math.round((savings / totalIncome) * 100) : 0;
      savingsBadge.textContent = totalIncome > 0 ? `${savePct}% saved` : 'On track';
    } else {
      savingsBadge.classList.add('negative');
      savingsBadge.textContent = 'Deficit';
    }

    const budget = state.monthlyBudget || D.DEFAULT_BUDGET;
    const budgetPct = budget > 0 ? Math.round((totalExpense / budget) * 100) : 0;
    document.getElementById('budgetSummaryText').textContent =
      `${formatINR(totalExpense)} of ${formatINR(budget)} utilised (${budgetPct}%)`;

    const bar = document.getElementById('budgetBarFill');
    bar.style.width = `${Math.min(100, budgetPct)}%`;
    bar.className = 'bar-fill';
    const alertEl = document.getElementById('budgetAlert');
    const alertText = document.getElementById('budgetAlertText');

    if (budgetPct >= 100) {
      bar.classList.add('danger');
      alertEl.className = 'alert-banner danger';
      alertEl.classList.remove('hidden');
      alertText.textContent = `Budget exceeded by ${formatINR(totalExpense - budget)} this month.`;
    } else if (budgetPct >= 80) {
      bar.classList.add('warn');
      alertEl.className = 'alert-banner warning';
      alertEl.classList.remove('hidden');
      alertText.textContent = `Budget Alert: ${budgetPct}% utilised. ${formatINR(budget - totalExpense)} remaining.`;
    } else {
      alertEl.classList.add('hidden');
    }

    renderExpenseChart(monthTxns.filter((t) => t.type === 'expense'), totalExpense);

    const filtered = ui.txnFilter === 'all'
      ? monthTxns
      : monthTxns.filter((t) => t.type === ui.txnFilter);

    document.getElementById('expCountText').textContent = `${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'}`;
    renderTxnList(filtered);
  }

  function renderExpenseChart(expenseTxns, totalExpense) {
    const chartEl = document.getElementById('expenseChartContainer');
    const breakdownEl = document.getElementById('expenseBreakdown');

    const totalsMap = {};
    expenseTxns.forEach((t) => {
      totalsMap[t.category] = (totalsMap[t.category] || 0) + Number(t.amount || 0);
    });

    const rows = Object.keys(totalsMap)
      .map((catId) => {
        const cat = getExpCatObj('expense', catId);
        return {
          id: catId,
          label: cat.label,
          short: cat.short,
          color: cat.color,
          amount: totalsMap[catId],
          pct: totalExpense > 0 ? Math.round((totalsMap[catId] / totalExpense) * 100) : 0
        };
      })
      .sort((a, b) => b.amount - a.amount);

    if (rows.length === 0) {
      chartEl.innerHTML = `
        <div class="empty-state" style="width:100%; padding:22px 14px;">
          <div class="empty-icon">₹</div>
          <strong>No expenses recorded yet</strong>
          <p>Tap "Add Expense" or use a Quick Entry preset above to begin tracking.</p>
        </div>
      `;
      breakdownEl.innerHTML = '';
      return;
    }

    if (ui.chartMode === 'pie') {
      const r = 72;
      const circ = 2 * Math.PI * r;
      let offset = 0;
      const segments = rows.map((row) => {
        const frac = row.amount / totalExpense;
        const len = frac * circ;
        const seg = `<circle cx="98" cy="98" r="${r}" fill="none" stroke="${row.color}" stroke-width="25"
          stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" />`;
        offset += len;
        return seg;
      }).join('');

      chartEl.innerHTML = `
        <div class="donut-wrap">
          <svg viewBox="0 0 196 196" width="196" height="196" style="transform: rotate(-90deg);">
            <circle cx="98" cy="98" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="25" />
            ${segments}
          </svg>
          <div class="donut-center">
            <span>Total Spent</span>
            <strong>${formatINR(totalExpense)}</strong>
          </div>
        </div>
      `;
    } else {
      const maxVal = rows[0].amount || 1;
      chartEl.innerHTML = `
        <div class="bar-chart">
          ${rows.map((row) => `
            <div class="bar-row">
              <div class="bar-row-top">
                <span class="bar-row-label"><span class="bar-row-dot" style="background:${row.color}"></span>${escapeHtml(row.short)}</span>
                <strong>${formatINR(row.amount)} (${row.pct}%)</strong>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${Math.max(4, Math.round((row.amount / maxVal) * 100))}%; background:${row.color}"></div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    breakdownEl.innerHTML = rows.map((row) => `
      <div class="breakdown-item">
        <div class="breakdown-left">
          <span class="bar-row-dot" style="background:${row.color}"></span>
          <span>${escapeHtml(row.label)}</span>
        </div>
        <div class="breakdown-right">
          <span>${formatINR(row.amount)}</span>
          <span class="breakdown-pct">${row.pct}%</span>
        </div>
      </div>
    `).join('');
  }

  function renderTxnList(txns) {
    const wrap = document.getElementById('expenseList');
    if (txns.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state" style="padding:18px 12px;">
          <p>No transactions match this filter.</p>
        </div>
      `;
      return;
    }

    const groups = {};
    txns.forEach((t) => {
      if (!groups[t.date]) groups[t.date] = [];
      groups[t.date].push(t);
    });

    const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a));

    wrap.innerHTML = sortedDates.map((dateStr) => {
      const dayItems = groups[dateStr].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      const dayExp = dayItems.filter((x) => x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0);
      const dayInc = dayItems.filter((x) => x.type === 'income').reduce((s, x) => s + Number(x.amount), 0);
      const daySummary = [
        dayExp ? `−${formatINR(dayExp)}` : '',
        dayInc ? `+${formatINR(dayInc)}` : ''
      ].filter(Boolean).join(' · ');

      return `
        <div class="txn-day-group">
          <div class="txn-day-head">
            <span>${formatRelativeDayLabel(dateStr)} · ${formatDateNoYear(dateStr)}</span>
            <span>${daySummary}</span>
          </div>
          ${dayItems.map((t) => {
            const cat = getExpCatObj(t.type, t.category);
            const sign = t.type === 'income' ? '+' : '−';
            return `
              <div class="txn-item" data-edit-txn="${t.id}">
                <div class="txn-badge" style="background:${cat.color}20; color:${cat.color};">
                  ${escapeHtml(cat.short.slice(0, 1))}
                </div>
                <div class="txn-info">
                  <div class="txn-cat">${escapeHtml(cat.label)}</div>
                  <div class="txn-note">${escapeHtml(t.note || (t.type === 'income' ? 'Income recorded' : 'Tap to edit'))}</div>
                </div>
                <div class="txn-amount ${t.type}">${sign}${formatINR(t.amount)}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('[data-edit-txn]').forEach((el) => {
      el.addEventListener('click', () => {
        const t = state.transactions.find((x) => x.id === el.dataset.editTxn);
        if (t) openTxnModal(t);
      });
    });
  }

  function renderTxnCategoryPills() {
    const list = ui.txnType === 'income' ? D.INCOME_CATEGORIES : D.EXPENSE_CATEGORIES;
    if (!list.some((c) => c.id === ui.txnCategory)) {
      ui.txnCategory = list[0].id;
    }
    const wrap = document.getElementById('txnCategoryPills');
    wrap.innerHTML = list.map((c) => `
      <button type="button" class="pill ${ui.txnCategory === c.id ? 'active' : ''}" data-tcat="${c.id}">
        <span class="dot" style="background:${c.color}"></span>${escapeHtml(c.label)}
      </button>
    `).join('');
    wrap.querySelectorAll('[data-tcat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.txnCategory = btn.dataset.tcat;
        renderTxnCategoryPills();
      });
    });
  }

  function openTxnModal(prefill) {
    const isEdit = Boolean(prefill && prefill.id);
    document.getElementById('txnId').value = isEdit ? prefill.id : '';
    ui.txnType = prefill && prefill.type ? prefill.type : 'expense';
    ui.txnCategory = prefill && prefill.category
      ? prefill.category
      : (ui.txnType === 'income' ? 'salary' : 'khana');

    document.getElementById('txnModalTitle').textContent = isEdit
      ? 'Edit Transaction'
      : (ui.txnType === 'income' ? 'Add Income' : 'Add Expense');
    document.getElementById('txnAmount').value = prefill && prefill.amount !== undefined ? prefill.amount : '';
    document.getElementById('txnNote').value = prefill && prefill.note ? prefill.note : '';
    document.getElementById('txnDate').value = prefill && prefill.date
      ? prefill.date
      : (ui.expMonth === currentMonthStr() ? todayStr() : `${ui.expMonth}-01`);

    document.getElementById('txnTypeExpense').classList.toggle('active', ui.txnType === 'expense');
    document.getElementById('txnTypeIncome').classList.toggle('active', ui.txnType === 'income');
    document.getElementById('btnDeleteTxnInModal').classList.toggle('hidden', !isEdit);
    renderTxnCategoryPills();
    openModal('txnModal');

    setTimeout(() => {
      const amtInput = document.getElementById('txnAmount');
      if (!amtInput.value) amtInput.focus();
    }, 220);
  }

  // ==================== TAB 3: GROWTH TRACKER ====================
  function getLog(dateStr) {
    return state.growthLogs[dateStr] || { tech: false, english: false, portfolio: false, rest: false, note: '' };
  }

  function ensureLog(dateStr) {
    if (!state.growthLogs[dateStr]) {
      state.growthLogs[dateStr] = { tech: false, english: false, portfolio: false, rest: false, note: '' };
    }
    return state.growthLogs[dateStr];
  }

  function isPortfolioActive(dateStr) {
    return dateStr >= D.PORTFOLIO_START;
  }

  function isDayComplete(dateStr) {
    const log = getLog(dateStr);
    if (log.rest) return false;
    if (isPortfolioActive(dateStr)) {
      return Boolean(log.tech && log.english && log.portfolio);
    }
    return Boolean(log.tech && log.english);
  }

  function isDayPartial(dateStr) {
    const log = getLog(dateStr);
    if (log.rest || isDayComplete(dateStr)) return false;
    if (isPortfolioActive(dateStr)) {
      return Boolean(log.tech || log.english || log.portfolio);
    }
    return Boolean(log.tech || log.english);
  }

  function isDayRest(dateStr) {
    return Boolean(getLog(dateStr).rest);
  }

  function countCompletedAndRestDays() {
    let cur = D.PLAN_START;
    let completed = 0;
    let rest = 0;
    let totalDays = 0;
    while (cur <= D.PLAN_END) {
      totalDays++;
      if (isDayRest(cur)) rest++;
      else if (isDayComplete(cur)) completed++;
      cur = addDays(cur, 1);
    }
    return { completed, rest, doneOrRest: completed + rest, totalDays };
  }

  function computeStreaks() {
    let best = 0;
    let run = 0;
    let cur = D.PLAN_START;
    while (cur <= D.PLAN_END) {
      if (isDayComplete(cur)) {
        run++;
        if (run > best) best = run;
      } else if (isDayRest(cur)) {
        // Rest day preserves streak without incrementing
      } else {
        run = 0;
      }
      cur = addDays(cur, 1);
    }

    const t = todayStr();
    let anchor = null;
    if (t >= D.PLAN_START && t <= D.PLAN_END) {
      anchor = (isDayComplete(t) || isDayRest(t)) ? t : addDays(t, -1);
    } else if (t > D.PLAN_END) {
      anchor = D.PLAN_END;
    } else {
      const marked = Object.keys(state.growthLogs)
        .filter((d) => d >= D.PLAN_START && d <= D.PLAN_END && (isDayComplete(d) || isDayRest(d)))
        .sort();
      if (marked.length) anchor = marked[marked.length - 1];
    }

    let current = 0;
    if (anchor && anchor >= D.PLAN_START) {
      let ptr = anchor;
      while (ptr >= D.PLAN_START) {
        if (isDayComplete(ptr)) current++;
        else if (!isDayRest(ptr)) break;
        ptr = addDays(ptr, -1);
      }
    }
    return { current, best };
  }

  function renderGrowth() {
    const t = todayStr();

    const preBanner = document.getElementById('growthPrePlanBanner');
    if (t < D.PLAN_START) {
      const waitDays = diffDays(t, D.PLAN_START);
      preBanner.classList.remove('hidden');
      document.getElementById('growthPrePlanText').textContent =
        `Roadmap starts in ${waitDays} ${waitDays === 1 ? 'day' : 'days'} (1 Jan 2027). Explore Week 1 below to prepare.`;
    } else if (t > D.PLAN_END) {
      preBanner.classList.remove('hidden');
      document.getElementById('growthPrePlanText').textContent =
        '26-week plan completed (30 Jun 2027). Export a JSON backup and set your next milestone.';
    } else {
      preBanner.classList.add('hidden');
    }

    const missAlert = document.getElementById('growthMissAlert');
    let showTwoMiss = false;
    if (t >= addDays(D.PLAN_START, 2) && t <= D.PLAN_END && !isDayComplete(t) && !isDayRest(t)) {
      const d1 = addDays(t, -1);
      const d2 = addDays(t, -2);
      if (!isDayComplete(d1) && !isDayRest(d1) && !isDayComplete(d2) && !isDayRest(d2)) {
        showTwoMiss = true;
      }
    }
    missAlert.classList.toggle('hidden', !showTwoMiss);

    const counts = countCompletedAndRestDays();
    const overallPct = Math.round((counts.doneOrRest / counts.totalDays) * 100);
    animateValue('growthOverallPct', overallPct, (v) => `${Math.round(v)}%`);
    document.getElementById('growthOverallHint').textContent =
      `${counts.completed} study${counts.rest ? ` + ${counts.rest} rest` : ''} / ${counts.totalDays} days`;

    const currentPlanWeek = t < D.PLAN_START
      ? D.WEEKS[0]
      : (t > D.PLAN_END ? D.WEEKS[D.WEEKS.length - 1] : getWeekForDate(t));
    const currentMonthMeta = D.MONTH_PLANS.find((m) => m.month === currentPlanWeek.month);
    document.getElementById('growthCurrentWeek').textContent = `Wk ${currentPlanWeek.week}/26`;
    document.getElementById('growthCurrentMonthHint').textContent =
      `Month ${currentMonthMeta.month} · ${currentMonthMeta.short}`;

    const streaks = computeStreaks();
    document.getElementById('growthStreak').textContent = `${streaks.current} ${streaks.current === 1 ? 'day' : 'days'}`;
    document.getElementById('growthBestStreak').textContent = `Best: ${streaks.best} ${streaks.best === 1 ? 'day' : 'days'}`;

    const daysLeft = t < D.PLAN_START
      ? counts.totalDays
      : (t > D.PLAN_END ? 0 : diffDays(t, D.PLAN_END) + 1);
    animateValue('growthDaysLeft', daysLeft, (v) => String(Math.round(v)));

    const weekObj = D.WEEKS.find((w) => w.week === ui.growthWeekNum) || D.WEEKS[0];
    document.getElementById('growthWeekLabel').textContent = `Week ${weekObj.week} · Month ${weekObj.month}`;
    document.getElementById('growthWeekRange').textContent =
      `${formatDateNoYear(weekObj.start)} – ${formatDateShort(weekObj.end)}`;
    document.getElementById('growthPrevWeek').disabled = weekObj.week <= 1;
    document.getElementById('growthNextWeek').disabled = weekObj.week >= 26;

    const weekDates = getDatesInWeek(weekObj);
    const restInWeek = weekDates.find((d) => isDayRest(d));

    const strip = document.getElementById('weekDayStrip');
    strip.innerHTML = weekDates.map((dStr) => {
      const dt = parseDateStr(dStr);
      const classes = ['day-pill'];
      if (isDayRest(dStr)) classes.push('rest');
      else if (isDayComplete(dStr)) classes.push('complete');
      else if (isDayPartial(dStr)) classes.push('partial');
      else if (dStr < t && dStr >= D.PLAN_START) classes.push('missed');
      if (dStr === ui.growthSelectedDate) classes.push('selected');

      return `
        <button type="button" class="${classes.join(' ')}" data-gdate="${dStr}">
          <span class="dp-name">${DAY_SHORT[dt.getDay()]}</span>
          <span class="dp-num">${dt.getDate()}</span>
          <span class="dp-dot"></span>
        </button>
      `;
    }).join('');

    strip.querySelectorAll('[data-gdate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.growthSelectedDate = btn.dataset.gdate;
        renderGrowth();
      });
    });

    const sel = ui.growthSelectedDate;
    const selLog = getLog(sel);
    const selComplete = isDayComplete(sel);
    const selRest = isDayRest(sel);
    const portfolioUnlocked = isPortfolioActive(sel);

    document.getElementById('growthSelectedDateLabel').textContent = formatDateDay(sel);
    const restSub = document.getElementById('restDayStatusSub');
    const restBtn = document.getElementById('btnToggleRestDay');
    restBtn.classList.toggle('active', selRest);
    if (selRest) {
      restBtn.textContent = 'Remove Rest Day';
      restSub.textContent = 'Scheduled rest day — streak preserved';
    } else if (restInWeek) {
      restBtn.textContent = 'Rest Day Used';
      restSub.textContent = `Rest day already set on ${formatDateNoYear(restInWeek)}`;
    } else {
      restBtn.textContent = 'Mark Rest Day';
      restSub.textContent = '1 rest day permitted per week';
    }

    const motBanner = document.getElementById('growthMotivationBanner');
    if (selComplete) {
      const idx = Math.abs(diffDays(D.PLAN_START, sel)) % D.MOTIVATION_MESSAGES.length;
      document.getElementById('growthMotivationText').textContent = D.MOTIVATION_MESSAGES[idx];
      motBanner.classList.remove('hidden');
    } else {
      motBanner.classList.add('hidden');
    }

    const pill = document.getElementById('growthDayStatusPill');
    pill.className = 'status-pill';
    if (selRest) {
      pill.classList.add('rest');
      pill.textContent = 'Rest Day';
    } else if (selComplete) {
      pill.classList.add('done');
      pill.textContent = 'Completed';
    } else if (isDayPartial(sel)) {
      pill.textContent = 'In Progress';
    } else {
      pill.textContent = 'Pending';
    }

    const btnTech = document.querySelector('[data-study-task="tech"]');
    const btnEng = document.querySelector('[data-study-task="english"]');
    const btnPort = document.getElementById('studyTaskPortfolio');
    btnTech.classList.toggle('checked', Boolean(selLog.tech) && !selRest);
    btnEng.classList.toggle('checked', Boolean(selLog.english) && !selRest);
    btnTech.disabled = selRest;
    btnEng.disabled = selRest;

    const portTag = document.getElementById('portfolioTimeTag');
    const portDesc = document.getElementById('portfolioTaskDesc');
    if (portfolioUnlocked) {
      btnPort.classList.remove('locked');
      btnPort.classList.toggle('checked', Boolean(selLog.portfolio) && !selRest);
      btnPort.disabled = selRest;
      portTag.className = 'time-tag';
      portTag.textContent = '15–25 min';
      portDesc.textContent = 'GitHub lab polish, LinkedIn updates & daily applications';
    } else {
      btnPort.classList.add('locked');
      btnPort.classList.remove('checked');
      btnPort.disabled = true;
      portTag.className = 'time-tag locked';
      portTag.textContent = 'From 26 Feb';
      portDesc.textContent = 'Unlocks on 26 Feb 2027 (Month 3) — focus on Study & English now';
    }

    const noteEl = document.getElementById('growthDailyNote');
    if (document.activeElement !== noteEl) {
      noteEl.value = selLog.note || '';
    }
    document.getElementById('noteSaveStatus').textContent = selLog.note ? 'Saved' : 'Auto-saved';

    const mMeta = D.MONTH_PLANS.find((m) => m.month === weekObj.month);
    document.getElementById('weekTopicsCard').innerHTML = `
      <span class="topic-badge">Week ${weekObj.week} · ${escapeHtml(mMeta.label)}</span>
      <h3 class="topic-title">${escapeHtml(weekObj.title)}</h3>
      <ul class="topic-bullets">
        ${weekObj.topics.map((tp) => `<li>${escapeHtml(tp)}</li>`).join('')}
      </ul>
      <div class="topic-callout">
        <strong>Hands-on Lab:</strong> ${escapeHtml(weekObj.lab)}
      </div>
      <div class="topic-callout english">
        <strong>Workplace English Focus:</strong> ${escapeHtml(weekObj.english)}
      </div>
    `;

    const monthWrap = document.getElementById('monthProgressList');
    monthWrap.innerHTML = D.MONTH_PLANS.map((m) => {
      const mDates = getDatesInMonth(m.yearMonth);
      let done = 0;
      mDates.forEach((d) => {
        if (isDayComplete(d) || isDayRest(d)) done++;
      });
      const pct = Math.round((done / mDates.length) * 100);
      return `
        <div class="month-row">
          <div class="month-row-top">
            <strong>${escapeHtml(m.label)}: ${escapeHtml(m.title)}</strong>
            <span class="month-row-pct">${pct}% (${done}/${mDates.length})</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct}%"></div>
          </div>
          <span class="month-row-desc">${escapeHtml(m.summary)}</span>
        </div>
      `;
    }).join('');

    document.getElementById('growthRulesList').innerHTML = D.GROWTH_RULES.map((r, i) => `
      <li class="rule-item">
        <span class="rule-num">${i + 1}</span>
        <div>
          <strong>${escapeHtml(r.title)}</strong>
          <span>${escapeHtml(r.desc)}</span>
        </div>
      </li>
    `).join('');
  }

  function toggleStudyTask(key) {
    const sel = ui.growthSelectedDate;
    if (key === 'portfolio' && !isPortfolioActive(sel)) return;
    const log = ensureLog(sel);
    if (log.rest) {
      showToast('Remove the rest day first to log study tasks.');
      return;
    }
    const wasComplete = isDayComplete(sel);
    log[key] = !log[key];
    saveState();
    renderGrowth();

    if (!wasComplete && isDayComplete(sel)) {
      launchConfetti();
      showToast('Session complete. Streak updated.');
    }
  }

  function toggleRestDay() {
    const sel = ui.growthSelectedDate;
    const weekObj = D.WEEKS.find((w) => w.week === ui.growthWeekNum) || D.WEEKS[0];
    const weekDates = getDatesInWeek(weekObj);
    const existingRest = weekDates.find((d) => isDayRest(d));

    const log = ensureLog(sel);
    if (log.rest) {
      log.rest = false;
      saveState();
      renderGrowth();
      showToast('Rest day removed.');
      return;
    }
    if (existingRest && existingRest !== sel) {
      showToast(`One rest day per week is permitted (already set on ${formatDateNoYear(existingRest)}).`);
      return;
    }
    log.rest = true;
    saveState();
    renderGrowth();
    showToast('Rest day marked. Your streak remains safe.');
  }

  // ==================== BACKUP / EXPORT / IMPORT ====================
  function updateStorageStats() {
    const txt = `${state.tasks.length} tasks · ${state.transactions.length} transactions · ${Object.keys(state.growthLogs).length} study logs`;
    document.getElementById('storageStatsText').textContent = txt;
  }

  function exportJsonBackup() {
    const payload = {
      app: 'Rajeev Life Tracker',
      exportedAt: new Date().toISOString(),
      data: state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rajeev-life-tracker-backup-${todayStr()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('JSON backup downloaded.');
  }

  function importJsonBackup(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed && parsed.data ? parsed.data : parsed;
        if (!incoming || typeof incoming !== 'object') throw new Error('Invalid');
        state = {
          ...createDefaultState(),
          ...incoming,
          tasks: Array.isArray(incoming.tasks) ? incoming.tasks : [],
          transactions: Array.isArray(incoming.transactions) ? incoming.transactions : [],
          growthLogs: incoming.growthLogs && typeof incoming.growthLogs === 'object' ? incoming.growthLogs : {},
          monthlyBudget: Number(incoming.monthlyBudget) > 0 ? Number(incoming.monthlyBudget) : D.DEFAULT_BUDGET
        };
        saveState();
        renderAll();
        updateStorageStats();
        closeModal('settingsModal');
        showToast('Backup restored successfully.');
      } catch (err) {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  }

  // ==================== EVENT LISTENERS ====================
  function bindEvents() {
    document.querySelectorAll('.nav-tab, .mobile-nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    const btnMobileMenu = document.getElementById('btnMobileMenu');
    const mobileNavBackdrop = document.getElementById('mobileNavBackdrop');
    if (btnMobileMenu && mobileNavBackdrop) {
      btnMobileMenu.addEventListener('click', () => {
        const isOpen = btnMobileMenu.getAttribute('aria-expanded') === 'true';
        setMobileMenuOpen(!isOpen);
      });
      mobileNavBackdrop.addEventListener('click', () => setMobileMenuOpen(false));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setMobileMenuOpen(false);
      });
    }

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    document.getElementById('btnOpenSettings').addEventListener('click', () => {
      updateStorageStats();
      openModal('settingsModal');
    });
    document.getElementById('btnExportData').addEventListener('click', exportJsonBackup);
    document.getElementById('inputImportData').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) importJsonBackup(f);
      e.target.value = '';
    });
    document.getElementById('btnResetAllData').addEventListener('click', () => {
      if (confirm('Clear all saved data? Please export a JSON backup first.')) {
        state = createDefaultState();
        saveState();
        renderAll();
        updateStorageStats();
        closeModal('settingsModal');
        showToast('All local data cleared.');
      }
    });

    // Planner
    document.getElementById('plannerPrevDay').addEventListener('click', () => {
      ui.plannerDate = addDays(ui.plannerDate, -1);
      renderPlanner();
    });
    document.getElementById('plannerNextDay').addEventListener('click', () => {
      ui.plannerDate = addDays(ui.plannerDate, 1);
      renderPlanner();
    });
    document.getElementById('plannerTodayBtn').addEventListener('click', () => {
      ui.plannerDate = todayStr();
      renderPlanner();
    });
    document.getElementById('plannerDateInput').addEventListener('change', (e) => {
      if (e.target.value) {
        ui.plannerDate = e.target.value;
        renderPlanner();
      }
    });

    document.getElementById('btnToggleQuickOpts').addEventListener('click', (e) => {
      const panel = document.getElementById('quickOptionsPanel');
      panel.classList.toggle('hidden');
      e.currentTarget.classList.toggle('open', !panel.classList.contains('hidden'));
    });

    document.getElementById('quickAddForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const titleInput = document.getElementById('quickTaskTitle');
      const title = titleInput.value.trim();
      if (!title) return;
      state.tasks.push({
        id: uid(),
        title,
        date: ui.plannerDate,
        time: document.getElementById('quickTaskTime').value || '',
        priority: document.getElementById('quickTaskPriority').value || 'medium',
        category: ui.quickCategory,
        done: false,
        createdAt: Date.now()
      });
      titleInput.value = '';
      document.getElementById('quickTaskTime').value = '';
      saveState();
      renderPlanner();
      showToast('Task added.');
    });

    document.getElementById('taskEditForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('editTaskId').value;
      const t = state.tasks.find((x) => x.id === id);
      if (!t) return;
      t.title = document.getElementById('editTaskTitle').value.trim();
      t.date = document.getElementById('editTaskDate').value;
      t.time = document.getElementById('editTaskTime').value || '';
      t.priority = ui.editTaskPriority;
      t.category = ui.editTaskCategory;
      saveState();
      closeModal('taskModal');
      renderPlanner();
      showToast('Task updated.');
    });

    document.getElementById('btnDeleteTaskInModal').addEventListener('click', () => {
      const id = document.getElementById('editTaskId').value;
      closeModal('taskModal');
      deleteTask(id);
    });

    // Expenses
    document.getElementById('expPrevMonth').addEventListener('click', () => {
      ui.expMonth = addMonths(ui.expMonth, -1);
      renderExpenses();
    });
    document.getElementById('expNextMonth').addEventListener('click', () => {
      ui.expMonth = addMonths(ui.expMonth, 1);
      renderExpenses();
    });
    document.getElementById('expThisMonthBtn').addEventListener('click', () => {
      ui.expMonth = currentMonthStr();
      renderExpenses();
    });
    document.getElementById('expMonthInput').addEventListener('change', (e) => {
      if (e.target.value) {
        ui.expMonth = e.target.value;
        renderExpenses();
      }
    });

    document.getElementById('btnAddExpense').addEventListener('click', () => openTxnModal({ type: 'expense' }));
    document.getElementById('btnAddIncome').addEventListener('click', () => openTxnModal({ type: 'income', category: 'salary' }));

    document.getElementById('txnTypeExpense').addEventListener('click', () => {
      ui.txnType = 'expense';
      document.getElementById('txnTypeExpense').classList.add('active');
      document.getElementById('txnTypeIncome').classList.remove('active');
      renderTxnCategoryPills();
    });
    document.getElementById('txnTypeIncome').addEventListener('click', () => {
      ui.txnType = 'income';
      document.getElementById('txnTypeIncome').classList.add('active');
      document.getElementById('txnTypeExpense').classList.remove('active');
      renderTxnCategoryPills();
    });

    document.getElementById('txnForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = parseFloat(document.getElementById('txnAmount').value);
      const date = document.getElementById('txnDate').value;
      const note = document.getElementById('txnNote').value.trim();
      const id = document.getElementById('txnId').value;
      if (!(amount > 0) || !date) return;

      if (id) {
        const existing = state.transactions.find((x) => x.id === id);
        if (existing) {
          existing.type = ui.txnType;
          existing.amount = amount;
          existing.category = ui.txnCategory;
          existing.note = note;
          existing.date = date;
        }
        showToast('Transaction updated.');
      } else {
        state.transactions.push({
          id: uid(),
          type: ui.txnType,
          amount,
          category: ui.txnCategory,
          note,
          date,
          createdAt: Date.now()
        });
        showToast(ui.txnType === 'income' ? 'Income recorded.' : 'Expense recorded.');
      }

      ui.expMonth = date.slice(0, 7);
      saveState();
      closeModal('txnModal');
      renderExpenses();
    });

    document.getElementById('btnDeleteTxnInModal').addEventListener('click', () => {
      const id = document.getElementById('txnId').value;
      state.transactions = state.transactions.filter((x) => x.id !== id);
      saveState();
      closeModal('txnModal');
      renderExpenses();
      showToast('Transaction removed.');
    });

    document.getElementById('btnChartPie').addEventListener('click', () => {
      ui.chartMode = 'pie';
      document.getElementById('btnChartPie').classList.add('active');
      document.getElementById('btnChartBar').classList.remove('active');
      renderExpenses();
    });
    document.getElementById('btnChartBar').addEventListener('click', () => {
      ui.chartMode = 'bar';
      document.getElementById('btnChartBar').classList.add('active');
      document.getElementById('btnChartPie').classList.remove('active');
      renderExpenses();
    });

    document.querySelectorAll('[data-txn-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.txnFilter = btn.dataset.txnFilter;
        document.querySelectorAll('[data-txn-filter]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderExpenses();
      });
    });

    document.getElementById('btnEditBudget').addEventListener('click', () => {
      document.getElementById('budgetInput').value = state.monthlyBudget;
      openModal('budgetModal');
    });
    document.querySelectorAll('[data-budget-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('budgetInput').value = btn.dataset.budgetPreset;
      });
    });
    document.getElementById('budgetForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = Number(document.getElementById('budgetInput').value);
      if (!(val > 0)) return;
      state.monthlyBudget = val;
      saveState();
      closeModal('budgetModal');
      renderExpenses();
      showToast(`Monthly budget set to ${formatINR(val)}.`);
    });

    // Growth
    document.getElementById('growthPrevWeek').addEventListener('click', () => {
      if (ui.growthWeekNum > 1) {
        ui.growthWeekNum--;
        ui.growthSelectedDate = D.WEEKS[ui.growthWeekNum - 1].start;
        renderGrowth();
      }
    });
    document.getElementById('growthNextWeek').addEventListener('click', () => {
      if (ui.growthWeekNum < 26) {
        ui.growthWeekNum++;
        ui.growthSelectedDate = D.WEEKS[ui.growthWeekNum - 1].start;
        renderGrowth();
      }
    });
    document.getElementById('btnToggleRestDay').addEventListener('click', toggleRestDay);

    document.querySelectorAll('[data-study-task]').forEach((btn) => {
      btn.addEventListener('click', () => toggleStudyTask(btn.dataset.studyTask));
    });

    let noteTimer = null;
    document.getElementById('growthDailyNote').addEventListener('input', (e) => {
      const val = e.target.value;
      const status = document.getElementById('noteSaveStatus');
      status.textContent = 'Saving…';
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => {
        const log = ensureLog(ui.growthSelectedDate);
        log.note = val;
        saveState();
        status.textContent = 'Saved';
      }, 260);
    });
  }

  function renderAll() {
    renderQuickCategoryPills();
    renderFixedCosts();
    renderPlanner();
    renderExpenses();
    renderGrowth();
  }

  bindEvents();
  renderAll();
  switchTab(state.activeTab || 'planner');
})();
