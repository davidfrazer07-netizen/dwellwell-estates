/* Shared site menu (26 Dec 2026): builds the phone dropdown from the page's own nav links. */
(function () {
  var nav = document.querySelector("header.nav"); if (!nav) return;
  var right = nav.querySelector(".right"); var list = nav.querySelector("ul"); if (!right || !list) return;
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "burger"; btn.setAttribute("aria-label", "Menu");
  btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "mmenu"); btn.innerHTML = "<i></i>";
  right.appendChild(btn);
  var panel = document.createElement("nav"); panel.className = "mmenu"; panel.id = "mmenu"; panel.setAttribute("aria-label", "Site menu");
  list.querySelectorAll("a").forEach(function (a) { var c = a.cloneNode(true); c.removeAttribute("style"); panel.appendChild(c); });
  var cta = right.querySelector(".btn:not(.keep)"); if (cta) { var hr = document.createElement("hr"); panel.appendChild(hr);
    var k = cta.cloneNode(true); k.className = "cta"; panel.appendChild(k); }
  nav.appendChild(panel);
  function set(open) { panel.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); }
  btn.addEventListener("click", function (e) { e.stopPropagation(); set(!panel.classList.contains("open")); });
  panel.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
  document.addEventListener("click", function (e) { if (!panel.contains(e.target)) set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); btn.focus(); } });
  window.addEventListener("hashchange", function () { set(false); });
})();
