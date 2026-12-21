/* Winways Chemtech – blog: category filter + share links */
(function () {
  "use strict";
  var btns = document.querySelectorAll(".blog-filter");
  var feature = document.querySelector(".blog-feature");
  var made = null; // wide card built from a grid card for the active tab
  var source = null; // grid column that card was built from

  function has(el, f) {
    return f === "all" || (" " + el.getAttribute("data-cat") + " ").indexOf(" " + f + " ") > -1;
  }

  // Build the wide featured card from a normal grid card
  function wide(col) {
    var card = col.querySelector(".blog-card");
    var img = card.querySelector(".blog-card__img");
    var a = document.createElement("a");
    a.className = "blog-feature is-visible";
    a.href = card.getAttribute("href");
    a.setAttribute("data-cat", col.getAttribute("data-cat"));
    var pic = document.createElement("span");
    pic.className = "blog-feature__img" + (img.classList.contains("blog-card__img--contain") ? " blog-feature__img--contain" : "");
    var im = img.querySelector("img").cloneNode(true);
    im.removeAttribute("loading");
    var h3 = card.querySelector("h3");
    if (!im.getAttribute("alt")) im.setAttribute("alt", h3.textContent);
    pic.appendChild(im);
    var body = document.createElement("span");
    body.className = "blog-feature__body";
    var h2 = document.createElement("h2");
    h2.innerHTML = h3.innerHTML;
    var meta = card.querySelector(".blog-meta").cloneNode(true);
    meta.classList.add("mb-3");
    body.appendChild(card.querySelector(".blog-tag").cloneNode(true));
    body.appendChild(h2);
    body.appendChild(card.querySelector("p").cloneNode(true));
    body.appendChild(meta);
    body.appendChild(card.querySelector(".blog-more").cloneNode(true));
    a.appendChild(pic);
    a.appendChild(body);
    return a;
  }

  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-filter");
      btns.forEach(function (x) { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", x === b); });
      if (made) { made.remove(); made = null; }
      if (source) { source.hidden = false; source = null; }
      var cols = document.querySelectorAll(".blog-grid [data-cat]");
      cols.forEach(function (el) {
        var show = has(el, f);
        el.hidden = !show;
        if (show) el.classList.add("is-visible");
      });
      if (!feature) return;
      // The first article of the tab is always shown as the wide card
      if (has(feature, f)) {
        feature.hidden = false;
        feature.classList.add("is-visible");
      } else {
        feature.hidden = true;
        for (var i = 0; i < cols.length; i++) {
          if (!cols[i].hidden) { source = cols[i]; break; }
        }
        if (source) {
          made = wide(source);
          source.hidden = true;
          feature.parentNode.insertBefore(made, feature.nextSibling);
        }
      }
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
