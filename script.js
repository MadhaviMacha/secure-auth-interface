const modeTabs = [...document.querySelectorAll(".mode-tab")];
const panels = {
  login: document.querySelector("#login-panel"),
  register: document.querySelector("#register-panel"),
};
const pageTitle = document.querySelector("#page-title");
const headingCopy = document.querySelector("#heading-copy");
const statusMessage = document.querySelector("#form-status");

const validators = {
  required(value) {
    return value.trim() ? "" : "This field is required.";
  },
  email(value) {
    if (!value.trim()) return "Enter your email address.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
      ? ""
      : "Enter a valid email address.";
  },
  password(value) {
    if (!value) return "Enter your password.";
    return value.length >= 8 ? "" : "Use at least 8 characters.";
  },
};

function getErrorMessage(input) {
  const value = input.value;

  if (input.type === "checkbox") {
    return input.required && !input.checked ? "You must agree before continuing." : "";
  }

  if (input.name === "email") return validators.email(value);
  if (input.name === "password") return validators.password(value);
  if (input.name === "confirmPassword") {
    if (!value) return "Confirm your password.";
    return value === document.querySelector("#register-password").value
      ? ""
      : "Passwords do not match.";
  }

  return validators.required(value);
}

function setFieldError(input, message) {
  const error = document.getElementById(`${input.id}-error`);
  input.setAttribute("aria-invalid", message ? "true" : "false");
  error.textContent = message;
}

function validateField(input) {
  const message = getErrorMessage(input);
  setFieldError(input, message);
  return !message;
}

function clearStatus() {
  statusMessage.textContent = "";
  statusMessage.classList.remove("is-error");
}

function setMode(mode, focusTab) {
  const registerMode = mode === "register";
  modeTabs.forEach((tab) => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  panels.login.hidden = registerMode;
  panels.register.hidden = !registerMode;
  pageTitle.textContent = registerMode ? "Create your account" : "Welcome back";
  headingCopy.textContent = registerMode
    ? "Get started with a secure Keystone account."
    : "Sign in to continue to your account.";
  clearStatus();
  if (focusTab) {
    document.querySelector(`[data-mode="${mode}"]`).focus();
  }
}

function connectForm(form) {
  const fields = [...form.querySelectorAll("input")];
  const attemptedFields = new WeakSet();

  fields.forEach((input) => {
    input.addEventListener("blur", () => {
      attemptedFields.add(input);
      validateField(input);
    });
    input.addEventListener("input", () => {
      clearStatus();
      if (attemptedFields.has(input) || input.getAttribute("aria-invalid") === "true") {
        validateField(input);
      }

      if (input.name === "password" && form.id === "register-form") {
        const confirmation = form.elements.confirmPassword;
        if (attemptedFields.has(confirmation) || confirmation.getAttribute("aria-invalid") === "true") {
          validateField(confirmation);
        }
      }
    });
    input.addEventListener("change", () => {
      if (input.type === "checkbox") {
        attemptedFields.add(input);
        validateField(input);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearStatus();
    let firstInvalidField;
    let valid = true;

    fields.forEach((input) => {
      attemptedFields.add(input);
      if (!validateField(input)) {
        valid = false;
        firstInvalidField = firstInvalidField || input;
      }
    });

    if (!valid) {
      statusMessage.textContent = "Please correct the highlighted fields and try again.";
      statusMessage.classList.add("is-error");
      firstInvalidField.focus();
      return;
    }

    statusMessage.textContent = form.id === "login-form"
      ? "Your details look good. Connect an authentication service to sign in."
      : "Your details look good. Connect an authentication service to create your account.";
  });
}

modeTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => setMode(tab.dataset.mode, false));
  tab.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = modeTabs[(index + direction + modeTabs.length) % modeTabs.length];
      setMode(next.dataset.mode, true);
    }
  });
});

document.querySelectorAll("[data-password-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.passwordToggle);
    const showing = input.type === "password";
    input.type = showing ? "text" : "password";
    button.setAttribute("aria-pressed", String(showing));
    button.setAttribute("aria-label", showing ? "Hide password" : "Show password");
  });
});

document.querySelector("#forgot-password").addEventListener("click", (event) => {
  event.preventDefault();
  clearStatus();
  statusMessage.textContent = "Password reset is available once an authentication service is connected.";
});

connectForm(document.querySelector("#login-form"));
connectForm(document.querySelector("#register-form"));
