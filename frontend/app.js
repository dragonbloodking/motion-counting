const statusEl = document.getElementById("status");
const modelSelect = document.getElementById("model-select");
const motionSelect = document.getElementById("motion-select");
const btnConnect = document.getElementById("btn-connect");
const btnCamera = document.getElementById("btn-camera");
const btnStop = document.getElementById("btn-stop");
const btnReset = document.getElementById("btn-reset");
const btnComplete = document.getElementById("btn-complete");
const btnFile = document.getElementById("btn-file");
const fileName = document.getElementById("file-name");
const inputVideo = document.getElementById("input-video");
const inputImage = document.getElementById("input-image");
const outputImage = document.getElementById("output-image");
const outputVideo = document.getElementById("output-video");
const inputPlaceholder = document.getElementById("input-placeholder");
const outputPlaceholder = document.getElementById("output-placeholder");
const inputSource = document.getElementById("input-source");
const videoFileInput = document.getElementById("video-file");
const statAngle = document.getElementById("stat-angle");
const statCount = document.getElementById("stat-count");
const statStage = document.getElementById("stat-stage");
const logBody = document.getElementById("log");
const canvas = document.getElementById("capture-canvas");
const ctx = canvas.getContext("2d");

const userPill = document.getElementById("user-pill");
const userAvatar = document.getElementById("user-avatar");
const btnLogout = document.getElementById("btn-logout");
const btnNotice = document.getElementById("btn-notice");
const noticeBadge = document.getElementById("notice-badge");
const noticeBackdrop = document.getElementById("notice-backdrop");
const noticeDrawer = document.getElementById("notice-drawer");
const btnNoticeClose = document.getElementById("btn-notice-close");
const noticeModeTabs = document.getElementById("notice-mode-tabs");
const noticeModeInbox = document.getElementById("notice-mode-inbox");
const noticeModeManage = document.getElementById("notice-mode-manage");
const noticePanelInbox = document.getElementById("notice-panel-inbox");
const noticePanelManage = document.getElementById("notice-panel-manage");
const noticeFilterAll = document.getElementById("notice-filter-all");
const noticeFilterUnread = document.getElementById("notice-filter-unread");
const btnNoticeRefresh = document.getElementById("btn-notice-refresh");
const noticeList = document.getElementById("notice-list");
const noticeMessage = document.getElementById("notice-message");
const noticeTitleInput = document.getElementById("notice-title-input");
const noticeContentInput = document.getElementById("notice-content-input");
const btnNoticeSaveDraft = document.getElementById("btn-notice-save-draft");
const btnNoticeSavePublish = document.getElementById("btn-notice-save-publish");
const btnNoticeClear = document.getElementById("btn-notice-clear");
const noticeAdminMessage = document.getElementById("notice-admin-message");
const noticeManageList = document.getElementById("notice-manage-list");
const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");
const usersTabButton = document.getElementById("tab-users-btn");

const userList = document.getElementById("user-list");
const userMessage = document.getElementById("user-message");
const userIdInput = document.getElementById("user-id");
const userUsername = document.getElementById("user-username");
const userFullname = document.getElementById("user-fullname");
const userRole = document.getElementById("user-role");
const userPassword = document.getElementById("user-password");
const userActive = document.getElementById("user-active");
const btnUserSave = document.getElementById("btn-user-save");
const btnUserClear = document.getElementById("btn-user-clear");

const chartTrendEl = document.getElementById("chart-trend");
const chartHeatmapEl = document.getElementById("chart-heatmap");
const chartCaloriesEl = document.getElementById("chart-calories");
const calorieTotalEl = document.getElementById("calorie-total");
const trend7Btn = document.getElementById("trend-7");
const trend30Btn = document.getElementById("trend-30");
const historyTable = document.getElementById("history-table");
const leaderboardWeekBtn = document.getElementById("leaderboard-week");
const leaderboardMonthBtn = document.getElementById("leaderboard-month");
const leaderboardAllBtn = document.getElementById("leaderboard-all");
const leaderboardMeRank = document.getElementById("leaderboard-me-rank");
const leaderboardMeCount = document.getElementById("leaderboard-me-count");
const leaderboardMeTime = document.getElementById("leaderboard-me-time");
const leaderboardList = document.getElementById("leaderboard-list");

const profileUsername = document.getElementById("profile-username");
const profileFullname = document.getElementById("profile-fullname");
const profilePassword = document.getElementById("profile-password");
const profileGender = document.getElementById("profile-gender");
const profileHeight = document.getElementById("profile-height");
const profileWeight = document.getElementById("profile-weight");
const profileAge = document.getElementById("profile-age");
const profileLevel = document.getElementById("profile-level");
const profileMessage = document.getElementById("profile-message");
const btnProfileSave = document.getElementById("btn-profile-save");
const avatarFile = document.getElementById("avatar-file");
const btnAvatar = document.getElementById("btn-avatar");
const avatarPreview = document.getElementById("avatar-preview");
const bmiValueEl = document.getElementById("bmi-value");
const bmiLevelEl = document.getElementById("bmi-level");
const bmiTipEl = document.getElementById("bmi-tip");

const manualTime = document.getElementById("manual-time");
const manualMotion = document.getElementById("manual-motion");
const manualCount = document.getElementById("manual-count");
const manualDuration = document.getElementById("manual-duration");
const manualStage = document.getElementById("manual-stage");
const btnManualSave = document.getElementById("btn-manual-save");
const manualMessage = document.getElementById("manual-message");
const planIdInput = document.getElementById("plan-id");
const planNameInput = document.getElementById("plan-name");
const planWeekStartSelect = document.getElementById("plan-week-start");
const planItemMotionSelect = document.getElementById("plan-item-motion");
const planItemTargetInput = document.getElementById("plan-item-target");
const btnPlanAddItem = document.getElementById("btn-plan-add-item");
const btnPlanNew = document.getElementById("btn-plan-new");
const btnPlanSave = document.getElementById("btn-plan-save");
const btnPlanActivate = document.getElementById("btn-plan-activate");
const btnPlanDelete = document.getElementById("btn-plan-delete");
const btnPlanRefresh = document.getElementById("btn-plan-refresh");
const planItemsEl = document.getElementById("plan-items");
const planListEl = document.getElementById("plan-list");
const planMessage = document.getElementById("plan-message");
const planTotalRateEl = document.getElementById("plan-total-rate");
const planTotalTextEl = document.getElementById("plan-total-text");
const planProgressFillEl = document.getElementById("plan-progress-fill");
const planWeekRangeEl = document.getElementById("plan-week-range");
const planProgressItemsEl = document.getElementById("plan-progress-items");
const coachConvList = document.getElementById("coach-conv-list");
const coachMessageList = document.getElementById("coach-message-list");
const coachInput = document.getElementById("coach-input");
const coachStatus = document.getElementById("coach-status");
const btnCoachNew = document.getElementById("btn-coach-new");
const btnCoachRefresh = document.getElementById("btn-coach-refresh");
const btnCoachSend = document.getElementById("btn-coach-send");
const btnCoachStop = document.getElementById("btn-coach-stop");
const communityContent = document.getElementById("community-content");
const communityHistorySelect = document.getElementById("community-history-select");
const btnCommunityPost = document.getElementById("btn-community-post");
const communityMessage = document.getElementById("community-message");
const communityFeed = document.getElementById("community-feed");
const communityContentCount = document.getElementById("community-content-count");
const communityFilterAll = document.getElementById("community-filter-all");
const communityFilterMine = document.getElementById("community-filter-mine");
const btnCommunityRefresh = document.getElementById("btn-community-refresh");

let sessionId = null;
let stream = null;
let frameTimer = null;
let sending = false;
let lastInputUrl = null;
let lastSource = "未启用";
let authToken = localStorage.getItem("authToken") || null;
let currentUser = null;
let isPaused = false;
let sessionElapsedMs = 0;
let sessionRunning = false;
let sessionStartAt = null;
let sessionHasBegun = false;
let currentAngle = null;
let currentStage = null;
let currentCountDisplay = null;
let trendChart = null;
let heatmapChart = null;
let calorieChart = null;
let historyDaily = [];
let historyHeatmap = [];
let historyCalories = { total: 0, by_motion: [] };
let trendRange = 7;
let chartsReady = false;
let leaderboardPeriod = "week";
let avatarData = null;
let avatarDirty = false;
let historyEditingId = null;
let motionsCache = [];
let historyItemsCache = [];
let plansCache = [];
let activePlanId = null;
let editingPlanId = null;
let planDraftItems = [];
let coachConversations = [];
let coachCurrentConversationId = null;
let coachStreamController = null;
let coachStreaming = false;
let communityPosts = [];
let communityFilter = "all";
let commentVisibleMap = {};
let announcements = [];
let manageAnnouncements = [];
let noticeUnreadCount = 0;
let noticeFilter = "all";
let noticeMode = "inbox";
let noticeEditingId = null;
const COMMENT_PAGE_SIZE = 5;
const WEEKDAY_LABELS = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
if (btnCoachStop) btnCoachStop.disabled = true;

const log = (message) => {
  const line = document.createElement("div");
  const p = getBeijingParts(new Date());
  const stamp = p ? `${p.hour}:${p.minute}:${p.second}` : "--:--:--";
  line.textContent = `${stamp} · ${message}`;
  logBody.prepend(line);
};

const setStatus = (text, tone = "ok") => {
  statusEl.textContent = text;
  statusEl.style.borderColor =
    tone === "error" ? "rgba(243, 181, 98, 0.6)" : "rgba(43, 209, 201, 0.3)";
  statusEl.style.color = tone === "error" ? "#f3b562" : "var(--accent)";
};

const setUserMessage = (text, tone = "ok") => {
  if (!userMessage) return;
  userMessage.textContent = text;
  userMessage.style.color = tone === "error" ? "#f3b562" : "var(--muted)";
};

const apiFetch = async (url, options = {}) => {
  const opts = { ...options };
  opts.headers = opts.headers ? { ...opts.headers } : {};
  if (authToken) {
    opts.headers.Authorization = `Bearer ${authToken}`;
  }
  const res = await fetch(url, opts);
  if (res.status === 401) {
    localStorage.removeItem("authToken");
    window.location.href = "/";
  }
  return res;
};

const showTab = (name) => {
  tabButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === name));
  tabContents.forEach((tab) => tab.classList.toggle("active", tab.id === `tab-${name}`));
  if (name === "history") {
    loadHistory().finally(() => {
      setTimeout(() => {
        trendChart?.resize();
        heatmapChart?.resize();
        calorieChart?.resize();
      }, 50);
    });
  }
  if (name === "leaderboard") {
    loadLeaderboard();
  }
  if (name === "community") {
    setCommunityMessage("");
    loadCommunity();
  }
  if (name === "profile") {
    loadProfile();
  }
  if (name === "upload") {
    if (manualTime && !manualTime.value) {
      manualTime.value = beijingNowInputValue();
    }
    setManualMessage("");
  }
  if (name === "plans") {
    loadPlans(false);
  }
  if (name === "coach") {
    loadCoachConversations(false);
  }
  if (name === "users" && currentUser?.role === "admin") {
    loadUsers();
  }
};

const setOutputMode = (mode) => {
  if (mode === "image") {
    outputVideo.classList.remove("active");
    outputImage.classList.add("active");
    outputVideo.pause();
    outputPlaceholder.style.display = "none";
  } else if (mode === "video") {
    outputImage.classList.remove("active");
    outputVideo.classList.add("active");
    outputPlaceholder.style.display = "none";
  } else {
    outputImage.classList.remove("active");
    outputVideo.classList.remove("active");
    outputPlaceholder.style.display = "block";
  }
};

const setInputMode = (mode) => {
  inputVideo.classList.remove("active");
  inputImage.classList.remove("active");
  if (mode === "video") {
    inputVideo.classList.add("active");
    inputPlaceholder.style.display = "none";
  } else if (mode === "image") {
    inputImage.classList.add("active");
    inputPlaceholder.style.display = "none";
  } else {
    inputPlaceholder.style.display = "block";
  }
};

const formatDuration = (seconds) => {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) {
    return "--";
  }
  const total = Math.max(0, Math.round(Number(seconds)));
  const minutes = Math.floor(total / 60);
  const remain = total % 60;
  if (minutes > 0) {
    return `${minutes}分${String(remain).padStart(2, "0")}秒`;
  }
  return `${remain}秒`;
};

const parseApiDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value !== "string") return null;
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(value)) {
    return new Date(value);
  }
  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/
  );
  if (!match) {
    return new Date(value);
  }
  const [, y, mo, d, h, mi, s = "0"] = match;
  const utcMs = Date.UTC(
    Number(y),
    Number(mo) - 1,
    Number(d),
    Number(h) - 8,
    Number(mi),
    Number(s)
  );
  return new Date(utcMs);
};

const getBeijingParts = (dateLike) => {
  const date = parseApiDate(dateLike);
  if (!date || Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const map = {};
  parts.forEach((item) => {
    if (item.type !== "literal") {
      map[item.type] = item.value;
    }
  });
  return map;
};

const formatTime = (value) => {
  const p = getBeijingParts(value);
  if (!p) return "-";
  return `${p.year}/${p.month}/${p.day} ${p.hour}:${p.minute}:${p.second}`;
};

const formatDate = (value) => {
  const p = getBeijingParts(value);
  if (!p) return "-";
  return `${p.year}-${p.month}-${p.day}`;
};

const beijingNowInputValue = () => {
  const p = getBeijingParts(new Date());
  if (!p) return "";
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
};

const toLocalDatetimeInput = (isoString) => {
  const p = getBeijingParts(isoString);
  if (!p) return "";
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
};

const formatDurationMinutes = (seconds) => {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) {
    return "";
  }
  return (Number(seconds) / 60).toFixed(1).replace(/\.0$/, "");
};

const setProfileMessage = (text, tone = "ok") => {
  if (!profileMessage) return;
  profileMessage.textContent = text;
  profileMessage.style.color = tone === "error" ? "#f3b562" : "var(--muted)";
};

const setManualMessage = (text, tone = "ok") => {
  if (!manualMessage) return;
  manualMessage.textContent = text;
  manualMessage.style.color = tone === "error" ? "#f3b562" : "var(--muted)";
};

const setPlanMessage = (text, tone = "ok") => {
  if (!planMessage) return;
  planMessage.textContent = text;
  planMessage.style.color = tone === "error" ? "#f3b562" : "var(--muted)";
};

const setCoachMessage = (text, tone = "ok") => {
  if (!coachStatus) return;
  coachStatus.textContent = text;
  coachStatus.style.color = tone === "error" ? "#f3b562" : "var(--muted)";
};

const setCommunityMessage = (text, tone = "ok") => {
  if (!communityMessage) return;
  communityMessage.textContent = text;
  communityMessage.style.color = tone === "error" ? "#f3b562" : "var(--muted)";
};

const setNoticeMessage = (text, tone = "ok") => {
  if (!noticeMessage) return;
  noticeMessage.textContent = text;
  noticeMessage.style.color = tone === "error" ? "#f3b562" : "var(--muted)";
};

const setNoticeAdminMessage = (text, tone = "ok") => {
  if (!noticeAdminMessage) return;
  noticeAdminMessage.textContent = text;
  noticeAdminMessage.style.color = tone === "error" ? "#f3b562" : "var(--muted)";
};

const setCommunityFilter = (filter) => {
  communityFilter = filter === "mine" ? "mine" : "all";
  communityFilterAll?.classList.toggle("active", communityFilter === "all");
  communityFilterMine?.classList.toggle("active", communityFilter === "mine");
};

const updateCommunityContentCount = () => {
  if (!communityContentCount || !communityContent) return;
  const length = (communityContent.value || "").trim().length;
  communityContentCount.textContent = `${length}/280`;
};

const fillMotionSelect = (selectEl, motions) => {
  if (!selectEl) return;
  selectEl.innerHTML = "";
  motions.forEach((name) => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    selectEl.appendChild(opt);
  });
};

const ensureMotionOption = (selectEl, value) => {
  if (!selectEl || !value) return;
  const exists = Array.from(selectEl.options).some((opt) => opt.value === value);
  if (!exists) {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = value;
    selectEl.appendChild(opt);
  }
  selectEl.value = value;
};

const applyAvatar = (avatar) => {
  if (!userAvatar) return;
  if (avatar) {
    userAvatar.innerHTML = `<img src="${avatar}" alt="avatar" />`;
  } else {
    userAvatar.textContent = "头像";
  }
};

const computeBmiInfo = (heightCm, weightKg) => {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!h || !w || h <= 0 || w <= 0) {
    return { bmi: null, level: "--", tip: "填写身高体重后自动生成评价。" };
  }
  const bmi = w / Math.pow(h / 100, 2);
  let level = "正常";
  let tip = "保持当前训练频率与规律作息。";
  if (bmi < 18.5) {
    level = "偏瘦";
    tip = "建议循序渐进增加力量训练与营养摄入。";
  } else if (bmi < 24) {
    level = "正常";
    tip = "保持当前训练频率与规律作息。";
  } else if (bmi < 28) {
    level = "超重";
    tip = "建议结合有氧与力量训练，控制高热量摄入。";
  } else {
    level = "肥胖";
    tip = "建议从低强度有氧开始，逐步提升训练量。";
  }
  return { bmi: Number(bmi.toFixed(1)), level, tip };
};

const refreshBmi = () => {
  if (!bmiValueEl || !bmiLevelEl || !bmiTipEl) return;
  const info = computeBmiInfo(profileHeight?.value, profileWeight?.value);
  bmiValueEl.textContent = info.bmi !== null ? info.bmi.toFixed(1) : "--";
  bmiLevelEl.textContent = info.level;
  bmiTipEl.textContent = info.tip;
};

const fillProfileForm = (data) => {
  if (!data) return;
  if (profileUsername) profileUsername.value = data.username || "";
  if (profileFullname) profileFullname.value = data.full_name || "";
  if (profileGender) profileGender.value = data.gender || "";
  if (profileHeight) profileHeight.value = data.height_cm ?? "";
  if (profileWeight) profileWeight.value = data.weight_kg ?? "";
  if (profileAge) profileAge.value = data.age ?? "";
  if (profileLevel) profileLevel.value = data.level || "";
  if (avatarPreview) {
    if (data.avatar) {
      avatarPreview.innerHTML = `<img src="${data.avatar}" alt="avatar" />`;
    } else {
      avatarPreview.textContent = "头像";
    }
  }
  avatarData = data.avatar || null;
  avatarDirty = false;
  if (profilePassword) profilePassword.value = "";
  applyAvatar(data.avatar || null);
  refreshBmi();
};

const loadProfile = async () => {
  if (!profileUsername) return;
  const res = await apiFetch("/api/profile");
  if (!res.ok) {
    setProfileMessage("个人资料加载失败", "error");
    return;
  }
  const data = await res.json();
  currentUser = { ...currentUser, ...data };
  userPill.textContent = `${data.username} (${data.role})`;
  fillProfileForm(data);
  setProfileMessage("资料已加载");
};

const saveProfile = async () => {
  if (!profileUsername) return;
  const username = profileUsername.value.trim();
  if (!username) {
    setProfileMessage("用户名不能为空", "error");
    return;
  }
  const payload = {
    username,
    full_name: profileFullname?.value.trim() || "",
    gender: profileGender?.value || "",
    level: profileLevel?.value || "",
  };
  const heightValue = profileHeight?.value.trim() ?? "";
  const weightValue = profileWeight?.value.trim() ?? "";
  const ageValue = profileAge?.value.trim() ?? "";
  payload.height_cm = heightValue === "" ? null : Number(heightValue);
  payload.weight_kg = weightValue === "" ? null : Number(weightValue);
  payload.age = ageValue === "" ? null : Number(ageValue);
  const passwordValue = profilePassword?.value.trim();
  if (passwordValue) {
    payload.password = passwordValue;
  }
  if (avatarDirty) {
    payload.avatar = avatarData || "";
  }

  const res = await apiFetch("/api/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    setProfileMessage(err.detail || "保存失败", "error");
    return;
  }
  const data = await res.json();
  if (data.access_token) {
    authToken = data.access_token;
    localStorage.setItem("authToken", authToken);
  }
  if (data.user) {
    fillProfileForm(data.user);
    currentUser = { ...currentUser, ...data.user };
    userPill.textContent = `${data.user.username} (${data.user.role})`;
  }
  setProfileMessage("资料已保存");
  refreshBmi();
};

const saveManualHistory = async () => {
  if (!manualMotion) return;
  const motionType = manualMotion.value;
  const countValue = manualCount?.value.trim() ?? "";
  if (!motionType) {
    setManualMessage("请选择运动类型", "error");
    return;
  }
  if (countValue === "" || Number.isNaN(Number(countValue))) {
    setManualMessage("请输入次数", "error");
    return;
  }
  const count = Math.max(0, Math.round(Number(countValue)));
  const durationValue = manualDuration?.value.trim() ?? "";
  const durationSeconds =
    durationValue === "" ? null : Math.max(0, Number(durationValue)) * 60;
  const payload = {
    motion_type: motionType,
    count,
    duration_seconds: durationSeconds,
    created_at: manualTime?.value || null,
    stage: manualStage?.value.trim() || null,
  };

  const res = await apiFetch("/api/history/manual", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    setManualMessage(err.detail || "同步失败", "error");
    return;
  }
  setManualMessage("已同步到历史数据");
  if (manualCount) manualCount.value = "";
  if (manualDuration) manualDuration.value = "";
  if (manualStage) manualStage.value = "";
  await loadHistory();
  await refreshPlanProgressAfterHistoryChange();
};

const updateHistory = async (id, payload) => {
  const res = await apiFetch(`/api/history/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    setManualMessage(err.detail || "更新失败", "error");
    return;
  }
  historyEditingId = null;
  await loadHistory();
  await refreshPlanProgressAfterHistoryChange();
};

const deleteHistory = async (id) => {
  if (!confirm("确定删除该记录？")) return;
  const res = await apiFetch(`/api/history/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json();
    setManualMessage(err.detail || "删除失败", "error");
    return;
  }
  historyEditingId = null;
  await loadHistory();
  await refreshPlanProgressAfterHistoryChange();
};

const getWeekdayLabel = (value) => {
  const index = Number(value);
  if (Number.isNaN(index) || index < 0 || index > 6) return "周一";
  return WEEKDAY_LABELS[index];
};

const resetPlanProgressView = (message = "暂无激活计划，请先创建或激活计划") => {
  if (planTotalRateEl) planTotalRateEl.textContent = "0%";
  if (planTotalTextEl) planTotalTextEl.textContent = "本周总完成率";
  if (planProgressFillEl) planProgressFillEl.style.width = "0%";
  if (planWeekRangeEl) planWeekRangeEl.textContent = "本周范围：--";
  if (planProgressItemsEl) {
    planProgressItemsEl.innerHTML = "";
    const empty = document.createElement("div");
    empty.className = "plan-empty";
    empty.textContent = message;
    planProgressItemsEl.appendChild(empty);
  }
};

const renderPlanDraftItems = () => {
  if (!planItemsEl) return;
  planItemsEl.innerHTML = "";
  if (!planDraftItems.length) {
    const empty = document.createElement("div");
    empty.className = "plan-empty";
    empty.textContent = "尚未添加动作目标（最多 5 项）";
    planItemsEl.appendChild(empty);
    return;
  }
  planDraftItems.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "plan-item-row";

    const motion = document.createElement("div");
    motion.className = "plan-item-motion";
    motion.textContent = item.motion_type;

    const targetWrap = document.createElement("div");
    targetWrap.className = "plan-item-target";
    const targetInput = document.createElement("input");
    targetInput.type = "number";
    targetInput.min = "1";
    targetInput.value = String(item.target_count);
    targetInput.addEventListener("change", () => {
      const value = Math.max(1, Math.round(Number(targetInput.value || 1)));
      planDraftItems[index].target_count = value;
      targetInput.value = String(value);
    });
    targetWrap.appendChild(targetInput);

    const removeBtn = document.createElement("button");
    removeBtn.className = "btn ghost small";
    removeBtn.type = "button";
    removeBtn.textContent = "移除";
    removeBtn.addEventListener("click", () => {
      planDraftItems = planDraftItems.filter((_, itemIndex) => itemIndex !== index);
      renderPlanDraftItems();
    });

    row.appendChild(motion);
    row.appendChild(targetWrap);
    row.appendChild(removeBtn);
    planItemsEl.appendChild(row);
  });
};

const getPlanById = (planId) => plansCache.find((item) => Number(item.id) === Number(planId));

const fillPlanEditorFromPlan = (plan) => {
  if (!plan) return;
  editingPlanId = plan.id;
  if (planIdInput) planIdInput.value = String(plan.id);
  if (planNameInput) planNameInput.value = plan.name || "";
  if (planWeekStartSelect) planWeekStartSelect.value = String(Number(plan.week_start || 0));
  planDraftItems = Array.isArray(plan.items)
    ? plan.items.map((item) => ({
        motion_type: item.motion_type,
        target_count: Math.max(1, Number(item.target_count || 1)),
      }))
    : [];
  renderPlanDraftItems();
};

const clearPlanEditor = () => {
  editingPlanId = null;
  if (planIdInput) planIdInput.value = "";
  if (planNameInput) planNameInput.value = "";
  if (planWeekStartSelect) planWeekStartSelect.value = "0";
  if (planItemTargetInput) planItemTargetInput.value = "";
  planDraftItems = [];
  renderPlanDraftItems();
};

const renderPlanList = () => {
  if (!planListEl) return;
  planListEl.innerHTML = "";
  if (!plansCache.length) {
    const empty = document.createElement("div");
    empty.className = "plan-empty";
    empty.textContent = "暂无计划，先创建一个本周计划。";
    planListEl.appendChild(empty);
    return;
  }

  plansCache.forEach((plan) => {
    const row = document.createElement("div");
    row.className = "plan-list-row";
    if (plan.is_active) row.classList.add("active");
    if (editingPlanId === plan.id) row.classList.add("selected");

    const info = document.createElement("div");
    info.className = "plan-list-info";

    const name = document.createElement("div");
    name.className = "plan-list-name";
    name.textContent = plan.name || "未命名计划";

    const meta = document.createElement("div");
    meta.className = "plan-list-meta";
    meta.textContent = `${getWeekdayLabel(plan.week_start)}起始 · ${plan.items?.length || 0}项动作`;

    info.appendChild(name);
    info.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "plan-list-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "btn ghost small";
    editBtn.type = "button";
    editBtn.textContent = "编辑";
    editBtn.addEventListener("click", () => {
      fillPlanEditorFromPlan(plan);
      renderPlanList();
      loadPlanProgress(plan.id);
    });
    actions.appendChild(editBtn);

    if (!plan.is_active) {
      const activateBtn = document.createElement("button");
      activateBtn.className = "btn small";
      activateBtn.type = "button";
      activateBtn.textContent = "激活";
      activateBtn.addEventListener("click", async () => {
        const res = await apiFetch(`/api/plans/${plan.id}/activate`, { method: "POST" });
        if (!res.ok) {
          const err = await res.json();
          setPlanMessage(err.detail || "激活失败", "error");
          return;
        }
        await loadPlans(false);
        setPlanMessage("已切换为激活计划");
      });
      actions.appendChild(activateBtn);
    } else {
      const activeTag = document.createElement("span");
      activeTag.className = "plan-active-tag";
      activeTag.textContent = "当前激活";
      actions.appendChild(activeTag);
    }

    row.appendChild(info);
    row.appendChild(actions);
    planListEl.appendChild(row);
  });
};

const renderPlanProgressData = (progress) => {
  const percent = Math.round(Math.max(0, Number(progress.total_completion_rate || 0)) * 100);
  if (planTotalRateEl) planTotalRateEl.textContent = `${percent}%`;
  if (planTotalTextEl) {
    planTotalTextEl.textContent = `本周总完成率（${Number(progress.total_completed_count || 0)} / ${Number(progress.total_target_count || 0)}）`;
  }
  if (planProgressFillEl) {
    planProgressFillEl.style.width = `${Math.min(percent, 100)}%`;
  }
  if (planWeekRangeEl) {
    planWeekRangeEl.textContent = `本周范围：${formatDate(progress.week_start_at)} ~ ${formatDate(progress.week_end_at)}`;
  }
  if (!planProgressItemsEl) return;
  planProgressItemsEl.innerHTML = "";
  const items = Array.isArray(progress.items) ? progress.items : [];
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "plan-empty";
    empty.textContent = "请先配置动作目标。";
    planProgressItemsEl.appendChild(empty);
    return;
  }
  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "plan-progress-row";

    const motion = document.createElement("div");
    motion.className = "plan-progress-motion";
    motion.textContent = item.motion_type;

    const done = document.createElement("div");
    done.className = "plan-progress-done";
    done.textContent = `${Number(item.completed_count || 0)} / ${Number(item.target_count || 0)}`;

    const rate = document.createElement("div");
    rate.className = "plan-progress-rate-cell";
    rate.textContent = `${Math.round(Math.max(0, Number(item.completion_rate || 0)) * 100)}%`;

    const status = document.createElement("div");
    status.className = item.achieved ? "plan-progress-ok" : "plan-progress-todo";
    status.textContent = item.achieved ? "达标" : "未达标";

    row.appendChild(motion);
    row.appendChild(done);
    row.appendChild(rate);
    row.appendChild(status);
    planProgressItemsEl.appendChild(row);
  });
};

const loadPlanProgress = async (planId) => {
  if (!planId) {
    resetPlanProgressView();
    return;
  }
  const res = await apiFetch(`/api/plans/${planId}/progress`);
  if (!res.ok) {
    resetPlanProgressView("进度加载失败");
    return;
  }
  const progress = await res.json();
  renderPlanProgressData(progress);
};

const loadPlans = async (showMessage = false) => {
  if (!planListEl) return;
  const [listRes, currentRes] = await Promise.all([
    apiFetch("/api/plans"),
    apiFetch("/api/plans/current"),
  ]);
  if (!listRes.ok || !currentRes.ok) {
    setPlanMessage("计划数据加载失败", "error");
    return;
  }

  plansCache = await listRes.json();
  const currentData = await currentRes.json();
  activePlanId = currentData?.plan?.id || plansCache.find((item) => item.is_active)?.id || null;

  if (editingPlanId && !getPlanById(editingPlanId)) {
    editingPlanId = null;
  }

  if (!editingPlanId) {
    if (activePlanId) {
      editingPlanId = activePlanId;
    } else if (plansCache.length) {
      editingPlanId = plansCache[0].id;
    }
  }

  if (editingPlanId) {
    const selectedPlan = getPlanById(editingPlanId);
    if (selectedPlan) {
      fillPlanEditorFromPlan(selectedPlan);
    }
  } else {
    clearPlanEditor();
  }

  renderPlanList();
  if (activePlanId) {
    if (currentData?.plan?.id === activePlanId && currentData?.progress) {
      renderPlanProgressData(currentData.progress);
    } else {
      await loadPlanProgress(activePlanId);
    }
  } else {
    resetPlanProgressView();
  }

  if (showMessage) {
    setPlanMessage("计划数据已刷新");
  }
};

const collectPlanPayload = () => {
  const name = planNameInput?.value.trim() || "";
  if (!name) {
    throw new Error("请输入计划名称");
  }
  if (planDraftItems.length > 5) {
    throw new Error("每个计划最多 5 个动作");
  }
  const items = planDraftItems.map((item) => ({
    motion_type: item.motion_type,
    target_count: Math.max(1, Math.round(Number(item.target_count || 1))),
  }));
  return {
    name,
    week_start: Number(planWeekStartSelect?.value || 0),
    items,
  };
};

const savePlan = async () => {
  try {
    const payload = collectPlanPayload();
    const planId = editingPlanId;
    const url = planId ? `/api/plans/${planId}` : "/api/plans";
    const method = planId ? "PUT" : "POST";
    const res = await apiFetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "保存计划失败");
    }
    const data = await res.json();
    editingPlanId = data.id;
    await loadPlans(false);
    setPlanMessage(planId ? "计划已更新" : "计划已创建并激活");
  } catch (err) {
    setPlanMessage(err.message || "保存失败", "error");
  }
};

const activateSelectedPlan = async () => {
  if (!editingPlanId) {
    setPlanMessage("请先选择一个计划", "error");
    return;
  }
  const res = await apiFetch(`/api/plans/${editingPlanId}/activate`, { method: "POST" });
  if (!res.ok) {
    const err = await res.json();
    setPlanMessage(err.detail || "激活失败", "error");
    return;
  }
  await loadPlans(false);
  setPlanMessage("已切换为激活计划");
};

const deleteSelectedPlan = async () => {
  if (!editingPlanId) {
    setPlanMessage("请先选择一个计划", "error");
    return;
  }
  if (!confirm("确定删除当前计划？")) return;
  const res = await apiFetch(`/api/plans/${editingPlanId}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json();
    setPlanMessage(err.detail || "删除失败", "error");
    return;
  }
  editingPlanId = null;
  activePlanId = null;
  await loadPlans(false);
  setPlanMessage("计划已删除");
};

const addPlanItem = () => {
  const motion = planItemMotionSelect?.value || "";
  const target = Math.round(Number(planItemTargetInput?.value || 0));
  if (!motion) {
    setPlanMessage("请选择动作类型", "error");
    return;
  }
  if (target <= 0) {
    setPlanMessage("目标次数必须大于 0", "error");
    return;
  }
  if (planDraftItems.length >= 5) {
    setPlanMessage("每个计划最多 5 个动作", "error");
    return;
  }
  if (planDraftItems.some((item) => item.motion_type === motion)) {
    setPlanMessage("同一计划中动作不能重复", "error");
    return;
  }
  planDraftItems.push({ motion_type: motion, target_count: target });
  if (planItemTargetInput) planItemTargetInput.value = "";
  renderPlanDraftItems();
  setPlanMessage("");
};

const refreshPlanProgressAfterHistoryChange = async () => {
  if (!planListEl) return;
  const tab = document.getElementById("tab-plans");
  const plansVisible = !!tab?.classList.contains("active");
  if (plansVisible) {
    await loadPlans(false);
    return;
  }
  if (activePlanId) {
    await loadPlanProgress(activePlanId);
  }
};

const setCoachStreaming = (running) => {
  coachStreaming = !!running;
  if (btnCoachSend) btnCoachSend.disabled = coachStreaming;
  if (btnCoachStop) btnCoachStop.disabled = !coachStreaming;
};

const formatRoleText = (role) => {
  if (role === "user") return "你";
  if (role === "assistant") return "AI教练";
  return "系统";
};

const createCoachMessageBubble = (message) => {
  const roleName = message.role || "assistant";
  let contentText = message.content || "";
  if (!contentText && roleName === "assistant") {
    if (message.finish_reason === "streaming") {
      contentText = "（生成中...）";
    } else if (message.finish_reason === "interrupted") {
      contentText = "[生成中断，请重试]";
    } else {
      contentText = "[暂无内容]";
    }
  }
  const item = document.createElement("div");
  item.className = `coach-msg-item ${roleName}`;
  if (message.streaming) {
    item.classList.add("streaming");
  }

  const role = document.createElement("div");
  role.className = "coach-msg-role";
  role.textContent = formatRoleText(roleName);

  const content = document.createElement("div");
  content.className = "coach-msg-content";
  content.textContent = contentText;

  const meta = document.createElement("div");
  meta.className = "coach-msg-meta";
  const reasonText = message.finish_reason ? ` · ${message.finish_reason}` : "";
  meta.textContent = `${formatTime(message.created_at || new Date())}${reasonText}`;

  item.appendChild(role);
  item.appendChild(content);
  item.appendChild(meta);
  item.dataset.messageId = String(message.id || "");
  return item;
};

const scrollCoachMessagesToBottom = () => {
  if (!coachMessageList) return;
  coachMessageList.scrollTop = coachMessageList.scrollHeight;
};

const renderCoachMessages = (messages) => {
  if (!coachMessageList) return;
  coachMessageList.innerHTML = "";
  if (!messages || !messages.length) {
    const empty = document.createElement("div");
    empty.className = "plan-empty";
    empty.textContent = "开始提问吧，我会结合你的历史训练给出建议。";
    coachMessageList.appendChild(empty);
    return;
  }
  messages.forEach((item) => {
    coachMessageList.appendChild(createCoachMessageBubble(item));
  });
  scrollCoachMessagesToBottom();
};

const updateStreamingAssistantBubble = (text) => {
  if (!coachMessageList) return;
  const streamingNode = coachMessageList.querySelector(".coach-msg-item.streaming .coach-msg-content");
  if (!streamingNode) return;
  streamingNode.textContent = text || "";
  scrollCoachMessagesToBottom();
};

const renderCoachConversationList = () => {
  if (!coachConvList) return;
  coachConvList.innerHTML = "";
  if (!coachConversations.length) {
    const empty = document.createElement("div");
    empty.className = "plan-empty";
    empty.textContent = "暂无会话，点击“新建会话”开始。";
    coachConvList.appendChild(empty);
    return;
  }

  coachConversations.forEach((conv) => {
    const row = document.createElement("div");
    row.className = "coach-conv-row";
    if (Number(conv.id) === Number(coachCurrentConversationId)) {
      row.classList.add("active");
    }

    const meta = document.createElement("div");
    meta.className = "coach-conv-meta";

    const title = document.createElement("div");
    title.className = "coach-conv-title";
    title.textContent = conv.title || "新会话";

    const time = document.createElement("div");
    time.className = "coach-conv-time";
    time.textContent = formatTime(conv.last_message_at || conv.updated_at || conv.created_at);

    meta.appendChild(title);
    meta.appendChild(time);

    const actions = document.createElement("div");
    actions.className = "plan-list-actions";

    const openBtn = document.createElement("button");
    openBtn.className = "btn ghost small";
    openBtn.type = "button";
    openBtn.textContent = "打开";
    openBtn.addEventListener("click", async () => {
      await selectCoachConversation(conv.id);
    });

    const delBtn = document.createElement("button");
    delBtn.className = "btn small";
    delBtn.type = "button";
    delBtn.textContent = "删除";
    delBtn.addEventListener("click", async () => {
      await deleteCoachConversation(conv.id);
    });

    actions.appendChild(openBtn);
    actions.appendChild(delBtn);

    row.appendChild(meta);
    row.appendChild(actions);
    coachConvList.appendChild(row);
  });
};

const loadCoachMessages = async (conversationId, silent = false) => {
  if (!conversationId) {
    renderCoachMessages([]);
    setCoachMessage("请选择或新建会话后开始聊天");
    return;
  }
  const res = await apiFetch(
    `/api/llm/conversations/${conversationId}/messages?limit=300`
  );
  if (!res.ok) {
    const err = await res.json();
    setCoachMessage(err.detail || "会话消息加载失败", "error");
    return;
  }
  const list = await res.json();
  renderCoachMessages(list || []);
  if (!silent) {
    setCoachMessage("会话已加载");
  }
};

const selectCoachConversation = async (conversationId) => {
  coachCurrentConversationId = conversationId;
  renderCoachConversationList();
  await loadCoachMessages(conversationId, false);
};

const createCoachConversation = async (autoSelect = true) => {
  const res = await apiFetch("/api/llm/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "新会话" }),
  });
  if (!res.ok) {
    const err = await res.json();
    setCoachMessage(err.detail || "新建会话失败", "error");
    return null;
  }
  const created = await res.json();
  await loadCoachConversations(false);
  if (autoSelect && created?.id) {
    await selectCoachConversation(created.id);
  }
  return created;
};

const loadCoachConversations = async (showMessage = false) => {
  if (!coachConvList) return;
  const res = await apiFetch("/api/llm/conversations?limit=100");
  if (!res.ok) {
    const err = await res.json();
    setCoachMessage(err.detail || "会话列表加载失败", "error");
    return;
  }
  coachConversations = await res.json();
  if (
    coachCurrentConversationId &&
    !coachConversations.some((item) => Number(item.id) === Number(coachCurrentConversationId))
  ) {
    coachCurrentConversationId = null;
  }
  if (!coachCurrentConversationId && coachConversations.length) {
    coachCurrentConversationId = coachConversations[0].id;
  }
  renderCoachConversationList();
  if (coachCurrentConversationId) {
    await loadCoachMessages(coachCurrentConversationId, true);
  } else {
    renderCoachMessages([]);
    setCoachMessage("暂无会话，点击“新建会话”开始。");
  }
  if (showMessage) {
    setCoachMessage("会话列表已刷新");
  }
};

const deleteCoachConversation = async (conversationId) => {
  if (!confirm("确定删除该会话及全部聊天记录？")) return;
  const res = await apiFetch(`/api/llm/conversations/${conversationId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const err = await res.json();
    setCoachMessage(err.detail || "删除会话失败", "error");
    return;
  }
  if (Number(coachCurrentConversationId) === Number(conversationId)) {
    coachCurrentConversationId = null;
  }
  await loadCoachConversations(false);
  setCoachMessage("会话已删除");
};

const stopCoachStream = () => {
  if (coachStreamController) {
    coachStreamController.abort();
    coachStreamController = null;
  }
};

const parseSSEEventBlock = (block) => {
  const lines = block.split("\n");
  let event = "message";
  const dataLines = [];
  lines.forEach((raw) => {
    const line = raw.trimEnd();
    if (!line) return;
    if (line.startsWith("event:")) {
      event = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trim());
    }
  });
  const joined = dataLines.join("\n");
  let data = {};
  if (joined) {
    try {
      data = JSON.parse(joined);
    } catch {
      data = { text: joined };
    }
  }
  return { event, data };
};

const sendCoachMessage = async () => {
  const text = coachInput?.value.trim() || "";
  if (!text) {
    setCoachMessage("请输入问题", "error");
    return;
  }
  if (coachStreaming) {
    setCoachMessage("正在生成，请稍后或先停止当前回复", "error");
    return;
  }

  if (!coachCurrentConversationId) {
    const created = await createCoachConversation(true);
    if (!created?.id) return;
  }

  if (!coachMessageList) return;
  const userBubble = createCoachMessageBubble({
    role: "user",
    content: text,
    created_at: new Date(),
  });
  coachMessageList.appendChild(userBubble);
  const assistantBubble = createCoachMessageBubble({
    role: "assistant",
    content: "",
    created_at: new Date(),
    streaming: true,
  });
  coachMessageList.appendChild(assistantBubble);
  scrollCoachMessagesToBottom();

  if (coachInput) coachInput.value = "";
  setCoachStreaming(true);
  setCoachMessage("AI 正在分析你的训练数据...");

  const controller = new AbortController();
  coachStreamController = controller;
  let assistantText = "";
  let doneReceived = false;

  try {
    const res = await apiFetch("/api/llm/chat/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversation_id: coachCurrentConversationId,
        message: text,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "模型请求失败");
    }
    if (!res.body) {
      throw new Error("未收到流式响应");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";
    const handleSSEBlock = (part) => {
      const { event, data } = parseSSEEventBlock(part);
      if (event === "token") {
        assistantText += data.delta || "";
        updateStreamingAssistantBubble(assistantText);
      } else if (event === "error") {
        throw new Error(data.message || "模型返回错误");
      } else if (event === "done") {
        doneReceived = true;
        if (typeof data.final_text === "string" && data.final_text.trim()) {
          assistantText = data.final_text;
          updateStreamingAssistantBubble(assistantText);
        }
        const reason = data.finish_reason ? `（${data.finish_reason}）` : "";
        setCoachMessage(`回复完成${reason}`);
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        buffer += decoder.decode();
        break;
      }
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";
      for (const part of parts) {
        handleSSEBlock(part);
      }
    }

    if (buffer.trim()) {
      const tailParts = buffer.split("\n\n");
      tailParts.forEach((part) => {
        if (part.trim()) handleSSEBlock(part);
      });
    }

    if (!doneReceived) {
      setCoachMessage("流式响应结束");
    }
  } catch (err) {
    if (err?.name === "AbortError") {
      setCoachMessage("已停止生成");
      if (!assistantText.trim()) {
        assistantText = "[生成已中断]";
      }
      updateStreamingAssistantBubble(assistantText);
    } else {
      setCoachMessage(err.message || "请求失败", "error");
      if (!assistantText.trim()) {
        assistantText = `[请求失败] ${err.message || "未知错误"}`;
      }
      updateStreamingAssistantBubble(assistantText);
    }
  } finally {
    const node = coachMessageList.querySelector(".coach-msg-item.streaming");
    node?.classList.remove("streaming");
    coachStreamController = null;
    setCoachStreaming(false);
    if (coachCurrentConversationId) {
      await loadCoachMessages(coachCurrentConversationId, true);
    }
    await loadCoachConversations(false);
  }
};

const normalizeAvatarSrc = (avatar) => {
  if (!avatar || typeof avatar !== "string") return "";
  const raw = avatar.trim();
  if (!raw) return "";
  if (
    raw.startsWith("data:image") ||
    raw.startsWith("http://") ||
    raw.startsWith("https://") ||
    raw.startsWith("blob:")
  ) {
    return raw;
  }
  const base64Like = /^[A-Za-z0-9+/=\r\n]+$/.test(raw) && raw.length > 80;
  if (base64Like) {
    return `data:image/png;base64,${raw.replace(/\s+/g, "")}`;
  }
  return raw;
};

const renderAvatar = (container, avatar, username = "") => {
  const fallback = (username || "用户").trim().slice(0, 1) || "U";
  container.textContent = fallback;
  const src = normalizeAvatarSrc(avatar);
  if (!src) return;
  const img = document.createElement("img");
  img.src = src;
  img.alt = "avatar";
  img.onerror = () => {
    container.textContent = fallback;
  };
  container.textContent = "";
  container.appendChild(img);
};

const noticeStatusText = (status) => {
  if (status === "published") return "已发布";
  if (status === "recalled") return "已撤回";
  return "草稿";
};

const setNoticeFilter = (filter) => {
  noticeFilter = filter === "unread" ? "unread" : "all";
  noticeFilterAll?.classList.toggle("active", noticeFilter === "all");
  noticeFilterUnread?.classList.toggle("active", noticeFilter === "unread");
};

const setNoticeMode = (mode) => {
  const resolved = mode === "manage" ? "manage" : "inbox";
  noticeMode = resolved;
  noticeModeInbox?.classList.toggle("active", resolved === "inbox");
  noticeModeManage?.classList.toggle("active", resolved === "manage");
  noticePanelInbox?.classList.toggle("hidden", resolved !== "inbox");
  noticePanelManage?.classList.toggle("hidden", resolved !== "manage");
};

const updateNoticeBadge = () => {
  if (!noticeBadge) return;
  noticeBadge.textContent = String(noticeUnreadCount);
  noticeBadge.classList.toggle("hidden", noticeUnreadCount <= 0);
};

const openNoticeDrawer = () => {
  noticeBackdrop?.classList.remove("hidden");
  noticeDrawer?.classList.remove("hidden");
};

const closeNoticeDrawer = () => {
  noticeBackdrop?.classList.add("hidden");
  noticeDrawer?.classList.add("hidden");
};

const clearNoticeForm = () => {
  noticeEditingId = null;
  if (noticeTitleInput) noticeTitleInput.value = "";
  if (noticeContentInput) noticeContentInput.value = "";
  setNoticeAdminMessage("");
};

const renderNoticeList = () => {
  if (!noticeList) return;
  noticeList.innerHTML = "";
  const items =
    noticeFilter === "unread"
      ? announcements.filter((item) => !item.read_by_me)
      : announcements;
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "community-empty";
    empty.textContent =
      noticeFilter === "unread" ? "暂无未读公告" : "暂无公告";
    noticeList.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = `notice-card ${item.read_by_me ? "" : "unread"}`.trim();

    const head = document.createElement("div");
    head.className = "notice-card-head";
    const left = document.createElement("div");
    const title = document.createElement("div");
    title.className = "notice-title";
    title.textContent = item.title;
    const time = document.createElement("div");
    time.className = "notice-time";
    time.textContent = formatTime(item.published_at || item.updated_at || item.created_at);
    left.appendChild(title);
    left.appendChild(time);
    const state = document.createElement("div");
    state.className = "notice-state";
    state.textContent = item.read_by_me ? "已读" : "未读";
    head.appendChild(left);
    head.appendChild(state);
    card.appendChild(head);

    const content = document.createElement("div");
    content.className = "notice-content";
    content.textContent = item.content;
    card.appendChild(content);

    const actions = document.createElement("div");
    actions.className = "notice-actions";
    if (!item.read_by_me) {
      const markReadBtn = document.createElement("button");
      markReadBtn.className = "btn ghost small";
      markReadBtn.textContent = "标记已读";
      markReadBtn.addEventListener("click", async () => {
        await markAnnouncementRead(item.id);
      });
      actions.appendChild(markReadBtn);
    }
    card.appendChild(actions);

    noticeList.appendChild(card);
  });
};

const renderManageNoticeList = () => {
  if (!noticeManageList) return;
  noticeManageList.innerHTML = "";
  if (!manageAnnouncements.length) {
    const empty = document.createElement("div");
    empty.className = "community-empty";
    empty.textContent = "暂无公告，先创建一条草稿。";
    noticeManageList.appendChild(empty);
    return;
  }

  manageAnnouncements.forEach((item) => {
    const card = document.createElement("div");
    card.className = "notice-card";
    const head = document.createElement("div");
    head.className = "notice-card-head";
    const left = document.createElement("div");
    const title = document.createElement("div");
    title.className = "notice-title";
    title.textContent = item.title;
    const time = document.createElement("div");
    time.className = "notice-time";
    const statusText = noticeStatusText(item.status);
    const statusTime = formatTime(item.updated_at || item.created_at);
    time.textContent = `${statusText} · ${statusTime}`;
    left.appendChild(title);
    left.appendChild(time);
    head.appendChild(left);
    card.appendChild(head);

    const content = document.createElement("div");
    content.className = "notice-content";
    content.textContent = item.content;
    card.appendChild(content);

    const actions = document.createElement("div");
    actions.className = "notice-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "btn ghost small";
    editBtn.textContent = "编辑";
    editBtn.addEventListener("click", () => {
      noticeEditingId = item.id;
      if (noticeTitleInput) noticeTitleInput.value = item.title || "";
      if (noticeContentInput) noticeContentInput.value = item.content || "";
      setNoticeAdminMessage(`正在编辑 #${item.id}`);
      noticeTitleInput?.focus();
    });
    actions.appendChild(editBtn);

    if (item.status !== "published") {
      const publishBtn = document.createElement("button");
      publishBtn.className = "btn small";
      publishBtn.textContent = "发布";
      publishBtn.addEventListener("click", async () => {
        await publishAnnouncement(item.id);
      });
      actions.appendChild(publishBtn);
    }

    if (item.status === "published") {
      const recallBtn = document.createElement("button");
      recallBtn.className = "btn ghost small";
      recallBtn.textContent = "撤回";
      recallBtn.addEventListener("click", async () => {
        await recallAnnouncement(item.id);
      });
      actions.appendChild(recallBtn);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn small";
    deleteBtn.textContent = "删除";
    deleteBtn.addEventListener("click", async () => {
      await deleteAnnouncement(item.id);
    });
    actions.appendChild(deleteBtn);
    card.appendChild(actions);

    noticeManageList.appendChild(card);
  });
};

const loadAnnouncementUnreadCount = async () => {
  const res = await apiFetch("/api/announcements/unread-count");
  if (!res.ok) return;
  const data = await res.json();
  noticeUnreadCount = Number(data.unread_count || 0);
  updateNoticeBadge();
};

const loadAnnouncementsInbox = async () => {
  const res = await apiFetch("/api/announcements");
  if (!res.ok) {
    const err = await res.json();
    setNoticeMessage(err.detail || "公告加载失败", "error");
    return;
  }
  announcements = await res.json();
  renderNoticeList();
  setNoticeMessage("");
};

const loadAnnouncementsManage = async () => {
  if (currentUser?.role !== "admin") {
    manageAnnouncements = [];
    renderManageNoticeList();
    return;
  }
  const res = await apiFetch("/api/announcements?manage=true");
  if (!res.ok) {
    const err = await res.json();
    setNoticeAdminMessage(err.detail || "管理公告加载失败", "error");
    return;
  }
  manageAnnouncements = await res.json();
  renderManageNoticeList();
  setNoticeAdminMessage("");
};

const refreshAnnouncements = async () => {
  await Promise.all([
    loadAnnouncementUnreadCount(),
    loadAnnouncementsInbox(),
    loadAnnouncementsManage(),
  ]);
};

const markAnnouncementRead = async (announcementId) => {
  const res = await apiFetch(`/api/announcements/${announcementId}/read`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json();
    setNoticeMessage(err.detail || "标记已读失败", "error");
    return;
  }
  announcements = announcements.map((item) =>
    item.id === announcementId ? { ...item, read_by_me: true } : item
  );
  renderNoticeList();
  await loadAnnouncementUnreadCount();
};

const upsertAnnouncement = async (publish = false) => {
  const title = noticeTitleInput?.value.trim() || "";
  const content = noticeContentInput?.value.trim() || "";
  if (!title) {
    setNoticeAdminMessage("请输入公告标题", "error");
    return;
  }
  if (!content) {
    setNoticeAdminMessage("请输入公告内容", "error");
    return;
  }

  let announcementId = noticeEditingId;
  const payload = { title, content };
  let res;
  if (announcementId) {
    res = await apiFetch(`/api/announcements/${announcementId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } else {
    res = await apiFetch("/api/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  }

  if (!res.ok) {
    const err = await res.json();
    setNoticeAdminMessage(err.detail || "保存失败", "error");
    return;
  }
  const saved = await res.json();
  announcementId = saved.id;

  if (publish && announcementId) {
    const publishRes = await apiFetch(`/api/announcements/${announcementId}/publish`, {
      method: "POST",
    });
    if (!publishRes.ok) {
      const err = await publishRes.json();
      setNoticeAdminMessage(err.detail || "发布失败", "error");
      await refreshAnnouncements();
      return;
    }
  }

  clearNoticeForm();
  setNoticeAdminMessage(publish ? "已发布" : "草稿已保存");
  await refreshAnnouncements();
};

const publishAnnouncement = async (announcementId) => {
  const res = await apiFetch(`/api/announcements/${announcementId}/publish`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json();
    setNoticeAdminMessage(err.detail || "发布失败", "error");
    return;
  }
  setNoticeAdminMessage("公告已发布");
  await refreshAnnouncements();
};

const recallAnnouncement = async (announcementId) => {
  const res = await apiFetch(`/api/announcements/${announcementId}/recall`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json();
    setNoticeAdminMessage(err.detail || "撤回失败", "error");
    return;
  }
  setNoticeAdminMessage("公告已撤回");
  await refreshAnnouncements();
};

const deleteAnnouncement = async (announcementId) => {
  if (!confirm("确定删除该公告？")) return;
  const res = await apiFetch(`/api/announcements/${announcementId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const err = await res.json();
    setNoticeAdminMessage(err.detail || "删除失败", "error");
    return;
  }
  if (noticeEditingId === announcementId) {
    clearNoticeForm();
  }
  setNoticeAdminMessage("公告已删除");
  await refreshAnnouncements();
};

const loadCommunityHistoryOptions = async () => {
  if (!communityHistorySelect) return;
  const selected = communityHistorySelect.value;
  const res = await apiFetch("/api/history?limit=100");
  if (!res.ok) return;
  const list = await res.json();
  communityHistorySelect.innerHTML = "";
  const first = document.createElement("option");
  first.value = "";
  first.textContent = "不关联";
  communityHistorySelect.appendChild(first);
  list.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = String(item.id);
    const timeText = formatDate(item.created_at);
    opt.textContent = `${timeText} · ${item.motion_type} · ${item.count ?? 0}次`;
    communityHistorySelect.appendChild(opt);
  });
  if (selected) {
    communityHistorySelect.value = selected;
  }
};

const renderCommunityFeed = () => {
  if (!communityFeed) return;
  communityFeed.innerHTML = "";
  const posts =
    communityFilter === "mine"
      ? communityPosts.filter((item) => item.user_id === currentUser?.id)
      : communityPosts;
  if (!posts.length) {
    const empty = document.createElement("div");
    empty.className = "community-empty";
    empty.textContent =
      communityFilter === "mine"
        ? "你还没有发布动态，先去分享一条训练记录吧。"
        : "暂无动态，发布第一条训练分享吧。";
    communityFeed.appendChild(empty);
    return;
  }

  posts.forEach((post) => {
    const card = document.createElement("div");
    card.className = "post-card";

    const head = document.createElement("div");
    head.className = "post-head";
    const userWrap = document.createElement("div");
    userWrap.className = "post-user";
    const avatar = document.createElement("div");
    avatar.className = "post-avatar";
    renderAvatar(avatar, post.user_avatar, post.username);
    const meta = document.createElement("div");
    meta.className = "post-meta";
    const name = document.createElement("div");
    name.className = "post-name";
    name.textContent = post.username;
    const time = document.createElement("div");
    time.className = "post-time";
    time.textContent = formatTime(post.created_at);
    meta.appendChild(name);
    meta.appendChild(time);
    userWrap.appendChild(avatar);
    userWrap.appendChild(meta);
    head.appendChild(userWrap);
    if (post.can_delete) {
      const btnDelete = document.createElement("button");
      btnDelete.className = "btn ghost small";
      btnDelete.textContent = "删除";
      btnDelete.addEventListener("click", async () => {
        await deleteCommunityPost(post.id);
      });
      head.appendChild(btnDelete);
    }
    card.appendChild(head);

    if (post.content) {
      const content = document.createElement("div");
      content.className = "post-content";
      content.textContent = post.content;
      card.appendChild(content);
    }

    if (post.shared_motion_type) {
      const share = document.createElement("div");
      share.className = "post-share";
      const entries = [
        ["动作", post.shared_motion_type],
        ["次数", `${post.shared_count ?? 0}次`],
        ["耗时", formatDuration(post.shared_duration_seconds)],
        ["训练日期", formatTime(post.shared_created_at)],
      ];
      entries.forEach(([label, value]) => {
        const item = document.createElement("div");
        item.className = "post-share-item";
        const l = document.createElement("div");
        l.className = "post-share-label";
        l.textContent = label;
        const v = document.createElement("div");
        v.className = "post-share-value";
        v.textContent = value;
        item.appendChild(l);
        item.appendChild(v);
        share.appendChild(item);
      });
      card.appendChild(share);
    }

    const actions = document.createElement("div");
    actions.className = "post-actions";
    const btnLike = document.createElement("button");
    btnLike.className = `btn small ${post.liked_by_me ? "primary" : "ghost"}`;
    btnLike.textContent = `点赞 ${post.like_count}`;
    btnLike.addEventListener("click", async () => {
      await toggleCommunityLike(post.id);
    });
    actions.appendChild(btnLike);
    card.appendChild(actions);

    const comments = document.createElement("div");
    comments.className = "post-comments";
    const allComments = post.comments || [];
    const shownCount = commentVisibleMap[post.id] ?? Math.min(COMMENT_PAGE_SIZE, allComments.length);
    commentVisibleMap[post.id] = shownCount;

    allComments.slice(0, shownCount).forEach((comment) => {
      const row = document.createElement("div");
      row.className = "comment-row";

      const cAvatar = document.createElement("div");
      cAvatar.className = "post-avatar comment-avatar";
      renderAvatar(cAvatar, comment.user_avatar, comment.username);

      const contentWrap = document.createElement("div");
      contentWrap.className = "comment-content";
      const metaRow = document.createElement("div");
      metaRow.className = "comment-meta";
      const author = document.createElement("div");
      author.className = "comment-author";
      author.textContent = comment.username;
      const cTime = document.createElement("div");
      cTime.className = "comment-time";
      cTime.textContent = formatTime(comment.created_at);
      const text = document.createElement("div");
      text.className = "comment-text";
      text.textContent = comment.content;
      metaRow.appendChild(author);
      metaRow.appendChild(cTime);
      contentWrap.appendChild(metaRow);
      contentWrap.appendChild(text);
      row.appendChild(cAvatar);
      row.appendChild(contentWrap);
      if (comment.can_delete) {
        const del = document.createElement("button");
        del.className = "btn ghost small";
        del.textContent = "删";
        del.addEventListener("click", async () => {
          await deleteCommunityComment(comment.id);
        });
        row.appendChild(del);
      }
      comments.appendChild(row);
    });

    if (allComments.length > shownCount) {
      const moreWrap = document.createElement("div");
      moreWrap.className = "comment-more-wrap";
      const moreBtn = document.createElement("button");
      moreBtn.className = "btn ghost small comment-more";
      moreBtn.type = "button";
      moreBtn.textContent = `查看更多评论 (${shownCount}/${allComments.length})`;
      moreBtn.addEventListener("click", () => {
        commentVisibleMap[post.id] = Math.min(
          allComments.length,
          shownCount + COMMENT_PAGE_SIZE
        );
        renderCommunityFeed();
      });
      moreWrap.appendChild(moreBtn);
      comments.appendChild(moreWrap);
    } else if (allComments.length > COMMENT_PAGE_SIZE) {
      const collapseWrap = document.createElement("div");
      collapseWrap.className = "comment-more-wrap";
      const collapseBtn = document.createElement("button");
      collapseBtn.className = "btn ghost small comment-more";
      collapseBtn.type = "button";
      collapseBtn.textContent = "收起评论";
      collapseBtn.addEventListener("click", () => {
        commentVisibleMap[post.id] = COMMENT_PAGE_SIZE;
        renderCommunityFeed();
      });
      collapseWrap.appendChild(collapseBtn);
      comments.appendChild(collapseWrap);
    }

    const compose = document.createElement("div");
    compose.className = "comment-compose";
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "写评论...";
    const send = document.createElement("button");
    send.className = "btn small";
    send.textContent = "发送";
    send.addEventListener("click", async () => {
      await createCommunityComment(post.id, input.value);
      input.value = "";
    });
    compose.appendChild(input);
    compose.appendChild(send);
    comments.appendChild(compose);

    card.appendChild(comments);
    communityFeed.appendChild(card);
  });
};

const loadCommunityPosts = async () => {
  const res = await apiFetch("/api/community/posts?limit=30");
  if (!res.ok) {
    setCommunityMessage("社区动态加载失败", "error");
    return;
  }
  communityPosts = await res.json();
  const nextVisible = {};
  communityPosts.forEach((post) => {
    const total = (post.comments || []).length;
    const prev = commentVisibleMap[post.id];
    if (typeof prev === "number") {
      nextVisible[post.id] = Math.min(Math.max(prev, COMMENT_PAGE_SIZE), total);
    } else {
      nextVisible[post.id] = Math.min(COMMENT_PAGE_SIZE, total);
    }
  });
  commentVisibleMap = nextVisible;
  renderCommunityFeed();
};

const loadCommunity = async () => {
  setCommunityFilter(communityFilter);
  updateCommunityContentCount();
  await Promise.all([loadCommunityPosts(), loadCommunityHistoryOptions()]);
};

const createCommunityPost = async () => {
  const content = communityContent?.value.trim() || "";
  const historyValue = communityHistorySelect?.value || "";
  const payload = {
    content: content || null,
    history_id: historyValue ? Number(historyValue) : null,
  };
  const res = await apiFetch("/api/community/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    setCommunityMessage(err.detail || "发布失败", "error");
    return;
  }
  if (communityContent) communityContent.value = "";
  if (communityHistorySelect) communityHistorySelect.value = "";
  updateCommunityContentCount();
  setCommunityMessage("发布成功");
  await loadCommunityPosts();
};

const toggleCommunityLike = async (postId) => {
  const res = await apiFetch(`/api/community/posts/${postId}/like`, { method: "POST" });
  if (!res.ok) {
    const err = await res.json();
    setCommunityMessage(err.detail || "点赞失败", "error");
    return;
  }
  await loadCommunityPosts();
};

const createCommunityComment = async (postId, text) => {
  const content = (text || "").trim();
  if (!content) return;
  const res = await apiFetch(`/api/community/posts/${postId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) {
    const err = await res.json();
    setCommunityMessage(err.detail || "评论失败", "error");
    return;
  }
  await loadCommunityPosts();
};

const deleteCommunityPost = async (postId) => {
  if (!confirm("确定删除这条动态？")) return;
  const res = await apiFetch(`/api/community/posts/${postId}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json();
    setCommunityMessage(err.detail || "删除失败", "error");
    return;
  }
  await loadCommunityPosts();
};

const deleteCommunityComment = async (commentId) => {
  const res = await apiFetch(`/api/community/comments/${commentId}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json();
    setCommunityMessage(err.detail || "删除评论失败", "error");
    return;
  }
  await loadCommunityPosts();
};

const resetTiming = () => {
  sessionElapsedMs = 0;
  sessionRunning = false;
  sessionStartAt = null;
  sessionHasBegun = false;
};

const startTiming = () => {
  if (!sessionRunning) {
    sessionRunning = true;
    sessionStartAt = performance.now();
  }
};

const pauseTiming = () => {
  if (sessionRunning && sessionStartAt !== null) {
    sessionElapsedMs += performance.now() - sessionStartAt;
  }
  sessionRunning = false;
  sessionStartAt = null;
};

const getDurationSeconds = () => {
  let total = sessionElapsedMs;
  if (sessionRunning && sessionStartAt !== null) {
    total += performance.now() - sessionStartAt;
  }
  return Math.max(0, Math.round(total / 1000));
};

const fetchOptions = async () => {
  const [modelsRes, motionsRes] = await Promise.all([
    apiFetch("/api/models"),
    apiFetch("/api/motions"),
  ]);
  if (!modelsRes.ok || !motionsRes.ok) {
    return;
  }
  const modelsData = await modelsRes.json();
  const motionsData = await motionsRes.json();

  modelSelect.innerHTML = "";
  modelsData.models.forEach((name) => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    modelSelect.appendChild(opt);
  });

  motionsCache = motionsData.motions || [];
  fillMotionSelect(motionSelect, motionsCache);
  fillMotionSelect(manualMotion, motionsCache);
  fillMotionSelect(planItemMotionSelect, motionsCache);
};

const createSession = async () => {
  const payload = {
    model_name: modelSelect.value,
    motion_type: motionSelect.value,
  };
  const res = await apiFetch("/api/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "初始化失败");
  }
  const data = await res.json();
  sessionId = data.session_id;
  setStatus("已连接");
  log(`模型已初始化: ${payload.model_name} / ${payload.motion_type}`);
  return sessionId;
};

const ensureSession = async () => {
  if (!sessionId) {
    await createSession();
  }
};

const stopFrameLoop = () => {
  if (frameTimer) {
    clearInterval(frameTimer);
    frameTimer = null;
  }
};

const stopAll = () => {
  stopFrameLoop();
  pauseTiming();
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }
  inputVideo.pause();
  inputVideo.srcObject = null;
  inputVideo.src = "";
  if (lastInputUrl) {
    URL.revokeObjectURL(lastInputUrl);
    lastInputUrl = null;
  }
  inputImage.src = "";
  setInputMode("none");
  inputSource.textContent = "未启用";
  lastSource = "未启用";
  setOutputMode("none");
  resetTiming();
  isPaused = false;
  btnStop.textContent = "停止";
  currentAngle = null;
  currentStage = null;
  currentCountDisplay = null;
  statAngle.textContent = "--";
  statCount.textContent = "--";
  statStage.textContent = "--";
  log("已停止输入");
};

const captureFrame = async () => {
  if (!inputVideo.videoWidth || !inputVideo.videoHeight) return;
  if (sending) return;
  sending = true;

  canvas.width = inputVideo.videoWidth;
  canvas.height = inputVideo.videoHeight;
  ctx.drawImage(inputVideo, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85)
  );
  if (!blob) {
    sending = false;
    return;
  }
  const inputUrl = URL.createObjectURL(blob);

  const form = new FormData();
  form.append("session_id", sessionId);
  form.append("source", lastSource);
  form.append("image", blob, "frame.jpg");

  try {
    const res = await apiFetch("/api/infer", { method: "POST", body: form });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "推理失败");
    }
    const data = await res.json();
    if (data.image) {
      outputImage.src = `data:image/jpeg;base64,${data.image}`;
      setOutputMode("image");
    }
    if (lastInputUrl) {
      URL.revokeObjectURL(lastInputUrl);
    }
    lastInputUrl = inputUrl;
    inputImage.src = inputUrl;
    setInputMode("image");
    currentAngle = data.angle;
    currentStage = data.stage || null;
    currentCountDisplay = data.count_display !== null ? data.count_display : null;
    statAngle.textContent = data.angle !== null ? data.angle.toFixed(2) : "--";
    statCount.textContent =
      data.count_display !== null ? data.count_display : "--";
    statStage.textContent = data.stage || "--";
    sessionHasBegun = true;
    startTiming();
  } catch (err) {
    URL.revokeObjectURL(inputUrl);
    setStatus("推理异常", "error");
    log(err.message);
  } finally {
    sending = false;
  }
};

const startFrameLoop = () => {
  stopFrameLoop();
  frameTimer = setInterval(captureFrame, 200);
};

const pauseRecognition = () => {
  if (!frameTimer && !stream && !inputVideo.src) return;
  stopFrameLoop();
  inputVideo.pause();
  pauseTiming();
  isPaused = true;
  btnStop.textContent = "继续";
  setStatus("已暂停");
  log("已暂停");
};

const resumeRecognition = async () => {
  if (lastSource === "未启用") return;
  try {
    if (lastSource === "camera") {
      if (!stream) {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        inputVideo.srcObject = stream;
      }
    }
    if (inputVideo.src || inputVideo.srcObject) {
      await inputVideo.play();
    }
    startFrameLoop();
    isPaused = false;
    btnStop.textContent = "停止";
    setStatus("识别中");
    log("已继续");
  } catch (err) {
    setStatus("恢复失败", "error");
    log(err.message || "恢复失败");
  }
};

const loadUsers = async () => {
  if (!currentUser || currentUser.role !== "admin") return;
  const res = await apiFetch("/api/users");
  if (!res.ok) {
    setUserMessage("用户列表加载失败", "error");
    return;
  }
  const users = await res.json();
  userList.innerHTML = "";
  setUserMessage("用户列表已更新");
  users.forEach((user) => {
    const row = document.createElement("div");
    row.className = "user-row";
    const name = document.createElement("span");
    name.textContent = user.username;
    const full = document.createElement("span");
    full.textContent = user.full_name || "-";
    full.className = "muted";
    const role = document.createElement("span");
    role.textContent = user.role;
    const active = document.createElement("span");
    active.textContent = user.is_active ? "启用" : "禁用";
    active.className = user.is_active ? "" : "muted";
    const actions = document.createElement("div");
    actions.className = "user-actions";
    const btnEdit = document.createElement("button");
    btnEdit.className = "btn ghost";
    btnEdit.textContent = "编辑";
    btnEdit.addEventListener("click", () => fillUserForm(user));
    const btnDelete = document.createElement("button");
    btnDelete.className = "btn";
    btnDelete.textContent = "删除";
    btnDelete.addEventListener("click", () => deleteUser(user.id));
    actions.appendChild(btnEdit);
    actions.appendChild(btnDelete);

    row.appendChild(name);
    row.appendChild(full);
    row.appendChild(role);
    row.appendChild(active);
    row.appendChild(actions);
    userList.appendChild(row);
  });
};

const clearUserForm = () => {
  userIdInput.value = "";
  userUsername.value = "";
  userFullname.value = "";
  userRole.value = "user";
  userPassword.value = "";
  userActive.value = "true";
};

const fillUserForm = (user) => {
  userIdInput.value = user.id;
  userUsername.value = user.username;
  userFullname.value = user.full_name || "";
  userRole.value = user.role;
  userPassword.value = "";
  userActive.value = user.is_active ? "true" : "false";
};

const saveUser = async () => {
  const payload = {
    username: userUsername.value.trim(),
    full_name: userFullname.value.trim() || null,
    role: userRole.value,
    is_active: userActive.value === "true",
  };
  const password = userPassword.value.trim();

  if (!payload.username) {
    setUserMessage("用户名不能为空", "error");
    return;
  }

  if (!userIdInput.value && !password) {
    setUserMessage("新增用户需要设置密码", "error");
    return;
  }

  if (password) {
    payload.password = password;
  }

  if (userIdInput.value) {
    const res = await apiFetch(`/api/users/${userIdInput.value}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      setUserMessage(err.detail || "更新失败", "error");
      return;
    }
    setUserMessage("用户已更新");
  } else {
    const res = await apiFetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      setUserMessage(err.detail || "创建失败", "error");
      return;
    }
    setUserMessage("用户已创建");
  }

  clearUserForm();
  await loadUsers();
};

const deleteUser = async (id) => {
  if (!confirm("确定删除该用户？")) return;
  const res = await apiFetch(`/api/users/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json();
    setUserMessage(err.detail || "删除失败", "error");
    return;
  }
  setUserMessage("用户已删除");
  await loadUsers();
};

const initCharts = () => {
  if (chartsReady) return;
  if (!window.echarts) return;
  if (chartTrendEl && !trendChart) {
    trendChart = echarts.init(chartTrendEl);
  }
  if (chartHeatmapEl && !heatmapChart) {
    heatmapChart = echarts.init(chartHeatmapEl);
  }
  if (chartCaloriesEl && !calorieChart) {
    calorieChart = echarts.init(chartCaloriesEl);
  }
  window.addEventListener("resize", () => {
    trendChart?.resize();
    heatmapChart?.resize();
    calorieChart?.resize();
  });
  chartsReady = true;
};

const renderTrend = () => {
  if (!trendChart) return;
  const slice = historyDaily.slice(-trendRange);
  const labels = slice.map((item) => item.date.slice(5));
  const values = slice.map((item) => item.total);
  if (values.length === 0) {
    trendChart.clear();
    trendChart.setOption({
      title: {
        text: "暂无数据",
        left: "center",
        top: "center",
        textStyle: { color: "#9aa9bd", fontSize: 14, fontWeight: "normal" },
      },
    });
    return;
  }
  trendChart.setOption({
    grid: { left: 48, right: 28, top: 30, bottom: 36, containLabel: true },
    xAxis: {
      type: "category",
      data: labels,
      boundaryGap: false,
      axisLabel: { color: "#9aa9bd", margin: 12 },
      axisLine: { lineStyle: { color: "rgba(255,255,255,0.1)" } },
      axisTick: { alignWithLabel: true },
    },
    yAxis: {
      type: "value",
      axisLabel: { color: "#9aa9bd" },
      splitLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } },
    },
    tooltip: { trigger: "axis" },
    series: [
      {
        type: "line",
        data: values,
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        lineStyle: { color: "#2bd1c9", width: 2 },
        areaStyle: { color: "rgba(43, 209, 201, 0.18)" },
      },
    ],
  });
  trendChart.resize();
};

const renderHeatmap = () => {
  if (!heatmapChart) return;
  const data = historyHeatmap.map((item) => [item.date, item.total]);
  if (data.length === 0) {
    heatmapChart.clear();
    heatmapChart.setOption({
      title: {
        text: "暂无数据",
        left: "center",
        top: "center",
        textStyle: { color: "#9aa9bd", fontSize: 14, fontWeight: "normal" },
      },
    });
    return;
  }
  const values = data.map((item) => item[1]);
  const maxValue = Math.max(...values, 1);
  const startDate = data[0][0];
  const endDate = data[data.length - 1][0];
  heatmapChart.setOption({
    tooltip: {
      position: "top",
      formatter: (params) => `${params.value[0]}：${params.value[1]} 次`,
    },
    visualMap: {
      min: 0,
      max: maxValue,
      type: "piecewise",
      orient: "horizontal",
      left: "center",
      bottom: 6,
      textStyle: { color: "#9aa9bd" },
    },
    calendar: {
      range: [startDate, endDate],
      left: 40,
      right: 40,
      top: 36,
      bottom: 30,
      cellSize: [16, 16],
      itemStyle: { borderColor: "rgba(255,255,255,0.08)" },
      splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } },
      dayLabel: { color: "#9aa9bd" },
      monthLabel: { color: "#9aa9bd" },
      yearLabel: { show: false },
    },
    series: [
      {
        type: "heatmap",
        coordinateSystem: "calendar",
        data,
      },
    ],
  });
  heatmapChart.resize();
};

const renderCalories = () => {
  if (!calorieChart) return;
  const names = historyCalories.by_motion.map((item) => item.motion_type);
  const values = historyCalories.by_motion.map((item) => item.total);
  if (calorieTotalEl) {
    calorieTotalEl.textContent = `${historyCalories.total.toFixed(1)} kcal`;
  }
  if (names.length === 0) {
    calorieChart.clear();
    calorieChart.setOption({
      title: {
        text: "暂无数据",
        left: "center",
        top: "center",
        textStyle: { color: "#9aa9bd", fontSize: 14, fontWeight: "normal" },
      },
    });
    return;
  }
  calorieChart.setOption({
    grid: { left: 40, right: 20, top: 30, bottom: 40, containLabel: true },
    xAxis: {
      type: "category",
      data: names,
      axisLabel: { color: "#9aa9bd", rotate: 20 },
      axisLine: { lineStyle: { color: "rgba(255,255,255,0.1)" } },
    },
    yAxis: {
      type: "value",
      axisLabel: { color: "#9aa9bd" },
      splitLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } },
    },
    tooltip: { trigger: "axis" },
    series: [
      {
        type: "bar",
        data: values,
        itemStyle: { color: "rgba(43, 209, 201, 0.7)" },
        barWidth: 28,
        barCategoryGap: "30%",
      },
    ],
  });
  calorieChart.resize();
};

const renderHistoryTable = (items) => {
  historyTable.innerHTML = "";
  const header = document.createElement("div");
  header.className = "table-row header";
  ["日期", "动作类型", "次数", "耗时", "操作"].forEach((label) => {
    const cell = document.createElement("div");
    cell.textContent = label;
    header.appendChild(cell);
  });
  historyTable.appendChild(header);

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "table-row";
    if (historyEditingId === item.id) {
      const timeCell = document.createElement("div");
      const timeInput = document.createElement("input");
      timeInput.type = "datetime-local";
      timeInput.value = toLocalDatetimeInput(item.created_at);
      timeCell.appendChild(timeInput);

      const motionCell = document.createElement("div");
      const motionSelect = document.createElement("select");
      fillMotionSelect(motionSelect, motionsCache);
      ensureMotionOption(motionSelect, item.motion_type);
      motionCell.appendChild(motionSelect);

      const countCell = document.createElement("div");
      const countInput = document.createElement("input");
      countInput.type = "number";
      countInput.min = "0";
      countInput.value = item.count ?? 0;
      countCell.appendChild(countInput);

      const durationCell = document.createElement("div");
      const durationInput = document.createElement("input");
      durationInput.type = "number";
      durationInput.min = "0";
      durationInput.step = "0.1";
      durationInput.placeholder = "分钟";
      durationInput.value = formatDurationMinutes(item.duration_seconds);
      durationCell.appendChild(durationInput);

      const actionsCell = document.createElement("div");
      actionsCell.className = "table-actions";
      const btnSave = document.createElement("button");
      btnSave.className = "btn primary small";
      btnSave.textContent = "保存";
      btnSave.addEventListener("click", async () => {
        const payload = {
          motion_type: motionSelect.value,
          count: Number(countInput.value || 0),
          duration_seconds:
            durationInput.value === "" ? 0 : Number(durationInput.value) * 60,
          created_at: timeInput.value || null,
        };
        await updateHistory(item.id, payload);
      });
      const btnCancel = document.createElement("button");
      btnCancel.className = "btn ghost small";
      btnCancel.textContent = "取消";
      btnCancel.addEventListener("click", () => {
        historyEditingId = null;
        renderHistoryTable(historyItemsCache);
      });
      actionsCell.appendChild(btnSave);
      actionsCell.appendChild(btnCancel);

      row.appendChild(timeCell);
      row.appendChild(motionCell);
      row.appendChild(countCell);
      row.appendChild(durationCell);
      row.appendChild(actionsCell);
    } else {
      const time = formatTime(item.created_at);
      const duration = formatDuration(item.duration_seconds);
      [time, item.motion_type, item.count ?? "-", duration].forEach((value) => {
        const cell = document.createElement("div");
        cell.textContent = value;
        row.appendChild(cell);
      });
      const actionsCell = document.createElement("div");
      actionsCell.className = "table-actions";
      const btnEdit = document.createElement("button");
      btnEdit.className = "btn ghost small";
      btnEdit.textContent = "编辑";
      btnEdit.addEventListener("click", () => {
        historyEditingId = item.id;
        renderHistoryTable(historyItemsCache);
      });
      const btnDelete = document.createElement("button");
      btnDelete.className = "btn small";
      btnDelete.textContent = "删除";
      btnDelete.addEventListener("click", () => deleteHistory(item.id));
      actionsCell.appendChild(btnEdit);
      actionsCell.appendChild(btnDelete);
      row.appendChild(actionsCell);
    }
    historyTable.appendChild(row);
  });
};

const loadHistory = async () => {
  initCharts();
  const [listRes, summaryRes] = await Promise.all([
    apiFetch("/api/history?limit=50"),
    apiFetch("/api/history/summary"),
  ]);
  if (listRes.ok) {
    const list = await listRes.json();
    historyItemsCache = list;
    renderHistoryTable(list);
  }
  if (summaryRes.ok) {
    const summary = await summaryRes.json();
    historyDaily = summary.daily || [];
    historyHeatmap = summary.heatmap || [];
    historyCalories = {
      total: summary.calories_total || 0,
      by_motion: summary.calories_by_motion || [],
    };
    renderTrend();
    renderHeatmap();
    renderCalories();
  }
};

const renderLeaderboard = (data) => {
  if (!leaderboardList || !leaderboardMeRank || !leaderboardMeCount || !leaderboardMeTime) {
    return;
  }

  const me = data?.me || {};
  leaderboardMeRank.textContent = me.rank ? `#${me.rank}` : "未上榜";
  leaderboardMeCount.textContent = `${Number(me.total_count || 0)} 次`;
  leaderboardMeTime.textContent = me.last_training_at ? formatTime(me.last_training_at) : "--";

  leaderboardList.innerHTML = "";
  const top = Array.isArray(data?.top) ? data.top : [];
  if (!top.length) {
    const empty = document.createElement("div");
    empty.className = "leaderboard-empty";
    empty.textContent = "当前周期暂无排行榜数据";
    leaderboardList.appendChild(empty);
    return;
  }

  const header = document.createElement("div");
  header.className = "leaderboard-row header";
  ["排名", "用户", "总次数", "最近训练"].forEach((text) => {
    const cell = document.createElement("div");
    cell.textContent = text;
    header.appendChild(cell);
  });
  leaderboardList.appendChild(header);

  top.forEach((item) => {
    const row = document.createElement("div");
    row.className = "leaderboard-row";

    const rankCell = document.createElement("div");
    rankCell.className = "leaderboard-rank";
    const rank = Number(item.rank || 0);
    if (rank === 1) {
      rankCell.textContent = "🥇 #1";
    } else if (rank === 2) {
      rankCell.textContent = "🥈 #2";
    } else if (rank === 3) {
      rankCell.textContent = "🥉 #3";
    } else {
      rankCell.textContent = `#${rank}`;
    }

    const userCell = document.createElement("div");
    userCell.className = "leaderboard-user";
    const avatar = document.createElement("div");
    avatar.className = "leaderboard-user-avatar";
    renderAvatar(avatar, item.avatar, item.username);
    const name = document.createElement("div");
    name.className = "leaderboard-user-name";
    name.textContent = item.username || `User-${item.user_id}`;
    userCell.appendChild(avatar);
    userCell.appendChild(name);

    const countCell = document.createElement("div");
    countCell.textContent = `${Number(item.total_count || 0)} 次`;

    const timeCell = document.createElement("div");
    timeCell.textContent = item.last_training_at ? formatTime(item.last_training_at) : "--";

    row.appendChild(rankCell);
    row.appendChild(userCell);
    row.appendChild(countCell);
    row.appendChild(timeCell);
    leaderboardList.appendChild(row);
  });
};

const loadLeaderboard = async () => {
  if (!leaderboardList) return;
  leaderboardList.innerHTML = '<div class="leaderboard-empty">正在加载...</div>';
  const res = await apiFetch(
    `/api/leaderboard?period=${encodeURIComponent(leaderboardPeriod)}&limit=20`
  );
  if (!res.ok) {
    const err = await res.json();
    leaderboardList.innerHTML = "";
    const failed = document.createElement("div");
    failed.className = "leaderboard-empty";
    failed.textContent = err.detail || "排行榜加载失败";
    leaderboardList.appendChild(failed);
    return;
  }
  const data = await res.json();
  renderLeaderboard(data);
};

const setLeaderboardPeriod = async (period) => {
  leaderboardPeriod = period;
  leaderboardWeekBtn?.classList.toggle("active", period === "week");
  leaderboardMonthBtn?.classList.toggle("active", period === "month");
  leaderboardAllBtn?.classList.toggle("active", period === "all");
  await loadLeaderboard();
};

btnConnect.addEventListener("click", async () => {
  try {
    await createSession();
  } catch (err) {
    setStatus("连接失败", "error");
    log(err.message);
  }
});

btnCamera.addEventListener("click", async () => {
  try {
    await ensureSession();
    resetTiming();
    isPaused = false;
    btnStop.textContent = "停止";
    currentAngle = null;
    currentStage = null;
    currentCountDisplay = null;
    statAngle.textContent = "--";
    statCount.textContent = "--";
    statStage.textContent = "--";
    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    inputVideo.srcObject = stream;
    await inputVideo.play();
    setInputMode("none");
    inputSource.textContent = "摄像头";
    lastSource = "camera";
    setOutputMode("none");
    startFrameLoop();
    setStatus("识别中");
    log("摄像头已启动");
  } catch (err) {
    setStatus("摄像头启动失败", "error");
    log(err.message || "无法访问摄像头");
  }
});

btnStop.addEventListener("click", async () => {
  if (lastSource === "未启用") return;
  if (isPaused) {
    await resumeRecognition();
  } else {
    pauseRecognition();
  }
});

btnReset.addEventListener("click", async () => {
  if (!sessionId) return;
  await apiFetch(`/api/sessions/${sessionId}/reset`, { method: "POST" });
  currentCountDisplay = 0;
  statCount.textContent = "0";
  log("计数已清零");
});

btnComplete.addEventListener("click", async () => {
  if (!sessionId) {
    setStatus("未连接", "error");
    return;
  }
  if (!sessionHasBegun) {
    setStatus("暂无识别数据", "error");
    return;
  }
  const payload = {
    session_id: sessionId,
    duration_seconds: getDurationSeconds(),
    count_display: currentCountDisplay ?? 0,
    angle: currentAngle,
    stage: currentStage,
    source: lastSource,
  };
  const res = await apiFetch("/api/history/commit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    setStatus(err.detail || "提交失败", "error");
    return;
  }
  await apiFetch(`/api/sessions/${sessionId}/reset`, { method: "POST" });
  resetTiming();
  currentCountDisplay = 0;
  statCount.textContent = "0";
  setStatus("记录已保存");
  log("训练记录已保存");
  await loadHistory();
  await refreshPlanProgressAfterHistoryChange();
});

videoFileInput.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  if (fileName) {
    fileName.textContent = file.name;
  }
  await ensureSession();
  resetTiming();
  isPaused = false;
  btnStop.textContent = "停止";
  currentAngle = null;
  currentStage = null;
  currentCountDisplay = null;
  statAngle.textContent = "--";
  statCount.textContent = "--";
  statStage.textContent = "--";
  const url = URL.createObjectURL(file);
  inputVideo.srcObject = null;
  inputVideo.src = url;
  await inputVideo.play();
  setInputMode("none");
  inputSource.textContent = "本地视频";
  lastSource = "video";
  setOutputMode("none");
  startFrameLoop();
  setStatus("识别中");
  log(`加载视频: ${file.name}`);
});

if (btnFile) {
  btnFile.addEventListener("click", () => {
    videoFileInput.click();
  });
}

if (btnAvatar && avatarFile) {
  btnAvatar.addEventListener("click", () => {
    avatarFile.click();
  });
  avatarFile.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      avatarData = reader.result;
      avatarDirty = true;
      if (avatarPreview) {
        avatarPreview.innerHTML = `<img src="${avatarData}" alt="avatar" />`;
      }
      applyAvatar(avatarData);
    };
    reader.readAsDataURL(file);
  });
}

btnProfileSave?.addEventListener("click", async () => {
  await saveProfile();
});

profileHeight?.addEventListener("input", refreshBmi);
profileWeight?.addEventListener("input", refreshBmi);
profileLevel?.addEventListener("change", refreshBmi);

btnManualSave?.addEventListener("click", async () => {
  await saveManualHistory();
});

btnPlanAddItem?.addEventListener("click", () => {
  addPlanItem();
});

btnPlanNew?.addEventListener("click", () => {
  clearPlanEditor();
  renderPlanList();
  setPlanMessage("已切换到新建模式，保存后将创建并激活新计划。");
});

btnPlanSave?.addEventListener("click", async () => {
  await savePlan();
});

btnPlanActivate?.addEventListener("click", async () => {
  await activateSelectedPlan();
});

btnPlanDelete?.addEventListener("click", async () => {
  await deleteSelectedPlan();
});

btnPlanRefresh?.addEventListener("click", async () => {
  await loadPlans(true);
});

planItemTargetInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addPlanItem();
  }
});

btnCoachNew?.addEventListener("click", async () => {
  await createCoachConversation(true);
});

btnCoachRefresh?.addEventListener("click", async () => {
  await loadCoachConversations(true);
});

btnCoachSend?.addEventListener("click", async () => {
  await sendCoachMessage();
});

btnCoachStop?.addEventListener("click", () => {
  stopCoachStream();
});

coachInput?.addEventListener("keydown", async (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    await sendCoachMessage();
  }
});

btnCommunityPost?.addEventListener("click", async () => {
  await createCommunityPost();
});

communityContent?.addEventListener("input", () => {
  updateCommunityContentCount();
});

communityFilterAll?.addEventListener("click", () => {
  setCommunityFilter("all");
  renderCommunityFeed();
});

communityFilterMine?.addEventListener("click", () => {
  setCommunityFilter("mine");
  renderCommunityFeed();
});

btnCommunityRefresh?.addEventListener("click", async () => {
  setCommunityMessage("正在刷新...");
  await loadCommunity();
  setCommunityMessage("已刷新");
});

btnNotice?.addEventListener("click", async () => {
  openNoticeDrawer();
  await refreshAnnouncements();
});

btnNoticeClose?.addEventListener("click", () => {
  closeNoticeDrawer();
});

noticeBackdrop?.addEventListener("click", () => {
  closeNoticeDrawer();
});

noticeFilterAll?.addEventListener("click", () => {
  setNoticeFilter("all");
  renderNoticeList();
});

noticeFilterUnread?.addEventListener("click", () => {
  setNoticeFilter("unread");
  renderNoticeList();
});

btnNoticeRefresh?.addEventListener("click", async () => {
  setNoticeMessage("正在刷新...");
  await refreshAnnouncements();
  setNoticeMessage("已刷新");
});

noticeModeInbox?.addEventListener("click", () => {
  setNoticeMode("inbox");
});

noticeModeManage?.addEventListener("click", () => {
  setNoticeMode("manage");
});

btnNoticeSaveDraft?.addEventListener("click", async () => {
  await upsertAnnouncement(false);
});

btnNoticeSavePublish?.addEventListener("click", async () => {
  await upsertAnnouncement(true);
});

btnNoticeClear?.addEventListener("click", () => {
  clearNoticeForm();
});

btnLogout.addEventListener("click", () => {
  localStorage.removeItem("authToken");
  window.location.href = "/";
});

btnUserSave.addEventListener("click", async () => {
  await saveUser();
});

btnUserClear.addEventListener("click", () => {
  clearUserForm();
  setUserMessage("已清空表单");
});

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => showTab(btn.dataset.tab));
});

const setTrendRange = (range) => {
  trendRange = range;
  trend7Btn?.classList.toggle("active", range === 7);
  trend30Btn?.classList.toggle("active", range === 30);
  renderTrend();
};

trend7Btn?.addEventListener("click", () => setTrendRange(7));
trend30Btn?.addEventListener("click", () => setTrendRange(30));
leaderboardWeekBtn?.addEventListener("click", async () => setLeaderboardPeriod("week"));
leaderboardMonthBtn?.addEventListener("click", async () => setLeaderboardPeriod("month"));
leaderboardAllBtn?.addEventListener("click", async () => setLeaderboardPeriod("all"));

modelSelect.addEventListener("change", () => {
  sessionId = null;
  setStatus("未连接");
  resetTiming();
});

motionSelect.addEventListener("change", () => {
  sessionId = null;
  setStatus("未连接");
  resetTiming();
});

window.addEventListener("load", async () => {
  if (!authToken) {
    window.location.href = "/";
    return;
  }
  const res = await apiFetch("/api/me");
  if (!res.ok) {
    window.location.href = "/";
    return;
  }
  currentUser = await res.json();
  userPill.textContent = `${currentUser.username} (${currentUser.role})`;
  if (currentUser.role === "admin") {
    usersTabButton.classList.remove("hidden");
  } else {
    usersTabButton.classList.add("hidden");
  }
  await fetchOptions();
  await loadPlans(false);
  setCoachStreaming(false);
  await loadCoachConversations(false);
  if (manualTime && !manualTime.value) {
    manualTime.value = beijingNowInputValue();
  }
  updateCommunityContentCount();
  initCharts();
  await loadProfile();
  setNoticeFilter("all");
  if (currentUser.role === "admin") {
    noticeModeTabs?.classList.remove("hidden");
    setNoticeMode("inbox");
  } else {
    noticeModeTabs?.classList.add("hidden");
    setNoticeMode("inbox");
  }
  await refreshAnnouncements();
  setInputMode("none");
  setOutputMode("none");
  inputSource.textContent = lastSource;
  showTab("detect");
});
