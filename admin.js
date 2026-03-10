// admin-login.js
// QUICK CLIENT-SIDE ADMIN LOGIN (INSECURE — only use for demos/testing)
(function () {
  // === CONFIG: change to your demo credentials (visible in source) ===
  const ADMIN_ID = "admin";
  const ADMIN_PWD = "SuperSecret123";
  const ADMIN_REDIRECT = "/admin.html"; // where to redirect after success
  const SESSION_TTL_MS = 1000 * 60 * 60; // 1 hour

  // elements
  const openBtn = document.getElementById("openAdminLogin");
  const panel = document.getElementById("adminLogin");
  const cancel = document.getElementById("adminCancel");
  const submit = document.getElementById("adminSubmit");
  const msg = document.getElementById("adminMsg");
  const adminIdInput = document.getElementById("adminId");
  const adminPwdInput = document.getElementById("adminPwd");

  // toggle panel
  openBtn && openBtn.addEventListener("click", () => {
    if (!panel) return;
    const isHidden = panel.hasAttribute("hidden");
    if (isHidden) {
      panel.removeAttribute("hidden");
      panel.focus();
    } else {
      panel.setAttribute("hidden", "");
    }
  });

  // cancel closes panel
  cancel && cancel.addEventListener("click", () => {
    panel && panel.setAttribute("hidden", "");
  });

  // helper show message
  function showMsg(text, isError = true, timeout = 2500) {
    if (!msg) return;
    msg.textContent = text;
    msg.hidden = false;
    msg.style.color = isError ? "#c33" : "#0a0";
    setTimeout(() => { msg.hidden = true; msg.textContent = ""; }, timeout);
  }

  // submit click
  submit && submit.addEventListener("click", (ev) => {
    ev.preventDefault();
    const id = (adminIdInput && adminIdInput.value || "").trim();
    const pwd = (adminPwdInput && adminPwdInput.value || "");

    if (!id || !pwd) {
      showMsg("Please enter admin id and password");
      return;
    }

    // check (client-side)
    if (id === ADMIN_ID && pwd === ADMIN_PWD) {
      // success -> set sessionStorage flag and redirect
      try {
        sessionStorage.setItem("isAdmin", "1");
        sessionStorage.setItem("isAdminExpires", String(Date.now() + SESSION_TTL_MS));
      } catch (e) {
        console.warn("sessionStorage not available", e);
      }
      showMsg("Login successful — redirecting...", false, 1200);
      setTimeout(() => {
        window.location.href = ADMIN_REDIRECT;
      }, 700);
    } else {
      showMsg("Invalid credentials");
    }
  });

  // close panel if clicked outside
  document.addEventListener("click", (e) => {
    const wrap = document.getElementById("adminLoginWrap");
    if (!wrap) return;
    if (!wrap.contains(e.target) && panel && !panel.hasAttribute("hidden")) {
      panel.setAttribute("hidden", "");
    }
  });

  // keyboard support: submit on Enter
  [adminIdInput, adminPwdInput].forEach(inp => {
    if (!inp) return;
    inp.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        submit && submit.click();
      }
    });
  });

})();
