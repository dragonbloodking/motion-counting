const authTabs = document.querySelectorAll(".auth-tab");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginUsername = document.getElementById("login-username");
const loginPassword = document.getElementById("login-password");
const registerUsername = document.getElementById("register-username");
const registerFullname = document.getElementById("register-fullname");
const registerPassword = document.getElementById("register-password");
const registerPassword2 = document.getElementById("register-password2");
const btnLogin = document.getElementById("btn-login");
const btnRegister = document.getElementById("btn-register");
const loginInfo = document.getElementById("login-info");

const showAuthTab = (mode) => {
  authTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.auth === mode));
  loginForm.classList.toggle("hidden", mode !== "login");
  registerForm.classList.toggle("hidden", mode !== "register");
};

btnLogin.addEventListener("click", async () => {
  const username = loginUsername.value.trim();
  const password = loginPassword.value.trim();
  if (!username || !password) {
    loginInfo.textContent = "请输入用户名和密码";
    return;
  }
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json();
    loginInfo.textContent = err.detail || "登录失败";
    return;
  }
  const data = await res.json();
  localStorage.setItem("authToken", data.access_token);
  loginPassword.value = "";
  window.location.href = "/app";
});

btnRegister.addEventListener("click", async () => {
  const username = registerUsername.value.trim();
  const fullName = registerFullname.value.trim();
  const password = registerPassword.value.trim();
  const password2 = registerPassword2.value.trim();
  if (!username || !password) {
    loginInfo.textContent = "注册信息不完整";
    return;
  }
  if (password !== password2) {
    loginInfo.textContent = "两次密码不一致";
    return;
  }
  const payload = {
    username,
    full_name: fullName || null,
    password,
  };
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    loginInfo.textContent = err.detail || "注册失败";
    return;
  }
  registerPassword.value = "";
  registerPassword2.value = "";
  showAuthTab("login");
  loginUsername.value = username;
  loginInfo.textContent = "注册成功，请登录";
});

authTabs.forEach((tab) => {
  tab.addEventListener("click", () => showAuthTab(tab.dataset.auth));
});

window.addEventListener("load", () => {
  showAuthTab("register");
  loginInfo.textContent = "未登录";
});
