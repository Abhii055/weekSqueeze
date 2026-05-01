const STORAGE_KEY = "signalstack.entries.v2";
const PROJECTS_KEY = "signalstack.projects.v1";
const WIDGETS_KEY = "signalstack.widgets.v1";
const THEME_KEY = "signalstack.theme.v1";
const ADMIN_KEY_STORAGE = "signalstack.adminkey.v1";
const LOGIN_KEY = "signalstack.login.v2";
const LOGIN_VALUE = "DEVOP";

const SAMPLE_ENTRIES = [];
const DEFAULT_PROJECTS = ["Platform QA", "Identity Service", "Billing Flow"];
const DEFAULT_WIDGET_ORDER = ["metrics", "trend", "summary", "growth", "status", "projects", "actions", "ledger"];
const PROJECT_COLORS = ["#56c9a7", "#5f8ef7", "#f0a760", "#ea7f7f", "#8f7cf0", "#5cbfd8"];

const state = {
  entries: [],
  projects: [],
  widgetOrder: [...DEFAULT_WIDGET_ORDER],
  weekFilter: "latest",
  view: "overview",
  search: "",
  theme: "dark",
  draggingWidget: ""
};

const els = {
  body: document.body,
  loginScreen: document.getElementById("loginScreen"),
  appShell: document.getElementById("appShell"),
  loginForm: document.getElementById("loginForm"),
  loginUsername: document.getElementById("loginUsername"),
  loginPassword: document.getElementById("loginPassword"),
  loginMessage: document.getElementById("loginMessage"),
  weekFilter: document.getElementById("weekFilter"),
  heroHealth: document.getElementById("heroHealth"),
  heroHealthLabel: document.getElementById("heroHealthLabel"),
  widgetBoard: document.getElementById("widgetBoard"),
  projectSelect: document.getElementById("projectSelect"),
  meetingDateInput: document.getElementById("meetingDateInput"),
  weekStartPreview: document.getElementById("weekStartPreview"),
  weekEndPreview: document.getElementById("weekEndPreview"),
  entryForm: document.getElementById("entryForm"),
  blockStatusInput: document.getElementById("blockStatusInput"),
  blockersInput: document.getElementById("blockersInput"),
  challengesInput: document.getElementById("challengesInput"),
  nextWeekPlanInput: document.getElementById("nextWeekPlanInput"),
  successBanner: document.getElementById("successBanner"),
  adminKeyInput: document.getElementById("adminKeyInput"),
  saveKeyBtn: document.getElementById("saveKeyBtn"),
  adminStatus: document.getElementById("adminStatus"),
  resetBtn: document.getElementById("resetBtn"),
  searchInput: document.getElementById("searchInput"),
  themeToggle: document.getElementById("themeToggle"),
  importFileInput: document.getElementById("importFileInput"),
  logoutBtn: document.getElementById("logoutBtn"),
  addProjectBtn: document.getElementById("addProjectBtn"),
  newProjectInput: document.getElementById("newProjectInput"),
  projectManagerList: document.getElementById("projectManagerList")
};

function loadEntries() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    state.entries = [...SAMPLE_ENTRIES];
    saveEntries();
    return;
  }

  try {
    const parsed = JSON.parse(raw);
    state.entries = Array.isArray(parsed) ? parsed : [...SAMPLE_ENTRIES];
  } catch {
    state.entries = [...SAMPLE_ENTRIES];
    saveEntries();
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.entries));
}

function loadProjects() {
  const raw = localStorage.getItem(PROJECTS_KEY);
  if (!raw) {
    state.projects = [...DEFAULT_PROJECTS];
    saveProjects();
    return;
  }

  try {
    const parsed = JSON.parse(raw);
    state.projects = Array.isArray(parsed) ? parsed : [...DEFAULT_PROJECTS];
  } catch {
    state.projects = [...DEFAULT_PROJECTS];
    saveProjects();
  }
}

function saveProjects() {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(state.projects));
}

function loadWidgetOrder() {
  const raw = localStorage.getItem(WIDGETS_KEY);
  if (!raw) {
    state.widgetOrder = [...DEFAULT_WIDGET_ORDER];
    saveWidgetOrder();
    return;
  }

  try {
    const parsed = JSON.parse(raw);
    const valid = Array.isArray(parsed) && DEFAULT_WIDGET_ORDER.every((item) => parsed.includes(item));
    state.widgetOrder = valid ? parsed : [...DEFAULT_WIDGET_ORDER];
  } catch {
    state.widgetOrder = [...DEFAULT_WIDGET_ORDER];
  }
}

function saveWidgetOrder() {
  localStorage.setItem(WIDGETS_KEY, JSON.stringify(state.widgetOrder));
}

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  state.theme = savedTheme === "light" ? "light" : "dark";
  applyTheme();
}

function saveTheme() {
  localStorage.setItem(THEME_KEY, state.theme);
}

function applyTheme() {
  els.body.dataset.theme = state.theme;
  els.themeToggle.textContent = state.theme === "dark" ? "Light mode" : "Dark mode";
}

function getAdminKey() {
  return localStorage.getItem(ADMIN_KEY_STORAGE) || "";
}

function hasAdminKey() {
  return Boolean(getAdminKey());
}

function setAdminStatus(message) {
  els.adminStatus.textContent = message;
}

function saveAdminKey() {
  if (hasAdminKey()) {
    setAdminStatus("Key is locked and cannot be changed.");
    return;
  }

  const key = els.adminKeyInput.value.trim();
  if (!key) {
    alert("Enter a key first.");
    return;
  }

  localStorage.setItem(ADMIN_KEY_STORAGE, key);
  els.adminKeyInput.value = "";
  els.adminKeyInput.disabled = true;
  els.saveKeyBtn.disabled = true;
  setAdminStatus("Key saved and locked.");
}

function verifyAdminKey() {
  const savedKey = getAdminKey();
  if (!savedKey) {
    alert("Set a key in Settings first.");
    return false;
  }

  const enteredKey = window.prompt("Enter key");
  if (enteredKey === null) {
    return false;
  }

  if (enteredKey !== savedKey) {
    alert("Wrong key.");
    return false;
  }

  return true;
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function getWeekFromTuesday(tuesdayValue) {
  const meetingDate = new Date(`${tuesdayValue}T00:00:00`);
  if (Number.isNaN(meetingDate.getTime()) || meetingDate.getDay() !== 2) {
    return null;
  }

  const weekEnd = new Date(meetingDate);
  const weekStart = new Date(meetingDate);
  weekStart.setDate(weekStart.getDate() - 6);

  return {
    weekStart: formatDate(weekStart),
    weekEnd: formatDate(weekEnd)
  };
}

function updateWeekPreview() {
  const range = getWeekFromTuesday(els.meetingDateInput.value);
  els.weekStartPreview.value = range ? range.weekStart : "";
  els.weekEndPreview.value = range ? range.weekEnd : "";
}

function getWeeks(entries) {
  return [...new Set(entries.map((entry) => entry.weekEnd))].sort();
}

function getSelectedWeek(weeks) {
  if (!weeks.length) {
    return "";
  }

  if (state.weekFilter === "latest") {
    return weeks[weeks.length - 1];
  }

  return state.weekFilter;
}

function getEntriesForWeek(entries, weekEnd) {
  if (!weekEnd) {
    return [];
  }
  return entries.filter((entry) => entry.weekEnd === weekEnd);
}

function getStatus(entry) {
  if (entry.blockers && entry.blockers.trim()) {
    return "blocked";
  }
  if (entry.failedScripts > 10 && entry.totalScriptsCurrent <= entry.totalScriptsLastWeek) {
    return "watch";
  }
  return "progressing";
}

function getStatusLabel(status) {
  if (status === "blocked") {
    return "Blocked";
  }
  if (status === "watch") {
    return "Watch";
  }
  return "Progressing";
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getProjectScore(entry) {
  const growth = entry.totalScriptsCurrent - entry.totalScriptsLastWeek;
  const growthScore = clamp(growth * 1.1, -10, 28);
  const failurePenalty = clamp(entry.failedScripts * 1.3, 0, 35);
  const blockerPenalty = entry.blockers.trim() ? 22 : 0;
  const fixesBoost = clamp(entry.fixesImplemented * 1.6, 0, 18);
  return Math.round(clamp(70 + growthScore + fixesBoost - failurePenalty - blockerPenalty, 18, 99));
}

function getPortfolioScore(entries) {
  if (!entries.length) {
    return 0;
  }
  const total = entries.reduce((sum, entry) => sum + getProjectScore(entry), 0);
  return Math.round(total / entries.length);
}

function getHealthLabel(score) {
  if (score >= 85) {
    return "Good";
  }
  if (score >= 70) {
    return "Stable";
  }
  if (score >= 55) {
    return "Average";
  }
  if (score === 0) {
    return "No data";
  }
  return "Low";
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

function getSummary(entry) {
  const delta = entry.totalScriptsCurrent - entry.totalScriptsLastWeek;
  const lines = [];

  if (delta > 0) {
    lines.push(`${entry.project} added ${delta} scripts this week.`);
  } else if (delta < 0) {
    lines.push(`${entry.project} dropped by ${Math.abs(delta)} scripts this week.`);
  } else {
    lines.push(`${entry.project} had no script growth this week.`);
  }

  if (entry.failedScripts > 0) {
    lines.push(`${entry.failedScripts} scripts are failing.`);
  }

  if (entry.blockers.trim()) {
    lines.push(`It is still blocked because ${entry.blockers}.`);
  }

  if (entry.challenges.trim()) {
    lines.push(`Current challenges: ${entry.challenges}.`);
  }

  if (entry.nextWeekPlan.trim()) {
    lines.push(`Next week plan: ${entry.nextWeekPlan}.`);
  }

  return lines.join(" ");
}

function getLatestEntriesByProject(entries) {
  const map = new Map();
  entries.forEach((entry) => {
    const current = map.get(entry.project);
    if (!current || entry.weekEnd > current.weekEnd) {
      map.set(entry.project, entry);
    }
  });
  return [...map.values()].sort((a, b) => a.project.localeCompare(b.project));
}

function populateWeekFilter() {
  const weeks = getWeeks(state.entries);
  els.weekFilter.innerHTML = [
    '<option value="latest">Latest week</option>',
    ...weeks.slice().reverse().map((week) => `<option value="${week}">${week}</option>`)
  ].join("");

  if (weeks.includes(state.weekFilter)) {
    els.weekFilter.value = state.weekFilter;
    return;
  }

  els.weekFilter.value = "latest";
  state.weekFilter = "latest";
}

function populateProjectOptions() {
  els.projectSelect.innerHTML = [
    '<option value="">Select project</option>',
    ...state.projects.map((project) => `<option value="${project}">${project}</option>`)
  ].join("");
}

function renderProjectManager() {
  if (!state.projects.length) {
    els.projectManagerList.innerHTML = '<p class="empty-copy">No projects added yet.</p>';
    return;
  }

  els.projectManagerList.innerHTML = state.projects.map((project) => `
    <div class="manager-row">
      <span>${project}</span>
      <button class="icon-btn remove-option-btn" type="button" data-project-name="${project}">Remove option</button>
    </div>
  `).join("");
}

function renderWidgetBoard() {
  const widgetMeta = {
    metrics: { title: "Key metrics", wide: true, content: '<div id="metricGrid" class="metric-grid"></div>' },
    trend: { title: "Automation trend", wide: true, content: '<div class="section-head"><div><p class="section-kicker">Trend</p><h2>Automation Trend</h2></div><p class="section-meta" id="trendMeta">0 weeks</p></div><canvas id="trendChart" width="960" height="320" aria-label="Trend chart"></canvas>' },
    summary: { title: "AI summary", wide: false, content: '<div class="section-head"><div><p class="section-kicker">AI Summary</p><h2>Clear Weekly Summary</h2></div></div><div id="insightList" class="insight-list"></div>' },
    growth: { title: "Top projects", wide: false, content: '<div class="section-head"><div><p class="section-kicker">Growth</p><h2>Top Projects</h2></div></div><canvas id="growthChart" width="620" height="300" aria-label="Growth chart"></canvas>' },
    status: { title: "Project status", wide: false, content: '<div class="section-head"><div><p class="section-kicker">Status</p><h2>Project Status</h2></div></div><div class="donut-wrap"><canvas id="statusChart" width="320" height="320" aria-label="Status chart"></canvas><div id="statusLegend" class="legend"></div></div>' },
    projects: { title: "Current projects", wide: true, content: '<div class="section-head"><div><p class="section-kicker">Projects</p><h2>Current Projects</h2></div></div><div id="projectRail" class="project-rail"></div>' },
    actions: { title: "Next actions", wide: false, content: '<div class="section-head"><div><p class="section-kicker">Action</p><h2>What To Do Next</h2></div></div><div id="recommendations" class="recommendation-list"></div>' },
    ledger: { title: "Weekly reports", wide: true, content: '<div class="section-head section-head-tight"><div><p class="section-kicker">Reports</p><h2>Weekly Reports</h2></div><label class="search-field"><span>Search</span><input id="searchInput" type="search" placeholder="Project name"></label></div><div class="table-wrap"><table><thead><tr><th>Project</th><th>Last Week</th><th>This Week</th><th>Delta</th><th>Failed</th><th>Fixes</th><th>Status</th><th>Summary</th><th>Action</th></tr></thead><tbody id="tableBody"></tbody></table></div>' }
  };

  els.widgetBoard.innerHTML = state.widgetOrder.map((widgetId) => {
    const widget = widgetMeta[widgetId];
    return `
      <article class="card dashboard-widget ${widget.wide ? "widget-wide" : ""}" data-widget-id="${widgetId}" draggable="true">
        <div class="widget-header">
          <div>
            <p class="section-kicker">Widget</p>
            <h3>${widget.title}</h3>
          </div>
          <span class="drag-handle">Drag</span>
        </div>
        <div class="widget-body">
          ${widget.content}
        </div>
      </article>
    `;
  }).join("");

  els.metricGrid = document.getElementById("metricGrid");
  els.trendMeta = document.getElementById("trendMeta");
  els.insightList = document.getElementById("insightList");
  els.growthChart = document.getElementById("growthChart");
  els.statusChart = document.getElementById("statusChart");
  els.statusLegend = document.getElementById("statusLegend");
  els.projectRail = document.getElementById("projectRail");
  els.recommendations = document.getElementById("recommendations");
  els.searchInput = document.getElementById("searchInput");
  els.tableBody = document.getElementById("tableBody");
  els.trendChart = document.getElementById("trendChart");

  bindWidgetDragEvents();
  bindSearchInput();
}

function renderMetrics(currentEntries) {
  const totalScripts = currentEntries.reduce((sum, entry) => sum + entry.totalScriptsCurrent, 0);
  const totalGrowth = currentEntries.reduce((sum, entry) => sum + (entry.totalScriptsCurrent - entry.totalScriptsLastWeek), 0);
  const totalFailed = currentEntries.reduce((sum, entry) => sum + entry.failedScripts, 0);
  const totalFixes = currentEntries.reduce((sum, entry) => sum + entry.fixesImplemented, 0);
  const blockedCount = currentEntries.filter((entry) => getStatus(entry) === "blocked").length;

  const metricItems = [
    { label: "Scripts", value: formatNumber(totalScripts), note: "Current total", className: "metric-accent" },
    { label: "Growth", value: `${totalGrowth >= 0 ? "+" : ""}${formatNumber(totalGrowth)}`, note: "This week", className: totalGrowth >= 0 ? "metric-accent" : "metric-danger" },
    { label: "Failed", value: formatNumber(totalFailed), note: "Open failures", className: totalFailed > 20 ? "metric-danger" : "metric-warn" },
    { label: "Fixes", value: formatNumber(totalFixes), note: "This week", className: "metric-accent" },
    { label: "Blocked", value: formatNumber(blockedCount), note: "Projects", className: blockedCount ? "metric-danger" : "metric-accent" },
    { label: "Projects", value: formatNumber(currentEntries.length), note: "In this view", className: "metric-accent" }
  ];

  els.metricGrid.innerHTML = metricItems.map((item) => `
    <article class="metric-tile">
      <span class="eyebrow">${item.label}</span>
      <strong class="${item.className}">${item.value}</strong>
      <p>${item.note}</p>
    </article>
  `).join("");
}

function renderInsights(currentEntries, selectedWeek) {
  const blocked = currentEntries.filter((entry) => getStatus(entry) === "blocked");
  const topGrowth = [...currentEntries].sort((a, b) => (b.totalScriptsCurrent - b.totalScriptsLastWeek) - (a.totalScriptsCurrent - a.totalScriptsLastWeek))[0];
  const risk = [...currentEntries].sort((a, b) => b.failedScripts - a.failedScripts)[0];
  const portfolioScore = getPortfolioScore(currentEntries);

  const insights = currentEntries.length
    ? [
        {
          title: "Week overview",
          body: `This dashboard is showing the reports for the week ending on ${selectedWeek}.`
        },
        {
          title: "Health summary",
          body: `The overall dashboard health score is ${portfolioScore} out of 100, which is ${getHealthLabel(portfolioScore).toLowerCase()}.`
        },
        {
          title: "Best movement",
          body: topGrowth ? `${topGrowth.project} had the strongest script growth this week.` : "There is no growth update for this week."
        },
        {
          title: "Main risk",
          body: blocked[0]
            ? `${blocked[0].project} is still blocked and should be handled first.`
            : risk
              ? `${risk.project} has the highest failure count right now.`
              : "There is no major risk reported right now."
        }
      ]
    : [
        {
          title: "Dashboard ready",
          body: "There are no weekly reports yet. Add your first report from the Reports tab."
        }
      ];

  els.insightList.innerHTML = insights.map((insight) => `
    <article class="insight-item">
      <strong>${insight.title}</strong>
      <p>${insight.body}</p>
    </article>
  `).join("");

  els.heroHealth.textContent = String(portfolioScore);
  els.heroHealthLabel.textContent = getHealthLabel(portfolioScore);
}

function renderProjects(currentEntries) {
  const latestEntries = getLatestEntriesByProject(currentEntries);
  if (!latestEntries.length) {
    els.projectRail.innerHTML = '<p class="empty-copy">No project reports for this week.</p>';
    return;
  }

  els.projectRail.innerHTML = latestEntries.map((entry) => {
    const status = getStatus(entry);
    return `
      <article class="project-pill">
        <div class="project-pill-header">
          <div>
            <h3>${entry.project}</h3>
            <span class="status-chip status-${status}">${getStatusLabel(status)}</span>
          </div>
          <div class="card-actions">
            <span class="pill-score">${getProjectScore(entry)}/100</span>
            <button class="icon-btn delete-project-btn" type="button" data-project="${entry.project}">Delete project</button>
          </div>
        </div>
        <p>${getSummary(entry)}</p>
      </article>
    `;
  }).join("");
}

function renderRecommendations(currentEntries) {
  const items = [];
  currentEntries.filter((entry) => getStatus(entry) === "blocked").forEach((entry) => {
    items.push({
      title: `Work on ${entry.project}`,
      body: `${entry.project} is still blocked. ${entry.blockers || "Please review the blocker details."}`
    });
  });

  currentEntries.filter((entry) => entry.failedScripts >= 10).slice(0, 2).forEach((entry) => {
    items.push({
      title: `Review ${entry.project}`,
      body: `${entry.project} currently has ${entry.failedScripts} failed scripts and should be reviewed.`
    });
  });

  currentEntries.filter((entry) => entry.nextWeekPlan.trim()).slice(0, 2).forEach((entry) => {
    items.push({
      title: `${entry.project} next week`,
      body: entry.nextWeekPlan
    });
  });

  if (!items.length) {
    items.push({
      title: "Status",
      body: "There are no urgent items for the selected week."
    });
  }

  els.recommendations.innerHTML = items.slice(0, 5).map((item) => `
    <article class="recommendation-item">
      <strong>${item.title}</strong>
      <p>${item.body}</p>
    </article>
  `).join("");
}

function renderTable(currentEntries) {
  const filtered = currentEntries.filter((entry) => entry.project.toLowerCase().includes(state.search.trim().toLowerCase()));
  if (!filtered.length) {
    els.tableBody.innerHTML = '<tr><td colspan="9" class="empty-row">No reports found for this week.</td></tr>';
    return;
  }

  els.tableBody.innerHTML = filtered.map((entry) => {
    const delta = entry.totalScriptsCurrent - entry.totalScriptsLastWeek;
    const deltaClass = delta > 0 ? "delta-positive" : delta < 0 ? "delta-negative" : "delta-neutral";
    const status = getStatus(entry);
    return `
      <tr>
        <td><strong>${entry.project}</strong></td>
        <td>${formatNumber(entry.totalScriptsLastWeek)}</td>
        <td>${formatNumber(entry.totalScriptsCurrent)}</td>
        <td class="${deltaClass}">${delta >= 0 ? "+" : ""}${formatNumber(delta)}</td>
        <td>${formatNumber(entry.failedScripts)}</td>
        <td>${formatNumber(entry.fixesImplemented)}</td>
        <td><span class="status-chip status-${status}">${getStatusLabel(status)}</span></td>
        <td>${getSummary(entry)}</td>
        <td><button class="icon-btn delete-entry-btn" type="button" data-entry-id="${entry.id}">Delete</button></td>
      </tr>
    `;
  }).join("");
}

function drawEmptyChart(canvas, message) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim();
  ctx.font = '14px "IBM Plex Sans", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(message, width / 2, height / 2);
  ctx.textAlign = "start";
}

function drawLineChart(canvas, labels, values) {
  if (!labels.length || !values.length) {
    drawEmptyChart(canvas, "No data");
    return;
  }

  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  const styles = getComputedStyle(document.documentElement);
  const padding = { top: 26, right: 24, bottom: 42, left: 46 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...values, 10);

  ctx.strokeStyle = styles.getPropertyValue("--grid").trim();
  for (let i = 0; i < 4; i += 1) {
    const y = padding.top + (chartHeight / 3) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
  }

  ctx.fillStyle = styles.getPropertyValue("--muted").trim();
  ctx.font = '12px "IBM Plex Sans", sans-serif';
  labels.forEach((label, index) => {
    const x = padding.left + (chartWidth / Math.max(labels.length - 1, 1)) * index;
    ctx.fillText(label.slice(5), x - 18, height - 14);
  });

  const points = values.map((value, index) => {
    const x = padding.left + (chartWidth / Math.max(values.length - 1, 1)) * index;
    const y = padding.top + chartHeight - (value / maxValue) * chartHeight;
    return { x, y };
  });

  const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
  gradient.addColorStop(0, "rgba(95, 142, 247, 0.35)");
  gradient.addColorStop(1, "rgba(95, 142, 247, 0.03)");

  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      const prev = points[index - 1];
      const cpX = (prev.x + point.x) / 2;
      ctx.bezierCurveTo(cpX, prev.y, cpX, point.y, point.x, point.y);
    }
  });
  ctx.lineTo(points[points.length - 1].x, height - padding.bottom);
  ctx.lineTo(points[0].x, height - padding.bottom);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      const prev = points[index - 1];
      const cpX = (prev.x + point.x) / 2;
      ctx.bezierCurveTo(cpX, prev.y, cpX, point.y, point.x, point.y);
    }
  });
  ctx.strokeStyle = styles.getPropertyValue("--accent-2").trim();
  ctx.lineWidth = 4;
  ctx.stroke();

  points.forEach((point, index) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = index === points.length - 1 ? styles.getPropertyValue("--accent").trim() : styles.getPropertyValue("--text").trim();
    ctx.fill();
  });
}

function drawBarChart(canvas, items) {
  if (!items.length) {
    drawEmptyChart(canvas, "No data");
    return;
  }

  const ctx = canvas.getContext("2d");
  const { width } = canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const styles = getComputedStyle(document.documentElement);
  const padding = { top: 22, right: 26, left: 140 };
  const chartWidth = width - padding.left - padding.right;
  const rowHeight = 44;
  const maxValue = Math.max(...items.map((item) => item.value), 10);

  items.forEach((item, index) => {
    const y = padding.top + index * rowHeight;
    const barWidth = (item.value / maxValue) * chartWidth;
    ctx.fillStyle = styles.getPropertyValue("--track").trim();
    ctx.fillRect(padding.left, y, chartWidth, 18);

    const gradient = ctx.createLinearGradient(padding.left, y, padding.left + chartWidth, y);
    gradient.addColorStop(0, PROJECT_COLORS[index % PROJECT_COLORS.length]);
    gradient.addColorStop(1, styles.getPropertyValue("--bar-fade").trim());
    ctx.fillStyle = gradient;
    ctx.fillRect(padding.left, y, barWidth, 18);
    ctx.fillStyle = styles.getPropertyValue("--text").trim();
    ctx.font = '13px "IBM Plex Sans", sans-serif';
    ctx.fillText(item.label, 18, y + 13);
    ctx.fillText(`+${item.value}`, padding.left + barWidth + 10, y + 13);
  });
}

function drawDonutChart(canvas, items) {
  if (!items.some((item) => item.value > 0)) {
    drawEmptyChart(canvas, "No data");
    return;
  }

  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  const styles = getComputedStyle(document.documentElement);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 110;
  let start = -Math.PI / 2;

  items.forEach((item, index) => {
    const angle = (item.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, start, start + angle);
    ctx.strokeStyle = PROJECT_COLORS[index % PROJECT_COLORS.length];
    ctx.lineWidth = 28;
    ctx.lineCap = "round";
    ctx.stroke();
    start += angle;
  });

  ctx.fillStyle = styles.getPropertyValue("--text").trim();
  ctx.font = '700 42px "Avenir Next", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(String(total), centerX, centerY + 8);
  ctx.font = '12px "IBM Plex Sans", sans-serif';
  ctx.fillStyle = styles.getPropertyValue("--muted").trim();
  ctx.fillText("Projects", centerX, centerY + 30);
  ctx.textAlign = "start";
}

function renderCharts(currentEntries) {
  const weeks = getWeeks(state.entries);
  const totalsByWeek = weeks.map((week) => getEntriesForWeek(state.entries, week).reduce((sum, entry) => sum + entry.totalScriptsCurrent, 0));
  drawLineChart(els.trendChart, weeks, totalsByWeek);
  els.trendMeta.textContent = `${weeks.length} weeks`;

  const growthItems = currentEntries.map((entry) => ({
    label: entry.project,
    value: Math.max(entry.totalScriptsCurrent - entry.totalScriptsLastWeek, 0)
  })).sort((a, b) => b.value - a.value).slice(0, 5);
  drawBarChart(els.growthChart, growthItems);

  const statusMap = [
    { label: "Progressing", value: currentEntries.filter((entry) => getStatus(entry) === "progressing").length },
    { label: "Watch", value: currentEntries.filter((entry) => getStatus(entry) === "watch").length },
    { label: "Blocked", value: currentEntries.filter((entry) => getStatus(entry) === "blocked").length }
  ];
  drawDonutChart(els.statusChart, statusMap);
  els.statusLegend.innerHTML = statusMap.map((item, index) => `
    <div class="legend-row">
      <div class="legend-label"><span class="legend-swatch" style="background:${PROJECT_COLORS[index]}"></span>${item.label}</div>
      <strong>${item.value}</strong>
    </div>
  `).join("");
}

function bindSearchInput() {
  els.searchInput.addEventListener("input", (event) => {
    state.search = event.target.value;
    const selectedWeek = getSelectedWeek(getWeeks(state.entries));
    renderTable(getEntriesForWeek(state.entries, selectedWeek));
  });
}

function bindWidgetDragEvents() {
  els.widgetBoard.querySelectorAll(".dashboard-widget").forEach((widget) => {
    widget.addEventListener("dragstart", () => {
      state.draggingWidget = widget.dataset.widgetId;
      widget.classList.add("dragging");
    });

    widget.addEventListener("dragend", () => {
      state.draggingWidget = "";
      widget.classList.remove("dragging");
    });

    widget.addEventListener("dragover", (event) => {
      event.preventDefault();
      widget.classList.add("drag-target");
    });

    widget.addEventListener("dragleave", () => {
      widget.classList.remove("drag-target");
    });

    widget.addEventListener("drop", (event) => {
      event.preventDefault();
      widget.classList.remove("drag-target");
      const targetId = widget.dataset.widgetId;
      if (!state.draggingWidget || state.draggingWidget === targetId) {
        return;
      }
      const nextOrder = [...state.widgetOrder];
      const fromIndex = nextOrder.indexOf(state.draggingWidget);
      const toIndex = nextOrder.indexOf(targetId);
      nextOrder.splice(fromIndex, 1);
      nextOrder.splice(toIndex, 0, state.draggingWidget);
      state.widgetOrder = nextOrder;
      saveWidgetOrder();
      render();
    });
  });
}

function render() {
  populateWeekFilter();
  populateProjectOptions();
  renderProjectManager();
  setAdminStatus(hasAdminKey() ? "Key is set and locked." : "No key set.");
  els.adminKeyInput.disabled = hasAdminKey();
  els.saveKeyBtn.disabled = hasAdminKey();
  renderWidgetBoard();

  const selectedWeek = getSelectedWeek(getWeeks(state.entries));
  const currentEntries = getEntriesForWeek(state.entries, selectedWeek);
  renderMetrics(currentEntries);
  renderInsights(currentEntries, selectedWeek);
  renderProjects(currentEntries);
  renderRecommendations(currentEntries);
  renderTable(currentEntries);
  renderCharts(currentEntries);
}

function resetForm() {
  els.entryForm.reset();
  els.weekStartPreview.value = "";
  els.weekEndPreview.value = "";
  els.blockersInput.disabled = true;
}

function handleSubmit(event) {
  event.preventDefault();
  const range = getWeekFromTuesday(els.meetingDateInput.value);
  if (!range) {
    alert("Select a Tuesday.");
    return;
  }

  const project = els.projectSelect.value;
  if (!project) {
    alert("Select a project.");
    return;
  }

  const entry = {
    id: `e${Date.now()}`,
    project,
    weekStart: range.weekStart,
    weekEnd: range.weekEnd,
    totalScriptsLastWeek: Number(document.getElementById("scriptsLastInput").value || 0),
    totalScriptsCurrent: Number(document.getElementById("scriptsCurrentInput").value || 0),
    failedScripts: Number(document.getElementById("failedInput").value || 0),
    fixesImplemented: Number(document.getElementById("fixesInput").value || 0),
    blockers: els.blockStatusInput.value === "yes" ? els.blockersInput.value.trim() : "",
    challenges: els.challengesInput.value.trim(),
    nextWeekPlan: els.nextWeekPlanInput.value.trim(),
    submittedAt: new Date().toISOString().slice(0, 10)
  };

  state.entries.push(entry);
  saveEntries();
  state.weekFilter = entry.weekEnd;
  render();
  resetForm();
  els.successBanner.classList.remove("hidden");
  window.setTimeout(() => els.successBanner.classList.add("hidden"), 3200);
}

function exportData() {
  const payload = {
    projects: state.projects,
    entries: state.entries,
    widgetOrder: state.widgetOrder
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "signalstack-data.json";
  anchor.click();
  URL.revokeObjectURL(url);
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || "{}"));
      if (Array.isArray(parsed)) {
        state.entries = parsed;
      } else {
        state.entries = Array.isArray(parsed.entries) ? parsed.entries : [];
        state.projects = Array.isArray(parsed.projects) ? parsed.projects : [...DEFAULT_PROJECTS];
        state.widgetOrder = Array.isArray(parsed.widgetOrder) ? parsed.widgetOrder : [...DEFAULT_WIDGET_ORDER];
      }
      saveEntries();
      saveProjects();
      saveWidgetOrder();
      state.weekFilter = "latest";
      render();
      alert("Data imported.");
    } catch {
      alert("Invalid JSON file.");
    }
  };
  reader.readAsText(file);
}

function addProjectOption() {
  const project = els.newProjectInput.value.trim();
  if (!project) {
    return;
  }
  if (state.projects.includes(project)) {
    alert("Project already exists.");
    return;
  }
  state.projects.push(project);
  state.projects.sort((a, b) => a.localeCompare(b));
  saveProjects();
  els.newProjectInput.value = "";
  render();
}

function removeProjectOption(project) {
  const hasReports = state.entries.some((entry) => entry.project === project);
  if (hasReports) {
    alert("This project already has reports. Use Delete project if you want to remove project data.");
    return;
  }
  state.projects = state.projects.filter((item) => item !== project);
  saveProjects();
  render();
}

function resetDashboard() {
  if (!verifyAdminKey()) {
    return;
  }
  const selectedWeek = getSelectedWeek(getWeeks(state.entries));
  if (!selectedWeek) {
    alert("No week selected.");
    return;
  }
  state.entries = state.entries.filter((entry) => entry.weekEnd !== selectedWeek);
  saveEntries();
  state.weekFilter = "latest";
  state.search = "";
  render();
  alert("Selected week cleared.");
}

function deleteEntry(entryId) {
  if (!verifyAdminKey()) {
    return;
  }
  state.entries = state.entries.filter((entry) => entry.id !== entryId);
  saveEntries();
  render();
}

function deleteProject(project) {
  if (!verifyAdminKey()) {
    return;
  }
  state.entries = state.entries.filter((entry) => entry.project !== project);
  state.projects = state.projects.filter((item) => item !== project);
  saveEntries();
  saveProjects();
  render();
}

function setView(nextView) {
  state.view = nextView;
  document.querySelectorAll(".view-tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === nextView);
  });
  document.getElementById("view-overview").classList.toggle("hidden", nextView !== "overview");
  document.getElementById("view-reporting").classList.toggle("hidden", nextView !== "reporting");
}

function showLogin() {
  els.loginScreen.classList.remove("hidden");
  els.appShell.classList.add("hidden");
  els.loginPassword.value = "";
}

function showApp() {
  els.loginScreen.classList.add("hidden");
  els.appShell.classList.remove("hidden");
  render();
}

function handlePageActions(event) {
  const deleteEntryBtn = event.target.closest(".delete-entry-btn");
  if (deleteEntryBtn) {
    deleteEntry(deleteEntryBtn.dataset.entryId);
    return;
  }

  const deleteProjectBtn = event.target.closest(".delete-project-btn");
  if (deleteProjectBtn) {
    deleteProject(deleteProjectBtn.dataset.project);
    return;
  }

  const removeOptionBtn = event.target.closest(".remove-option-btn");
  if (removeOptionBtn) {
    removeProjectOption(removeOptionBtn.dataset.projectName);
  }
}

function bindEvents() {
  els.loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = els.loginUsername.value.trim();
    const password = els.loginPassword.value.trim();
    if (username === LOGIN_VALUE && password === LOGIN_VALUE) {
      sessionStorage.setItem(LOGIN_KEY, "ok");
      els.loginMessage.classList.add("hidden");
      showApp();
      return;
    }
    els.loginMessage.classList.remove("hidden");
  });

  els.weekFilter.addEventListener("change", (event) => {
    state.weekFilter = event.target.value;
    render();
  });

  els.meetingDateInput.addEventListener("change", updateWeekPreview);
  els.entryForm.addEventListener("submit", handleSubmit);

  els.blockStatusInput.addEventListener("change", () => {
    const blocked = els.blockStatusInput.value === "yes";
    els.blockersInput.disabled = !blocked;
    if (!blocked) {
      els.blockersInput.value = "";
    }
  });

  els.themeToggle.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveTheme();
    applyTheme();
    render();
  });

  els.saveKeyBtn.addEventListener("click", saveAdminKey);
  els.resetBtn.addEventListener("click", resetDashboard);
  els.logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem(LOGIN_KEY);
    showLogin();
  });

  document.getElementById("exportBtn").addEventListener("click", exportData);
  document.getElementById("importBtn").addEventListener("click", () => els.importFileInput.click());
  els.importFileInput.addEventListener("change", (event) => {
    const [file] = event.target.files || [];
    if (file) {
      importData(file);
    }
    event.target.value = "";
  });

  els.addProjectBtn.addEventListener("click", addProjectOption);
  document.addEventListener("click", handlePageActions);

  document.querySelectorAll(".view-tab").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });
}

function init() {
  loadTheme();
  loadProjects();
  loadEntries();
  loadWidgetOrder();
  bindEvents();

  if (sessionStorage.getItem(LOGIN_KEY) === "ok") {
    showApp();
  } else {
    showLogin();
  }
}

init();
