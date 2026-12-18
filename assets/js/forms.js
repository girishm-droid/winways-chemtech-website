/* ==========================================================
   Winways Chemtech – Forms group (contact / partner)
   ========================================================== */
(function () {
  "use strict";

  /* Grey placeholder colour for selects until a value is chosen */
  document.querySelectorAll(".ww-form .form-select").forEach(function (sel) {
    function sync() { sel.classList.toggle("is-placeholder", !sel.value); }
    sel.addEventListener("change", sync);
    sync();
  });

  /* Character counter for textareas with [data-counter] */
  document.querySelectorAll("textarea[data-counter]").forEach(function (ta) {
    var out = document.getElementById(ta.getAttribute("data-counter"));
    var max = ta.getAttribute("maxlength") || 500;
    function update() { if (out) out.textContent = ta.value.length + " / " + max; }
    ta.addEventListener("input", update);
    update();
  });

  /* Country code: show the Indian flag only for +91 */
  document.querySelectorAll(".ww-phone__code select").forEach(function (sel) {
    var flag = sel.parentElement.querySelector(".flag");
    function sync() { if (flag) flag.style.visibility = sel.value === "+91" ? "visible" : "hidden"; }
    sel.addEventListener("change", sync);
    sync();
  });

  /* Drag & drop upload zone */
  document.querySelectorAll(".ww-dropzone").forEach(function (zone) {
    var input = zone.querySelector('input[type="file"]');
    var list = zone.querySelector(".ww-dropzone__files");
    if (!input) return;

    function render() {
      if (!list) return;
      var names = Array.prototype.map.call(input.files || [], function (f) { return f.name; });
      list.textContent = names.length ? "Selected: " + names.join(", ") : "";
      list.hidden = !names.length;
    }

    ["dragenter", "dragover"].forEach(function (ev) {
      zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.add("is-dragover"); });
    });
    ["dragleave", "dragend", "drop"].forEach(function (ev) {
      zone.addEventListener(ev, function () { zone.classList.remove("is-dragover"); });
    });
    zone.addEventListener("drop", function (e) {
      e.preventDefault();
      if (!e.dataTransfer || !e.dataTransfer.files.length) return;
      try {
        var dt = new DataTransfer();
        Array.prototype.forEach.call(e.dataTransfer.files, function (f) { dt.items.add(f); });
        input.files = dt.files;
        // "change" updates the file list and runs the PDF/Word, 1 MB check in website-forms.js,
        // which tells the visitor why a file is not accepted instead of silently dropping it.
        input.dispatchEvent(new Event("change", { bubbles: true }));
      } catch (err) { /* older browsers: fall back to Browse */ }
    });
    input.addEventListener("change", render);
    render();
  });
})();
