/* ==========================================================
   Winways Chemtech – Applications slider (Industries page)
   Works like the home page customer slider: the tiles glide
   left on their own, the arrows jump one column, hover / focus
   / touch pauses, swipe moves it. One row of tiles.
   Markup: [data-app-slider] > .app-slider__viewport > .app-slider__track > .app-slide
           buttons .as-prev / .as-next inside [data-app-slider]
           data-step on the slider moves one whole tile at a time instead of gliding
           data-fit stops the slider and hides the arrows while every tile fits in view
   ========================================================== */
(function () {
  "use strict";
  var ROWS = 1; // or data-rows="2" on the slider
  var SPEED = 40; // pixels per second

  document.querySelectorAll("[data-app-slider]").forEach(function (root) {
    var track = root.querySelector(".app-slider__track");
    var viewport = root.querySelector(".app-slider__viewport");
    if (!track || !viewport) return;
    var slides = Array.prototype.slice.call(track.children);
    var count = slides.length;
    if (!count) return;
    var rows = parseInt(root.getAttribute("data-rows"), 10) || ROWS;
    // when the last column would be half empty, run the list once per row before looping, so every column is full
    var runs = count % rows ? rows : 1;
    var columns = count * runs / rows;

    // every run twice, so it can loop without a gap (copies are hidden from screen readers and keyboard)
    function addCopy(s) {
      var c = s.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      c.querySelectorAll("a, button").forEach(function (a) { a.setAttribute("tabindex", "-1"); });
      c.querySelectorAll("img").forEach(function (im) { im.alt = ""; });
      track.appendChild(c);
    }
    for (var n = 1; n < runs * 2; n++) slides.forEach(addCopy);

    var offset = 0, nudge = 0, paused = false, last = null;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var fit = root.hasAttribute("data-fit"), still = false;
    function checkFit() {
      var s = step();
      if (!s) return;
      still = Math.round((viewport.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)) / s) >= count;
      root.classList.toggle("is-static", still);
      if (still) offset = nudge = 0;
    }

    var stepped = root.hasAttribute("data-step"), lastStep = 0;

    function step() {
      var first = track.children[0];
      if (!first) return 0;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return first.getBoundingClientRect().width + gap;
    }
    function render() {
      var w = step() * columns;
      if (w > 0) offset = ((offset % w) + w) % w;
      track.style.transform = "translateX(" + (-offset) + "px)";
    }
    function frame(ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      if (nudge !== 0) {
        var move = nudge * Math.min(1, dt * 8);
        if (Math.abs(nudge - move) < 0.5) move = nudge;
        offset += move; nudge -= move;
      } else if (stepped) {
        var s = step();
        if (s > 0 && s !== lastStep) { // first run, or the screen was resized
          if (lastStep) offset = Math.round(offset / lastStep) * s;
          lastStep = s;
        }
      } else if (!paused && !reduced) {
        offset += SPEED * dt;
      }
      render();
      requestAnimationFrame(frame);
    }

    var prev = root.querySelector(".as-prev");
    var next = root.querySelector(".as-next");
    if (prev) prev.addEventListener("click", function () { nudge -= step(); });
    if (next) next.addEventListener("click", function () { nudge += step(); });
    viewport.addEventListener("mouseenter", function () { paused = true; });
    viewport.addEventListener("mouseleave", function () { paused = false; });
    viewport.addEventListener("focusin", function () { paused = true; });
    viewport.addEventListener("focusout", function () { paused = false; });

    var startX = null;
    viewport.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; paused = true; }, { passive: true });
    viewport.addEventListener("touchend", function (e) {
      if (startX !== null) {
        var dx = e.changedTouches[0].clientX - startX;
        if (!still && Math.abs(dx) > 30) nudge += dx < 0 ? step() : -step();
      }
      startX = null;
      setTimeout(function () { paused = false; }, 2500);
    }, { passive: true });

    if (stepped) {
      if (!reduced) setInterval(function () { if (!paused && !still && nudge === 0 && !document.hidden) nudge += step(); }, 3000);
      viewport.addEventListener("focusin", function (e) { // keyboard: bring the focused tile into view
        var s = step(), i = Array.prototype.indexOf.call(track.children, e.target.closest(".app-slide"));
        viewport.scrollLeft = 0;
        if (s > 0 && i > -1 && !still && !e.target.matches(":active")) nudge = i * s - offset;
      });
    }

    if (fit) {
      checkFit();
      window.addEventListener("resize", checkFit);
    }

    requestAnimationFrame(frame);
  });
})();
