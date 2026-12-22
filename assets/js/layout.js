/* ==========================================================
   Winways Chemtech – loads the shared header & footer on every page

   To change the header or menu:  edit  header.html
   To change the footer:          edit  footer.html
   (both are next to index.html; every page picks the change up)

   Each page has:   <script src="assets/js/layout.js" data-part="header"></script>
             and:   <script src="assets/js/layout.js" data-part="footer"></script>

   The part is read while the page loads, so it appears together with
   the page and script.js finds it ready. This needs a web server: when
   a page is opened directly from disk, browsers block reading the files.
   ========================================================== */
(function () {
  "use strict";

  var me = document.currentScript;
  if (!me) return;
  var part = me.getAttribute("data-part");
  if (part !== "header" && part !== "footer") return;

  try {
    var req = new XMLHttpRequest();
    req.open("GET", part + ".html", false);
    req.setRequestHeader("Cache-Control", "no-cache"); // edits show at once
    req.send();
    // the class check keeps an error page from being inserted
    if (req.status !== 200 || req.responseText.indexOf('class="site-' + part) === -1) throw new Error("status " + req.status);
    me.insertAdjacentHTML("beforebegin", req.responseText);
  } catch (err) {
    console.error("Could not load " + part + ".html. Open the website through a web server.", err);
  }
})();
