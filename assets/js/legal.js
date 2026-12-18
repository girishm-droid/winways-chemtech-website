/* Winways Chemtech – Legal pages: close the mobile TOC after a link is chosen */
(function () {
  var toc = document.getElementById('tocList');
  if (!toc || !window.bootstrap) return;

  // Highlight the first entry at page top (scrollspy takes over once sections scroll in)
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (!toc.querySelector('.toc-link.active')) {
        var first = toc.querySelector('.toc-link');
        if (first) first.classList.add('active');
      }
    }, 150);
  });

  toc.addEventListener('click', function (e) {
    if (!e.target.closest('.toc-link')) return;
    if (window.matchMedia('(max-width: 991.98px)').matches && toc.classList.contains('show')) {
      bootstrap.Collapse.getOrCreateInstance(toc, { toggle: false }).hide();
    }
  });
})();
