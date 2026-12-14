/* Dwell Well Estates: phone and WhatsApp links, and the site-visit form. The number lives once, in <body data-wa>. */
(function () {
  "use strict";
  var num = (document.body.getAttribute("data-wa") || "").replace(/\D/g, "");
  if (!/^91\d{10}$/.test(num)) return;
  var hello = "Hi Dwell Well Estates, I found you on your website and I'd like to know more.";

  document.querySelectorAll("[data-wa-link]").forEach(function (a) {
    a.href = "https://wa.me/" + num + "?text=" + encodeURIComponent(hello);
    a.target = "_blank";
    a.rel = "noopener";
  });
  document.querySelectorAll("[data-tel-link]").forEach(function (a) { a.href = "tel:+" + num; });

  var form = document.getElementById("visit-form");
  if (!form) return;

  // Preselect a project when the link came from a project card (visit/?project=...)
  var params = new URLSearchParams(window.location.search);
  var wanted = params.get("project");
  var select = form.elements.project;
  if (wanted && select) {
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value === wanted) { select.selectedIndex = i; break; }
    }
  }

  var err = document.getElementById("form-error");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim().replace(/\s+/g, " ").slice(0, 60);
    var phone = form.elements.phone.value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    var project = select.value;
    var intent = (form.querySelector("input[name=intent]:checked") || {}).value || "Buy";
    var when = form.elements.when.value;

    var problems = [];
    if (name.length < 2) problems.push("your name");
    if (!/^[6-9]\d{9}$/.test(phone)) problems.push("a 10-digit mobile number");
    if (problems.length) {
      err.textContent = "Please add " + problems.join(" and ") + ".";
      err.hidden = false;
      (name.length < 2 ? form.elements.name : form.elements.phone).focus();
      return;
    }
    err.hidden = true;

    var msg = "Hi Dwell Well Estates, I'd like to book a site visit.\n" +
      "Name: " + name + "\nMobile: " + phone + "\nProject: " + project +
      "\nLooking to: " + intent + "\nPreferred time: " + when;
    window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
    form.classList.add("sent");
  });
})();
