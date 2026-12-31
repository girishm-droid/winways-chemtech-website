/* ==========================================================
   Winways Chemtech – site scripts (Bootstrap 5)
   ========================================================== */
(function () {
  "use strict";

  /* ---------- Page loader: fade out once the page has loaded ---------- */
  var loader = document.getElementById("siteLoader");
  if (loader) {
    var hideLoader = function () {
      if (loader.classList.contains("is-hidden")) return;
      loader.classList.add("is-hidden");
      setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 600);
    };
    if (document.readyState === "complete") hideLoader();
    else window.addEventListener("load", hideLoader);
    setTimeout(hideLoader, 3000); // never block the page for long on slow images
  }

  /* ---------- Deferred background video (starts after the page has loaded) ---------- */
  var deferVideos = document.querySelectorAll("video[data-defer-src]");
  if (deferVideos.length) {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var startVideos = function () {
      if (reduceMotion) return; // keep the poster image only
      deferVideos.forEach(function (v) {
        if (v.getAttribute("src")) return;
        v.src = v.getAttribute("data-defer-src");
        v.preload = "auto";
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      });
    };
    if (document.readyState === "complete") startVideos();
    else window.addEventListener("load", startVideos);
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Highlight current page in nav ---------- */
  var page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".site-header .nav-link[href]").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === page) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    } else if (href !== "#") {
      a.classList.remove("active");
      a.removeAttribute("aria-current");
    }
  });
  // section highlights: industry detail pages -> "Industries", About pages -> "About Us"
  var sectionOf = { "career-apply.html": "careers.html", "thank-you-career.html": "careers.html", "thank-you-contact.html": "contact.html" };
  var parentHref = /^industry-/.test(page) ? "industries.html" : /^blog-/.test(page) ? "blog.html" : sectionOf[page];
  if (parentHref) {
    var parentLink = document.querySelector('.site-header .nav-link[href="' + parentHref + '"]');
    if (parentLink) parentLink.classList.add("active");
  }
  document.querySelectorAll(".site-header .dropdown-item[href]").forEach(function (a) {
    if (a.getAttribute("href") === page) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
      var toggle = a.closest(".dropdown") && a.closest(".dropdown").querySelector(".dropdown-toggle");
      if (toggle) toggle.classList.add("active");
    }
  });

  /* ---------- Industries menu: applications | industries | products: hover an industry for its products, a product for its applications ---------- */
  var mega = document.querySelector(".site-header .nav-mega");
  if (mega) {
    var megaToggle = mega.querySelector(".dropdown-toggle");
    var wide = window.matchMedia("(min-width: 992px)");
    var canHover = window.matchMedia("(hover: hover)");
    var megaTimer, itemTimer, leaveTimer, moveX, moveY, still = true, sideways = false;
    var megaItems = mega.querySelectorAll(".mega__item");
    var megaProds = mega.querySelectorAll(".mega__prod");
    // opens one row of a list (or closes it again) and closes the others
    var openRow = function (item, open) {
      [].forEach.call(item.parentNode.children, function (i) {
        i.classList.toggle("is-open", open && i === item);
        i.querySelector(".mega__row").setAttribute("aria-expanded", String(open && i === item));
      });
    };
    // computer: all three panels are as high as the highest one, but never higher than the screen
    var megaBox = mega.querySelector(".mega");
    var fitMega = function (grow) {
      if (!wide.matches || !megaBox.offsetWidth) return;
      var room = window.innerHeight - megaBox.getBoundingClientRect().top - 12;
      megaBox.style.setProperty("--top", room + "px");
      var high = grow ? parseFloat(megaBox.style.getPropertyValue("--mh")) || 0 : 0;
      megaBox.style.setProperty("--mh", "0px");
      [megaBox].concat([].slice.call(mega.querySelectorAll(".mega__panel, .mega__apps"))).forEach(function (p) { high = Math.max(high, p.offsetHeight); });
      megaBox.style.setProperty("--mh", Math.min(high, Math.max(room, 0)) + "px");
    };
    // shows the applications of one product, or of the whole industry
    var showApps = function (prod) {
      megaProds.forEach(function (p) { p.classList.toggle("is-active", p === prod); });
      megaItems.forEach(function (i) { i.classList.toggle("has-prod", !!prod && i.contains(prod)); });
      fitMega(!!prod);
    };
    // computer: one industry is always open, so no panel is empty
    var readyMega = function () {
      if (!wide.matches) return;
      if (!mega.querySelector(".mega__item.is-open")) openRow(megaItems[0], true);
      fitMega(true);
    };
    // with a mouse the menu opens on hover, so a click on "Industries" opens the page itself
    var setToggle = function () {
      if (wide.matches && canHover.matches) { megaToggle.removeAttribute("data-bs-toggle"); megaToggle.removeAttribute("role"); megaToggle.removeAttribute("aria-expanded"); }
      else { megaToggle.setAttribute("data-bs-toggle", "dropdown"); megaToggle.setAttribute("role", "button"); if (!megaToggle.hasAttribute("aria-expanded")) megaToggle.setAttribute("aria-expanded", "false"); }
    };
    setToggle();
    if (wide.addEventListener) wide.addEventListener("change", setToggle);
    mega.addEventListener("shown.bs.dropdown", readyMega);
    mega.addEventListener("focusin", readyMega);
    // how the mouse moves: a sideways move is on its way to another panel. Rows can also slide under a still mouse
    mega.addEventListener("mousemove", function (e) {
      still = e.clientX === moveX && e.clientY === moveY;
      sideways = Math.abs(e.clientX - moveX) > Math.abs(e.clientY - moveY);
      moveX = e.clientX; moveY = e.clientY;
    }, true);
    megaItems.forEach(function (item) {
      var link = item.querySelector(".mega__row");
      link.setAttribute("role", "button");
      link.setAttribute("aria-expanded", "false");
      var pending = false;
      link.addEventListener("mousemove", function () {
        if (still || pending || !wide.matches || !canHover.matches) return;
        var open = item.classList.contains("is-open");
        if (open && !item.classList.contains("has-prod")) return;
        pending = true;
        clearTimeout(itemTimer);
        itemTimer = setTimeout(function () {
          pending = false;
          if (!open) openRow(item, true);
          showApps(null); // staying on the open industry brings back all its applications
        }, open ? 450 : sideways ? 320 : 110);
      });
      link.addEventListener("mouseleave", function () { if (pending) { pending = false; clearTimeout(itemTimer); } });
      link.addEventListener("click", function (e) {
        // mouse click opens the industry page; touch and keyboard open and close the list
        if (wide.matches && canHover.matches && e.detail > 0) return;
        e.preventDefault();
        openRow(item, wide.matches || !item.classList.contains("is-open"));
        showApps(null);
      });
    });
    megaProds.forEach(function (prod) {
      var link = prod.querySelector(".mega__row");
      // a mouse on its way to the applications may cross other products: wait longer before switching
      var waiting = false;
      link.addEventListener("mousemove", function () {
        if (still || waiting || !wide.matches || !canHover.matches || prod.classList.contains("is-active")) return;
        waiting = true;
        clearTimeout(megaTimer);
        megaTimer = setTimeout(function () { waiting = false; showApps(prod); }, sideways ? 280 : 70);
      });
      link.addEventListener("mouseleave", function () { waiting = false; clearTimeout(megaTimer); });
      link.addEventListener("focus", function () { if (wide.matches && canHover.matches) showApps(prod); });
      link.addEventListener("click", function (e) {
        if (!wide.matches) { // phone and tablet: open the applications below
          e.preventDefault();
          openRow(prod, !prod.classList.contains("is-open"));
        } else if (!canHover.matches && !prod.classList.contains("is-active")) { // wide touch screen: first tap shows the applications
          e.preventDefault();
          showApps(prod);
        }
      });
    });
    // leaving by accident does not close the menu at once; after that it closes even if a row was clicked
    mega.addEventListener("mouseleave", function () {
      if (!wide.matches || !canHover.matches) return;
      clearTimeout(megaTimer);
      mega.classList.add("is-leaving");
      leaveTimer = setTimeout(function () {
        mega.classList.remove("is-leaving", "is-closed");
        showApps(null);
        if (mega.contains(document.activeElement)) document.activeElement.blur();
      }, 220);
    });
    mega.addEventListener("mouseenter", function () { clearTimeout(leaveTimer); mega.classList.remove("is-leaving"); readyMega(); });
    // Esc closes the menu
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !wide.matches || !(mega.matches(":hover") || mega.contains(document.activeElement))) return;
      clearTimeout(itemTimer); clearTimeout(megaTimer);
      showApps(null);
      mega.classList.add("is-closed");
      if (mega.contains(document.activeElement)) megaToggle.focus();
    });
    mega.addEventListener("focusout", function (e) { if (!mega.contains(e.relatedTarget)) mega.classList.remove("is-closed"); });
    // open on the industry of the current page
    var megaHere = [].filter.call(mega.querySelectorAll(".mega__row[href], a.mega__app"), function (a) { return a.getAttribute("href") === page; });
    megaHere.forEach(function (a, n) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
      megaToggle.classList.add("active");
      if (!n) openRow(a.closest(".mega__item"), true);
    });
  }

  /* ---------- Close mobile offcanvas after choosing a link ---------- */
  var offcanvasEl = document.getElementById("mainNav");
  if (offcanvasEl && window.bootstrap) {
    offcanvasEl.querySelectorAll("a:not(.dropdown-toggle):not(.mega__row)").forEach(function (a) {
      a.addEventListener("click", function () {
        var oc = bootstrap.Offcanvas.getInstance(offcanvasEl);
        if (oc) oc.hide();
      });
    });
  }

  /* ---------- Customer logo carousel ---------- */
  // Customer logos – files live in assets/img/customers/<file>.png
  var LOGOS = [
    ["ultratech-cement", "UltraTech Cement"],
    ["asian-paints", "Asian Paints"],
    ["himalaya-herbals", "Himalaya Herbals"],
    ["acc", "ACC"],
    ["berger-paints", "Berger Paints"],
    ["emami", "Emami"],
    ["ramco-cement", "Ramco Cement"],
    ["jsw", "JSW"],
    ["birla-opus-paints", "Birla Opus Paints"],
    ["pidilite", "Pidilite"],
    ["agl", "AGL"],
    ["astral", "Astral"],
    ["kansai-nerolac", "Kansai Nerolac"],
    ["century-panels", "Century Panels"],
    ["indigo-paints", "Indigo Paints"],
    ["signify", "Signify"],
    ["jsw-paints", "JSW Paints"],
    ["saint-gobain", "Saint-Gobain"],
    ["jk-cement", "JK Cement"],
    ["kajaria", "Kajaria"],
    ["kemin", "Kemin"],
    ["hil", "HIL"],
    ["star-cement", "Star Cement"],
    ["birla-white", "Birla White"],
    ["shree-cement", "Shree Cement"],
    ["universal-quartz", "Universal Quartz"],
    ["cumi", "CUMI – Carborundum Universal"],
    ["mapei", "Mapei"],
    ["dr-batras", "Dr Batra's"],
    ["normet", "Normet"]
  ];

  var track = document.getElementById("logoTrack");
  if (track) {
    function addLogo(l, clone) {
      var item = document.createElement("div");
      item.className = "logo-item";
      if (clone) item.setAttribute("aria-hidden", "true");
      var box = document.createElement("div");
      box.className = "logo-item__img";
      var img = document.createElement("img");
      img.src = "assets/img/customers/" + l[0] + ".png";
      img.alt = clone ? "" : l[1];
      img.title = l[1];
      img.decoding = "async";
      box.appendChild(img);
      var line = document.createElement("span");
      line.className = "logo-item__line";
      item.appendChild(box);
      item.appendChild(line);
      track.appendChild(item);
    }
    // the list twice, so the marquee can loop without a gap
    LOGOS.forEach(function (l) { addLogo(l, false); });
    LOGOS.forEach(function (l) { addLogo(l, true); });

    /* Continuous marquee: logos glide left at a steady speed.
       Arrows jump one logo; hover / touch pauses. */
    var viewport = track.parentElement;
    var SPEED = 60;            // pixels per second
    var offset = 0;            // current shift (px, grows to the left)
    var nudge = 0;             // remaining arrow jump to animate
    var paused = false;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var last = null;

    function step() {
      var first = track.children[0];
      if (!first) return 0;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return first.getBoundingClientRect().width + gap;
    }
    function loopWidth() { return step() * LOGOS.length; }
    function render() {
      var w = loopWidth();
      if (w > 0) { offset = ((offset % w) + w) % w; }
      track.style.transform = "translateX(" + (-offset) + "px)";
    }
    function frame(ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      if (nudge !== 0) {
        var move = nudge * Math.min(1, dt * 8);
        if (Math.abs(nudge - move) < 0.5) { move = nudge; }
        offset += move; nudge -= move;
      } else if (!paused && !reduced) {
        offset += SPEED * dt;
      }
      render();
      requestAnimationFrame(frame);
    }

    track.style.transition = "none";
    var prev = document.querySelector(".lc-prev");
    var next = document.querySelector(".lc-next");
    if (prev) prev.addEventListener("click", function () { nudge -= step(); });
    if (next) next.addEventListener("click", function () { nudge += step(); });
    viewport.addEventListener("mouseenter", function () { paused = true; });
    viewport.addEventListener("mouseleave", function () { paused = false; });

    // swipe support
    var startX = null;
    viewport.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; paused = true; }, { passive: true });
    viewport.addEventListener("touchend", function (e) {
      if (startX !== null) {
        var dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) nudge += (dx < 0 ? 1 : -1) * step();
      }
      startX = null;
      paused = false;
    });

    requestAnimationFrame(frame);
  }
  /* ---------- Back to top button (markup in layout.js) ---------- */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    var footerEnd = document.querySelector(".footer-bottom");
    var toggleTop = function () {
      toTop.classList.toggle("is-visible", window.scrollY > 300);
      // lift the button above the copyright line so it never covers its links
      var lift = footerEnd ? Math.max(0, window.innerHeight - footerEnd.getBoundingClientRect().top) : 0;
      toTop.style.marginBottom = lift + "px";
      // the ring fills from 0 to 100% as the page is scrolled
      var room = document.documentElement.scrollHeight - window.innerHeight;
      var done = room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0;
      toTop.style.setProperty("--scrolled", (done * 100).toFixed(1));
    };
    window.addEventListener("scroll", toggleTop, { passive: true });
    window.addEventListener("resize", toggleTop);
    toggleTop();
    toTop.addEventListener("click", function () {
      var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealTargets = document.querySelectorAll(
    ".section-head, .industry-card, .sourcing-text, .commit-item, .commit-img, .customers-head, .india-map, .cta-card, [data-reveal]"
  );
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-visible");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealTargets.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (el.classList.contains("industry-card") ? (i % 4) * 80 : 0) + "ms";
      io.observe(el);
    });
  }

  /* ---------- Tooltips (e.g. brand icons on the Industries page) ---------- */
  if (window.bootstrap && bootstrap.Tooltip) {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
      new bootstrap.Tooltip(el, { customClass: "ww-tooltip", trigger: "hover focus" });
    });
  }

  /* ---------- Image captcha on every form ----------
     Draws a random 5-character code on a <canvas>; the visitor types it in.
     Self-contained: no Google account, key or network needed.             */
  var CAPTCHA_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // no 0/O, 1/I look-alikes

  function drawCaptcha(wrap) {
    var canvas = wrap.querySelector(".ww-captcha__img");
    if (!canvas || !canvas.getContext) return;
    var code = "";
    for (var i = 0; i < 5; i++) code += CAPTCHA_CHARS.charAt(Math.floor(Math.random() * CAPTCHA_CHARS.length));
    wrap.setAttribute("data-code", code);
    var ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#eef6fb"); bg.addColorStop(1, "#dbeaf5");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // noise lines and dots
    for (var l = 0; l < 6; l++) {
      ctx.strokeStyle = "rgba(35, 62, 129, " + (0.15 + Math.random() * 0.25) + ")";
      ctx.lineWidth = 1 + Math.random();
      ctx.beginPath();
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.bezierCurveTo(Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h);
      ctx.stroke();
    }
    for (var d = 0; d < 40; d++) {
      ctx.fillStyle = "rgba(26, 156, 197, " + Math.random() * 0.5 + ")";
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    // characters, each rotated and shifted a little
    var colors = ["#233e81", "#1a9cc5", "#031b4e", "#1588b8"];
    var step = (w - 24) / code.length;
    for (var c = 0; c < code.length; c++) {
      ctx.save();
      ctx.translate(14 + step * c + step / 2, h / 2 + (Math.random() * 10 - 5));
      ctx.rotate((Math.random() * 40 - 20) * Math.PI / 180);
      ctx.font = "700 " + (24 + Math.floor(Math.random() * 6)) + "px 'Josefin Sans', Arial, sans-serif";
      ctx.fillStyle = colors[c % colors.length];
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(code.charAt(c), 0, 2);
      ctx.restore();
    }
    var input = wrap.querySelector(".ww-captcha__input");
    if (input) input.value = "";
  }

  document.querySelectorAll(".ww-captcha").forEach(function (wrap) {
    drawCaptcha(wrap);
    // redraw once the web font has loaded so the letters use Josefin Sans
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawCaptcha(wrap); });
    var btn = wrap.querySelector(".ww-captcha__refresh");
    if (btn) btn.addEventListener("click", function () { drawCaptcha(wrap); var i = wrap.querySelector(".ww-captcha__input"); if (i) i.focus(); });
    var input = wrap.querySelector(".ww-captcha__input");
    if (input) input.addEventListener("input", function () {
      wrap.classList.remove("is-invalid");
      var err = wrap.querySelector(".ww-captcha__error"); if (err) err.hidden = true;
    });
  });

  function captchaPassed(form) {
    var wrap = form.querySelector(".ww-captcha");
    if (!wrap) return true;                                        // form without a captcha
    var input = wrap.querySelector(".ww-captcha__input");
    var code = wrap.getAttribute("data-code") || "";
    return !!input && input.value.trim().toUpperCase() === code;
  }
  /* ---------- Bootstrap form validation (contact / partner / career forms) ---------- */
  document.querySelectorAll("form.needs-validation").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      var fieldsOk = form.checkValidity();
      var captchaOk = captchaPassed(form);
      var wrap = form.querySelector(".ww-captcha");
      if (wrap) {
        var err = wrap.querySelector(".ww-captcha__error");
        if (err) err.hidden = captchaOk;
        wrap.classList.toggle("is-invalid", !captchaOk);
        if (!captchaOk && wrap.querySelector(".ww-captcha__input").value.trim() !== "") drawCaptcha(wrap);
      }
      if (!fieldsOk || !captchaOk) {
        e.preventDefault();
        e.stopPropagation();
        if (fieldsOk && !captchaOk && wrap) wrap.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      form.classList.add("was-validated");
    });
  });
})();
