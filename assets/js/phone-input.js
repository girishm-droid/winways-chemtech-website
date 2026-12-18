/* ==========================================================
   Winways Chemtech – phone number field with country flag + code
   ----------------------------------------------------------
   Uses intl-tel-input 24.8.2 (loaded from jsDelivr on the form pages).
   Any <input type="tel" class="ww-tel"> becomes:
     [ flag ▾ | +91 | number ]   with a searchable country list.

   Field names sent to the API stay the same:
     data-cc-name="country_code"  -> hidden field with the dial code, e.g. "+91"
     data-full-name="phone"       -> hidden field with "+91 9876543210"
                                     (the visible box then has no name of its own)
   Load this file BEFORE script.js and website-forms.js.
   ========================================================== */
(function () {
  "use strict";
  if (!window.intlTelInput) return;

  // Countries Winways deals with most, shown first in the list
  var TOP = ["in", "ae", "cn", "de", "es", "it", "sg", "tr", "us", "gb", "jp", "kr"];

  document.querySelectorAll("input.ww-tel").forEach(function (input) {
    var form = input.form;

    function hidden(name) {
      if (!name || !form) return null;
      var el = form.querySelector('input[type="hidden"][name="' + name + '"]');
      if (!el) {
        el = document.createElement("input");
        el.type = "hidden";
        el.name = name;
        input.insertAdjacentElement("afterend", el);
      }
      return el;
    }
    var ccField = hidden(input.getAttribute("data-cc-name"));
    var fullField = hidden(input.getAttribute("data-full-name"));

    var iti = window.intlTelInput(input, {
      initialCountry: input.getAttribute("data-country") || "in",
      separateDialCode: true,
      countrySearch: true,
      countryOrder: TOP,
      autoPlaceholder: "off",
      formatOnDisplay: false
    });

    function sync() {
      var data = iti.getSelectedCountryData() || {};
      var code = data.dialCode ? "+" + data.dialCode : "";
      var digits = input.value.replace(/\D+/g, "");
      if (input.value !== digits) input.value = digits;          // numbers only

      // India: exactly 10 digits; other countries: 6–14 digits
      if (data.iso2 === "in") { input.pattern = "[0-9]{10}"; input.maxLength = 10; }
      else { input.pattern = "[0-9]{6,14}"; input.maxLength = 14; }

      if (ccField) ccField.value = code;
      if (fullField) fullField.value = digits ? (code + " " + digits) : "";
    }

    input.setAttribute("inputmode", "numeric");
    input.addEventListener("input", sync);
    input.addEventListener("countrychange", sync);
    if (form) form.addEventListener("submit", sync, true);   // runs before the form scripts
    sync();
  });
})();
