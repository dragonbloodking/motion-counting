const statusEl = document.getElementById("status");
const modelSelect = document.getElementById("model-select");
const motionSelect = document.getElementById("motion-select");
const btnConnect = document.getElementById("btn-connect");
const btnCamera = document.getElementById("btn-camera");
const btnStop = document.getElementById("btn-stop");
const btnOffline = document.getElementById("btn-offline");
const btnReset = document.getElementById("btn-reset");
const inputVideo = document.getElementById("input-video");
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

const chartDaily = document.getElementById("chart-daily");
const chartMotion = document.getElementById("chart-motion");
const historyTable = document.getElementById("history-table");

let sessionId = null;
let stream = null;
let frameTimer = null;
let sending = false;
let lastSource = "未启用";
let authToken = localStorage.getItem("authToken") || null;
let currentUser = null;

const log = (message) => {
  const line = document.createElement("div");
  line.textContent = `${new Date().toLocaleTimeString()} · ${message}`;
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
    loadHistory();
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

const setInputMode = (active) => {
  if (active) {
    inputVideo.classList.add("active");
    inputPlaceholder.style.display = "none";
  } else {
    inputVideo.classList.remove("active");
    inputPlaceholder.style.display = "block";
  }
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

  motionSelect.innerHTML = "";
  motionsData.motions.forEach((name) => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    motionSelect.appendChild(opt);
  });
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
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }
  inputVideo.pause();
  inputVideo.srcObject = null;
  inputVideo.src = "";
  setInputMode(false);
  inputSource.textContent = "未启用";
  lastSource = "未启用";
  setOutputMode("none");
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
    statAngle.textContent = data.angle !== null ? data.angle.toFixed(2) : "--";
    statCount.textContent =
      data.count_display !== null ? data.count_display : "--";
    statStage.textContent = data.stage || "--";
  } catch (err) {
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

const renderBars = (container, labels, values) => {
  container.innerHTML = "";
  if (values.length === 0) {
    container.textContent = "暂无数据";
    return;
  }
  const max = Math.max(...values, 1);
  labels.forEach((label, idx) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = `${Math.max((values[idx] / max) * 100, 5)}%`;
    const text = document.createElement("span");
    text.textContent = label;
    bar.appendChild(text);
    container.appendChild(bar);
  });
};

const renderHistoryTable = (items) => {
  historyTable.innerHTML = "";
  const header = document.createElement("div");
  header.className = "table-row header";
  ["时间", "项目", "模型", "计数", "阶段", "来源"].forEach((label) => {
    const cell = document.createElement("div");
    cell.textContent = label;
    header.appendChild(cell);
  });
  historyTable.appendChild(header);

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "table-row";
    const time = new Date(item.created_at).toLocaleString();
    [
      time,
      item.motion_type,
      item.model_name,
      item.count ?? "-",
      item.stage ?? "-",
      item.source || "-",
    ].forEach((value) => {
      const cell = document.createElement("div");
      cell.textContent = value;
      row.appendChild(cell);
    });
    historyTable.appendChild(row);
  });
};

const loadHistory = async () => {
  const [listRes, summaryRes] = await Promise.all([
    apiFetch("/api/history?limit=50"),
    apiFetch("/api/history/summary"),
  ]);
  if (listRes.ok) {
    const list = await listRes.json();
    renderHistoryTable(list);
  }
  if (summaryRes.ok) {
    const summary = await summaryRes.json();
    const dailyLabels = summary.daily.map((item) => item.date.slice(5));
    const dailyValues = summary.daily.map((item) => item.total);
    renderBars(chartDaily, dailyLabels, dailyValues);

    const motionLabels = summary.by_motion.map((item) => item.motion_type);
    const motionValues = summary.by_motion.map((item) => item.total);
    renderBars(chartMotion, motionLabels, motionValues);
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
    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    inputVideo.srcObject = stream;
    await inputVideo.play();
    setInputMode(true);
    inputSource.textContent = "摄像头";
    lastSource = "camera";
    setOutputMode("image");
    startFrameLoop();
    log("摄像头已启动");
  } catch (err) {
    setStatus("摄像头启动失败", "error");
    log(err.message || "无法访问摄像头");
  }
});

btnStop.addEventListener("click", () => {
  stopAll();
});

btnReset.addEventListener("click", async () => {
  if (!sessionId) return;
  await apiFetch(`/api/sessions/${sessionId}/reset`, { method: "POST" });
  log("计数已清零");
});

videoFileInput.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  await ensureSession();
  const url = URL.createObjectURL(file);
  inputVideo.srcObject = null;
  inputVideo.src = url;
  await inputVideo.play();
  setInputMode(true);
  inputSource.textContent = "本地视频";
  lastSource = "video";
  setOutputMode("image");
  startFrameLoop();
  log(`加载视频: ${file.name}`);
});

btnOffline.addEventListener("click", async () => {
  const file = videoFileInput.files[0];
  if (!file) {
    log("请先选择视频文件");
    return;
  }
  try {
    await ensureSession();
    const form = new FormData();
    form.append("session_id", sessionId);
    form.append("source", "offline");
    form.append("video", file, file.name);
    setStatus("离线处理中...");
    const res = await apiFetch("/api/process_video", { method: "POST", body: form });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "离线处理失败");
    }
    const data = await res.json();
    if (data.output_video) {
      outputVideo.src = data.output_video;
      outputVideo.play();
      setOutputMode("video");
      statAngle.textContent =
        data.last_angle !== null ? data.last_angle.toFixed(2) : "--";
      statCount.textContent =
        data.count_display !== null ? data.count_display : "--";
      statStage.textContent = data.last_stage || "--";
      setStatus("离线处理完成");
      log("离线视频已生成");
    }
  } catch (err) {
    setStatus("离线处理失败", "error");
    log(err.message);
  }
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

modelSelect.addEventListener("change", () => {
  sessionId = null;
  setStatus("未连接");
});

motionSelect.addEventListener("change", () => {
  sessionId = null;
  setStatus("未连接");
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
  setInputMode(false);
  setOutputMode("none");
  inputSource.textContent = lastSource;
  showTab("detect");
});
