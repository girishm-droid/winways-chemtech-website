/* ==========================================================
   Winways Chemtech – shared header & footer (used by every page)
   Edit the header or footer HERE once; all 22 pages pick it up.
   Each page has:   <script src="assets/js/layout.js" data-part="header"></script>
             and:   <script src="assets/js/layout.js" data-part="footer"></script>
   The markup is written in place while the page loads, so it also
   works when the files are opened directly from disk (no server).
   ========================================================== */
(function () {
  "use strict";

  var HEADER = `
  <!-- ============ HEADER / NAV ============ -->
  <header class="site-header fixed-top">
    <nav class="navbar navbar-expand-lg">
      <div class="container-xl">
        <a class="navbar-brand" href="index.html">
          <img src="assets/img/logo-winways.png" alt="Winways Chemtech" width="188" height="45">
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="offcanvas" data-bs-target="#mainNav" aria-controls="mainNav" aria-label="Open menu">
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="offcanvas offcanvas-end" tabindex="-1" id="mainNav" aria-labelledby="mainNavLabel">
          <div class="offcanvas-header">
            <img src="assets/img/logo-winways.png" alt="Winways Chemtech" width="150" height="36" id="mainNavLabel">
            <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
          </div>
          <div class="offcanvas-body">
            <ul class="navbar-nav ms-auto align-items-lg-center">
              <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
              <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  About Us <img src="assets/img/chevron.svg" class="nav-chevron" alt="" width="16" height="16">
                </a>
                <ul class="dropdown-menu nav-dropdown">
                  <li>
                    <a class="dropdown-item" href="about.html">
                      <span class="dd-icon"><i class="bi bi-buildings"></i></span> Who We Are
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item" href="supplier-partner.html">
                      <span class="dd-icon"><i class="bi bi-people"></i></span> For Supplier Partner
                    </a>
                  </li>
                </ul>
              </li>
              <li class="nav-item"><a class="nav-link" href="industries.html">Industries</a></li>
              <li class="nav-item"><a class="nav-link" href="blog.html">Blog</a></li>
              <li class="nav-item"><a class="nav-link" href="careers.html">Careers</a></li>
              <li class="nav-item"><a class="nav-link" href="contact.html">Contact Us</a></li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  </header>
`;

  var FOOTER = `
  <!-- ============ FOOTER ============ -->
  <footer class="site-footer">
    <div class="container-xl">
      <div class="row gy-5 footer-top">
        <div class="col-md-6 col-lg-5">
          <p class="footer-kicker">CONTACT US</p>
          <a href="tel:+912225006800" class="footer-phone">+91 22 2500 6800</a>
          <a href="mailto:support@winwayschemtech.com" class="footer-email">support@winwayschemtech.com</a>
          <address class="footer-text footer-address">A-316/317, Kanara Business Centre (KBC),<br>Laxmi Nagar, Ghatkopar (E),<br>Mumbai - 400075. INDIA</address>
          <div class="footer-social">
            <a href="https://www.linkedin.com/company/winways-chemtech/" target="_blank" rel="noopener" aria-label="LinkedIn"><i class="bi bi-linkedin"></i></a>            <a href="https://www.indiamart.com/winwayschemtech/" target="_blank" rel="noopener" aria-label="IndiaMART" class="footer-social__im"><img src="assets/img/icons/indiamart.png" alt="" width="20" height="20"></a>
          </div>
          <h4 class="footer-heading mt-4 pt-lg-3">About us</h4>
          <p class="footer-text mb-0">Winways Chemtech is a chemical distribution company connecting global chemical manufacturers with Indian industries through reliable sourcing, distribution and technical expertise.</p>
        </div>
        <div class="col-12 col-md-3 col-lg-3">
          <h4 class="footer-heading">Useful links</h4>
          <ul class="footer-links list-unstyled">
            <li><a href="index.html">Home</a></li>
            <li><a href="about.html">About us</a></li>
            <li><a href="industries.html">Industries</a></li>
            <li><a href="careers.html">Careers</a></li>
            <li><a href="contact.html">Contact us</a></li>
            <li><a href="blog.html">Blog</a></li>
            <li><a href="partner.html">Partner with us</a></li>
          </ul>
        </div>
        <div class="col-12 col-md-3 col-lg-3">
          <h4 class="footer-heading">Industries</h4>
          <ul class="footer-links list-unstyled">
            <li><a href="industry-dry-mortars.html">Dry Mortars and Construction Chemicals</a></li>
            <li><a href="industry-paints.html">Paints, Inks and Coatings</a></li>
            <li><a href="industry-personal-care.html">Home, Personal Care and Cosmetics</a></li>
            <li><span class="footer-text-item">Food and Food Ingredients</span></li>
            <li><span class="footer-text-item">Adhesives and Sealants</span></li>
            <li><span class="footer-text-item">Rubber and Rubber Components</span></li>
            <li><span class="footer-text-item">Lubricants</span></li>
            <li><span class="footer-text-item">Industrial Applications</span></li>
          </ul>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container-xl d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
        <p class="mb-0">© Copyright <span id="year">2026</span> Winways Chemtech All Rights Reserved</p>
        <ul class="list-unstyled d-flex gap-4 mb-0">
          <li><a href="terms.html">Terms and conditions</a></li>
          <li><a href="privacy.html">Privacy policy</a></li>
        </ul>
      </div>
    </div>
  </footer>
  <!-- back to top (shown after scrolling; behaviour in script.js) -->
  <button type="button" class="to-top" id="toTop" aria-label="Back to top" title="Back to top">
    <svg class="to-top__ring" viewBox="0 0 62 62" fill="none" stroke-width="5" aria-hidden="true"><circle cx="31" cy="31" r="27"/><circle class="to-top__fill" cx="31" cy="31" r="27" pathLength="100"/></svg>
    <span class="to-top__dot"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4.5M5 11.5l7-7 7 7"/></svg></span>
  </button>
`;

  var me = document.currentScript;
  if (!me) return;
  var part = me.getAttribute("data-part");
  if (part === "header") me.insertAdjacentHTML("beforebegin", HEADER);
  if (part === "footer") me.insertAdjacentHTML("beforebegin", FOOTER);
})();