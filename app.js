const AUTH_ENDPOINT = window.OPC_AUTH_ENDPOINT || "";
const REMEMBERED_EMAIL_KEY = "opc.rememberedEmail";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const form = document.querySelector("#login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const rememberInput = document.querySelector("#remember");
const passwordToggle = document.querySelector("#toggle-password");
const loginButton = document.querySelector("#login-button");
const buttonLabel = loginButton.querySelector(".button-label");
const formMessage = document.querySelector("#form-message");
let isSubmitting = false;
let toastTimer;

function setFieldError(input, message) {
  const field = input.closest(".field-group");
  const error = field.querySelector(".field-error");
  const hasError = Boolean(message);

  field.classList.toggle("has-error", hasError);
  input.setAttribute("aria-invalid", String(hasError));
  error.textContent = message;
}

function getEmailError() {
  const value = emailInput.value.trim();

  if (!value) {
    return "请输入邮箱地址。";
  }

  if (!EMAIL_PATTERN.test(value)) {
    return "请输入有效的邮箱地址。";
  }

  return "";
}

function getPasswordError() {
  if (!passwordInput.value) {
    return "请输入密码。";
  }

  return "";
}

function setFormMessage(message, tone = "") {
  formMessage.textContent = message;
  formMessage.className = `form-message${tone ? ` is-${tone}` : ""}`;
}

function setLoading(loading) {
  isSubmitting = loading;
  loginButton.disabled = loading;
  loginButton.classList.toggle("is-loading", loading);
  loginButton.setAttribute("aria-busy", String(loading));
  buttonLabel.textContent = loading ? "登录中…" : "登录";
}

function persistRememberedEmail() {
  try {
    if (rememberInput.checked) {
      localStorage.setItem(REMEMBERED_EMAIL_KEY, emailInput.value.trim());
      return;
    }

    localStorage.removeItem(REMEMBERED_EMAIL_KEY);
  } catch {
    setFormMessage("浏览器阻止了本地存储，无法记住账号。", "error");
  }
}

function restoreRememberedEmail() {
  try {
    const rememberedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY);

    if (rememberedEmail) {
      emailInput.value = rememberedEmail;
      rememberInput.checked = true;
    }
  } catch {
    return;
  }
}

function showToast(message) {
  let toast = document.querySelector("#app-toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "app-toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.append(toast);
  }

  toast.textContent = message;
  window.clearTimeout(toastTimer);
  requestAnimationFrame(() => toast.classList.add("is-visible"));
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

async function submitLogin() {
  const emailError = getEmailError();
  const passwordError = getPasswordError();

  setFieldError(emailInput, emailError);
  setFieldError(passwordInput, passwordError);

  if (emailError || passwordError) {
    setFormMessage("请检查标记的字段后再继续。", "error");
    (emailError ? emailInput : passwordInput).focus();
    return;
  }

  persistRememberedEmail();

  if (!AUTH_ENDPOINT) {
    setFormMessage("登录信息已校验，接入认证接口后即可提交。", "info");
    return;
  }

  setLoading(true);
  setFormMessage("正在验证身份…", "info");

  try {
    const response = await fetch(AUTH_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: emailInput.value.trim(),
        password: passwordInput.value,
        remember: rememberInput.checked,
      }),
    });
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(payload.message || "登录失败，请检查账号信息后重试。");
    }

    if (payload.redirectUrl) {
      window.location.assign(payload.redirectUrl);
      return;
    }

    setFormMessage("登录成功。", "success");
  } catch (error) {
    const message = error instanceof TypeError
      ? "无法连接登录服务，请稍后再试。"
      : error.message;
    setFormMessage(message, "error");
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!isSubmitting) {
    submitLogin();
  }
});

passwordToggle.addEventListener("click", () => {
  const shouldShowPassword = passwordInput.type === "password";
  passwordInput.type = shouldShowPassword ? "text" : "password";
  passwordToggle.setAttribute("aria-pressed", String(shouldShowPassword));
  passwordToggle.setAttribute("aria-label", shouldShowPassword ? "隐藏密码" : "显示密码");
  passwordInput.focus({ preventScroll: true });
});

[emailInput, passwordInput].forEach((input) => {
  input.addEventListener("input", () => {
    setFieldError(input, "");
    setFormMessage("");
  });
});

emailInput.addEventListener("blur", () => {
  if (emailInput.value.trim()) {
    setFieldError(emailInput, getEmailError());
  }
});

passwordInput.addEventListener("blur", () => {
  if (passwordInput.value) {
    setFieldError(passwordInput, getPasswordError());
  }
});

document.querySelector("#forgot-password").addEventListener("click", () => {
  showToast("密码找回功能待接入认证服务。");
});

document.querySelector("#sso-button").addEventListener("click", () => {
  showToast("企业 SSO 尚未配置。");
});

document.querySelector("#request-access").addEventListener("click", () => {
  showToast("请联系组织管理员申请访问权限。");
});

restoreRememberedEmail();
