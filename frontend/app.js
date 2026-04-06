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
let avatarData = null;
let avatarDirty = false;
let historyEditingId = null;
let motionsCache = [];
let historyItemsCache = [];
let communityPosts = [];
let communityFilter = "all";
let commentVisibleMap = {};
const COMMENT_PAGE_SIZE = 5;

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

const setCommunityMessage = (text, tone = "ok") => {
  if (!communityMessage) return;
  communityMessage.textContent = text;
  communityMessage.style.color = tone === "error" ? "#f3b562" : "var(--muted)";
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
  if (manualTime && !manualTime.value) {
    manualTime.value = beijingNowInputValue();
  }
  updateCommunityContentCount();
  initCharts();
  await loadProfile();
  setInputMode("none");
  setOutputMode("none");
  inputSource.textContent = lastSource;
  showTab("detect");
});
