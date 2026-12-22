/* ==========================================================
   Winways Chemtech – "Download TDS" lightbox with mobile OTP
   ----------------------------------------------------------
   Any element with data-tds-grade="<grade>" opens #tdsModal.
   Buttons are switched off with the "disabled" attribute until their PDF is
   ready: remove "disabled" from a button in the product page to turn it on.
   Step 1  Name, mobile (flag + code), email, picture code  -> Send OTP
   Step 2  6-digit OTP sent to the mobile                   -> Verify & Download
   Step 3  Download starts (or "we will email it")

   FOR THE DEVELOPER – connect the OTP service here:
     API_BASE + "SendTdsOtp"    POST JSON { Name, EmailId, Mobile, CountryCode, Grade }
                                -> 200 OK (send the SMS; rate-limit per number / IP)
     API_BASE + "VerifyTdsOtp"  POST JSON { Mobile, CountryCode, Grade, Otp }
                                -> 200 OK + JSON { "FileUrl": "https://.../tds.pdf" }
                                   (FileUrl optional: without it the visitor is told
                                    the TDS will be emailed)
                                -> 4xx when the OTP is wrong or expired
   The OTP must be created and checked on the server only.
   While API_BASE is empty the page runs in demo mode on localhost
   (OTP 123456) and shows "service not connected" anywhere else.

   Load AFTER bootstrap, phone-input.js and script.js.
   ========================================================== */
(function () {
  "use strict";

  var API_BASE = "";   // e.g. "https://crmapi.winwayschemtech.com/crm/WinwaysWebsite/"
  var RESEND_SECONDS = 30;
  var TIMEOUT_MS = 30000;

  var modalEl = document.getElementById("tdsModal");
  if (!modalEl || !window.bootstrap) return;
  var modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  var form = modalEl.querySelector("#tdsForm");
  var steps = modalEl.querySelectorAll("[data-tds-step]");
  var gradeSelect = form.elements["grade"];
  var otpInput = form.querySelector("#tdsOtp");
  var sendBtn = form.querySelector("#tdsSend");
  var verifyBtn = form.querySelector("#tdsVerify");
  var resendBtn = form.querySelector("#tdsResend");
  var changeBtn = form.querySelector("#tdsChange");
  var alertBox = form.querySelector(".tds-alert");
  var otpTo = form.querySelector("#tdsOtpTo");
  var doneText = modalEl.querySelector("#tdsDoneText");
  var doneLink = modalEl.querySelector("#tdsDoneLink");
  var demoNote = form.querySelector(".tds-demo");

  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var demo = !API_BASE && isLocal;
  var timer = null, busy = false;

  function value(name) { var el = form.elements[name]; return el ? String(el.value).trim() : ""; }
  function payload() {
    return {
      Name: value("name"),
      EmailId: value("email"),
      Mobile: value("mobile"),
      CountryCode: value("country_code"),
      Grade: value("grade")
    };
  }

  function showStep(n) {
    steps.forEach(function (s) { s.hidden = s.getAttribute("data-tds-step") !== String(n); });
    otpInput.disabled = n !== 2;
    otpInput.required = n === 2;
  }
  function showError(text) {
    if (!text) { alertBox.hidden = true; return; }
    alertBox.textContent = text;
    alertBox.hidden = false;
  }
  function setBusy(btn, on, label) {
    busy = on;
    btn.disabled = on;
    btn.setAttribute("aria-busy", on ? "true" : "false");
    if (on) { btn.setAttribute("data-label", btn.innerHTML); btn.innerHTML = '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> ' + label; }
    else if (btn.getAttribute("data-label")) btn.innerHTML = btn.getAttribute("data-label");
  }
  function startResendTimer() {
    var left = RESEND_SECONDS;
    clearInterval(timer);
    resendBtn.disabled = true;
    resendBtn.textContent = "Resend OTP in " + left + "s";
    timer = setInterval(function () {
      left -= 1;
      if (left <= 0) { clearInterval(timer); resendBtn.disabled = false; resendBtn.textContent = "Resend OTP"; return; }
      resendBtn.textContent = "Resend OTP in " + left + "s";
    }, 1000);
  }

  function call(action, body) {
    if (demo) {
      return new Promise(function (resolve, reject) {
        setTimeout(function () {
          if (action === "VerifyTdsOtp" && body.Otp !== "123456") reject(new Error("otp"));
          else resolve(action === "VerifyTdsOtp" ? { FileUrl: "" } : {});
        }, 700);
      });
    }
    if (!API_BASE) return Promise.reject(new Error("offline"));
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : null;
    return fetch(API_BASE + action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (t) clearTimeout(t);
      if (!res.ok) throw new Error(res.status === 400 || res.status === 401 || res.status === 422 ? "otp" : "server");
      return res.json().catch(function () { return {}; });
    });
  }
  function failText(err, step) {
    if (err && err.message === "offline") return "The OTP service is not connected yet. Please contact us for the TDS.";
    if (err && err.message === "otp" && step === 2) return "That OTP is incorrect or has expired. Please try again or resend the OTP.";
    return "Sorry, something went wrong. Please try again in a moment.";
  }

  function sendOtp(btn) {
    var data = payload();
    setBusy(btn, true, "Sending…");
    showError("");
    call("SendTdsOtp", data).then(function () {
      setBusy(btn, false);
      otpTo.textContent = data.Mobile;
      showStep(2);
      otpInput.value = "";
      otpInput.focus();
      startResendTimer();
    }).catch(function (err) {
      setBusy(btn, false);
      showError(failText(err, 1));
    });
  }

  /* Step 1: script.js checks the fields and the picture code first */
  form.addEventListener("submit", function (e) {
    if (e.defaultPrevented) return;
    e.preventDefault();
    if (busy || !otpInput.disabled) return;
    sendOtp(sendBtn);
  });

  /* Step 2 */
  otpInput.addEventListener("input", function () {
    var d = otpInput.value.replace(/\D+/g, "").slice(0, 6);
    if (otpInput.value !== d) otpInput.value = d;
    otpInput.classList.remove("is-invalid");
    showError("");
  });
  verifyBtn.addEventListener("click", function () {
    if (busy) return;
    if (!/^\d{6}$/.test(otpInput.value)) { otpInput.classList.add("is-invalid"); otpInput.focus(); return; }
    var data = payload();
    data.Otp = otpInput.value;
    setBusy(verifyBtn, true, "Verifying…");
    call("VerifyTdsOtp", data).then(function (res) {
      setBusy(verifyBtn, false);
      clearInterval(timer);
      var url = (res && res.FileUrl) || "";
      var trigger = form.getAttribute("data-file") || "";
      if (!url && trigger) url = trigger;
      if (url) {
        doneText.textContent = "Your mobile number is verified. The " + data.Grade + " TDS download has started.";
        doneLink.href = url; doneLink.hidden = false;
        var a = document.createElement("a"); a.href = url; a.download = ""; document.body.appendChild(a); a.click(); a.remove();
      } else {
        doneText.textContent = "Your mobile number is verified. We will email the " + data.Grade + " TDS to " + data.EmailId + " shortly.";
        doneLink.hidden = true;
      }
      showStep(3);
    }).catch(function (err) {
      setBusy(verifyBtn, false);
      otpInput.classList.add("is-invalid");
      showError(failText(err, 2));
    });
  });
  otpInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); verifyBtn.click(); } });
  resendBtn.addEventListener("click", function () { if (!busy) sendOtp(resendBtn); });
  changeBtn.addEventListener("click", function () {
    clearInterval(timer);
    showError("");
    showStep(1);
    var r = form.querySelector(".ww-captcha__refresh"); if (r) r.click();
    form.querySelector(".ww-tel").focus();
  });

  /* Open from any Download TDS / Request TDS button */
  document.querySelectorAll("[data-tds-grade]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var grade = btn.getAttribute("data-tds-grade");
      gradeSelect.value = grade && [].some.call(gradeSelect.options, function (o) { return o.value === grade; }) ? grade : "";
      form.setAttribute("data-file", btn.getAttribute("data-tds-file") || "");
      modal.show();
    });
  });

  modalEl.addEventListener("show.bs.modal", function () {
    clearInterval(timer);
    showError("");
    form.classList.remove("was-validated");
    otpInput.classList.remove("is-invalid");
    showStep(1);
    if (demoNote) demoNote.hidden = !demo;
    var r = form.querySelector(".ww-captcha__refresh"); if (r) r.click();
  });
  modalEl.addEventListener("shown.bs.modal", function () {
    var first = gradeSelect.value ? form.elements["name"] : gradeSelect;
    if (first) first.focus();
  });
  modalEl.addEventListener("hidden.bs.modal", function () { clearInterval(timer); });

  showStep(1);
})();
