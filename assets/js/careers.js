/* ==========================================================
   Winways Chemtech – Careers application form helpers
   ========================================================== */
(function () {
  "use strict";

  /* Show the chosen resume file name next to the "Choose File" button */
  var fileInput = document.getElementById("afResume");
  var fileName = document.getElementById("afResumeName");
  if (fileInput && fileName) {
    fileInput.addEventListener("change", function () {
      var f = fileInput.files && fileInput.files[0];
      fileName.textContent = f ? f.name : "No file chosen";
      fileName.classList.toggle("has-file", !!f);
    });
  }

  /* Keep the contact number digits-only */
  var phone = document.getElementById("afPhone");
  if (phone) {
    phone.addEventListener("input", function () {
      var clean = phone.value.replace(/\D/g, "").slice(0, 10);
      if (clean !== phone.value) phone.value = clean;
    });
  }
})();

/* Departments with a single opening: show that job open whenever the department opens */
document.querySelectorAll('#deptList [id^="dept-"].collapse').forEach(function (dept) {
  dept.addEventListener('show.bs.collapse', function (e) {
    if (e.target !== dept || !window.bootstrap) return;
    var jobs = dept.querySelectorAll('.job-item .collapse');
    if (jobs.length === 1) bootstrap.Collapse.getOrCreateInstance(jobs[0], { toggle: false }).show();
  });
});
