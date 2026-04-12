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
const authCardTitle = document.getElementById("auth-card-title");
const authCardSubtitle = document.getElementById("auth-card-subtitle");
const authSwitchText = document.getElementById("auth-switch-text");
const btnSwitchAuth = document.getElementById("btn-switch-auth");
const authCard = document.querySelector(".auth-card");

const showAuthTab = (mode) => {
  const isLogin = mode === "login";
  loginForm.classList.toggle("hidden", !isLogin);
  registerForm.classList.toggle("hidden", isLogin);
  authCard?.classList.toggle("mode-register", !isLogin);

  if (isLogin) {
    if (authCardTitle) authCardTitle.textContent = "\u8d26\u53f7\u767b\u5f55";
    if (authCardSubtitle) authCardSubtitle.textContent = "\u8bf7\u8f93\u5165\u60a8\u7684\u8d26\u53f7\u548c\u5bc6\u7801";
    if (authSwitchText) authSwitchText.textContent = "\u8fd8\u6ca1\u6709\u8d26\u53f7\uff1f";
    if (btnSwitchAuth) btnSwitchAuth.textContent = "\u6ce8\u518c";
  } else {
    if (authCardTitle) authCardTitle.textContent = "\u8d26\u53f7\u6ce8\u518c";
    if (authCardSubtitle) authCardSubtitle.textContent = "\u521b\u5efa\u65b0\u8d26\u53f7\u5e76\u5b8c\u5584\u57fa\u7840\u4fe1\u606f";
    if (authSwitchText) authSwitchText.textContent = "\u5df2\u6709\u8d26\u53f7\uff1f";
    if (btnSwitchAuth) btnSwitchAuth.textContent = "\u53bb\u767b\u5f55";
  }
};

btnLogin?.addEventListener("click", async () => {
  const username = loginUsername.value.trim();
  const password = loginPassword.value.trim();

  if (!username || !password) {
    loginInfo.textContent = "\u8bf7\u8f93\u5165\u7528\u6237\u540d\u548c\u5bc6\u7801";
    return;
  }

  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    const err = await res.json();
    loginInfo.textContent = err.detail || "\u767b\u5f55\u5931\u8d25";
    return;
  }

  const data = await res.json();
  localStorage.setItem("authToken", data.access_token);
  loginPassword.value = "";
  window.location.href = "/app";
});

btnRegister?.addEventListener("click", async () => {
  const username = registerUsername.value.trim();
  const fullName = registerFullname.value.trim();
  const password = registerPassword.value.trim();
  const password2 = registerPassword2.value.trim();

  if (!username || !password) {
    loginInfo.textContent = "\u6ce8\u518c\u4fe1\u606f\u4e0d\u5b8c\u6574";
    return;
  }
  if (password !== password2) {
    loginInfo.textContent = "\u4e24\u6b21\u5bc6\u7801\u4e0d\u4e00\u81f4";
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
    loginInfo.textContent = err.detail || "\u6ce8\u518c\u5931\u8d25";
    return;
  }

  registerPassword.value = "";
  registerPassword2.value = "";
  showAuthTab("login");
  loginUsername.value = username;
  loginInfo.textContent = "\u6ce8\u518c\u6210\u529f\uff0c\u8bf7\u767b\u5f55";
});

btnSwitchAuth?.addEventListener("click", () => {
  const isLogin = !loginForm.classList.contains("hidden");
  showAuthTab(isLogin ? "register" : "login");
});

window.addEventListener("load", () => {
  showAuthTab("login");
  loginInfo.textContent = "";
});
