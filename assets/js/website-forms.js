/* ==========================================================
   Winways Chemtech – send the website forms to the CRM API
   ----------------------------------------------------------
   A form opts in with data-api="<API action>":
     contact.html       data-api="SaveEnquiryFromStaticWebsite" data-api-format="json"
     career-apply.html  data-api="SubmitCareerApplication"   (fields + resume file)
     partner.html       data-api="SubmitPartnerEnquiry"      (fields + brochure files)

   Load this file AFTER script.js: script.js checks the fields and the picture
   code first and cancels the submit if anything is wrong; this script only
   sends forms that passed. On success the visitor goes to the form's
   action page (the thank-you page); on failure the .ww-form-alert box shows.
   ========================================================== */
(function () {
  "use strict";

  /* The only place to change when the API moves (e.g. to the live https address). */
  var API_BASE = "https://crmapiopportunity.winwayschemtech.com/crm/WinwaysWebsite/";
  // Local testing (Opportunity API running in Visual Studio):
  // var API_BASE = "http://localhost:53777/crm/WinwaysWebsite/";

  var TIMEOUT_MS = 30000;
  var MAX_FILE_BYTES = 1024 * 1024;              // 1 MB per file
  var ALLOWED_FILE = /\.(pdf|doc|docx)$/i;       // PDF or Word only

  /* ---------- Attachments: PDF or Word, max 1 MB each ----------
     <input type="file" data-max-files="3" data-file-error="idOfMessageElement"> */
  function fileProblem(input) {
    var files = input.files || [];
    var max = parseInt(input.getAttribute("data-max-files") || "1", 10);
    if (files.length > max) return "Please attach up to " + max + " files.";
    for (var i = 0; i < files.length; i++) {
      if (!ALLOWED_FILE.test(files[i].name)) return "“" + files[i].name + "” is not a PDF or Word file. Please attach PDF, DOC or DOCX only.";
      if (files[i].size > MAX_FILE_BYTES) return "“" + files[i].name + "” is larger than 1 MB. Please attach a smaller file.";
    }
    return "";
  }

  document.querySelectorAll('input[type="file"][data-file-error]').forEach(function (input) {
    var message = document.getElementById(input.getAttribute("data-file-error"));
    var defaultText = message ? message.textContent : "";

    function check() {
      var problem = fileProblem(input);
      input.setCustomValidity(problem);              // blocks the submit in script.js
      if (!message) return;
      message.textContent = problem || defaultText;
      message.style.display = problem ? "block" : "";  // show at once, not only after Submit
    }
    input.addEventListener("change", check);
    check();
  });

  /* ---------- Contact Us: same JSON fields the old website sent ---------- */
  function contactEnquiryJson(form) {
    function value(name) { var el = form.elements[name]; return el ? el.value.trim() : ""; }
    return JSON.stringify({
      Name: value("name"),
      EmailId: value("email"),
      CompanyName: value("company"),
      CompanyAddr: "",
      Mobile: value("phone"),
      Subject: value("industry") || "Website enquiry",   // the CRM saves this as the product name
      Message: value("message")
    });
  }

  /* ---------- Sending ---------- */
  document.querySelectorAll("form[data-api]").forEach(function (form) {
    var button = form.querySelector('button[type="submit"]');
    var buttonHtml = button ? button.innerHTML : "";
    var alertBox = form.querySelector(".ww-form-alert");
    var alertHtml = alertBox ? alertBox.innerHTML : "";
    var sending = false;

    function setSending(on) {
      sending = on;
      if (!button) return;
      button.disabled = on;
      button.setAttribute("aria-busy", on ? "true" : "false");
      button.innerHTML = on
        ? '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Sending…'
        : buttonHtml;
    }

    /* text: null hides the box, "" shows the default message, anything else replaces it */
    function showError(text) {
      if (!alertBox) return;
      if (text === null) { alertBox.hidden = true; return; }
      if (text) alertBox.textContent = text; else alertBox.innerHTML = alertHtml;
      alertBox.hidden = false;
      alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    form.addEventListener("submit", function (e) {
      if (e.defaultPrevented) return;   // script.js found a wrong field, file or code
      e.preventDefault();               // never put the visitor's details in the URL
      if (sending) return;              // ignore double clicks

      showError(null);
      setSending(true);

      var request = { method: "POST" };
      if (form.getAttribute("data-api-format") === "json") {
        request.headers = { "Content-Type": "application/json" };
        request.body = contactEnquiryJson(form);
      } else {
        request.body = new FormData(form);   // text fields + files; the browser sets the content type
        request.body.delete("captcha");
      }

      var controller = window.AbortController ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, TIMEOUT_MS) : null;
      if (controller) request.signal = controller.signal;

      fetch(API_BASE + form.getAttribute("data-api"), request)
        .then(function (res) {
          if (res.ok) {
            window.location.href = form.getAttribute("action");
            return;
          }
          // 400 = the API refused a field or file and says why in "errors"
          return res.json().catch(function () { return null; }).then(function (data) {
            var err = new Error("HTTP " + res.status);
            if (res.status === 400 && data && typeof data.errors === "string") err.visitorMessage = data.errors;
            throw err;
          });
        })
        .catch(function (err) {
          if (window.console) console.error("Form not sent:", err);
          setSending(false);
          showError(err && err.visitorMessage ? err.visitorMessage : "");
        })
        .then(function () { if (timer) clearTimeout(timer); });
    });

    /* Coming back with the browser's Back button: make the button usable again. */
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) setSending(false);
    });
  });
})();
