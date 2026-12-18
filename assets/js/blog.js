/* Winways Chemtech – blog: category filter + share links */
(function () {
  "use strict";
  var btns = document.querySelectorAll(".blog-filter");
  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-filter");
      btns.forEach(function (x) { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", x === b); });
      document.querySelectorAll("[data-cat]").forEach(function (el) {
        var show = f === "all" || (" " + el.getAttribute("data-cat") + " ").indexOf(" " + f + " ") > -1;
        el.hidden = !show;
        if (show) el.classList.add("is-visible");
      });
    });
  });
  var url = encodeURIComponent(location.href), title = encodeURIComponent(document.title);
  document.querySelectorAll("[data-share]").forEach(function (a) {
    var k = a.getAttribute("data-share");
    if (k === "linkedin") a.href = "https://www.linkedin.com/sharing/share-offsite/?url=" + url;
    if (k === "whatsapp") a.href = "https://wa.me/?text=" + title + "%20" + url;
    if (k === "email") a.href = "mailto:?subject=" + title + "&body=" + url;
  });
})();
