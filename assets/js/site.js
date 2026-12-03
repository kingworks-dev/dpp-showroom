/* Detailing Pros of Peoria, V2 Showroom. No dependencies. Works with JS off (content is visible by default). */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll reveal, with fallbacks so content is never stuck hidden ---------- */
  function revealAll() {
    var els = doc.querySelectorAll(".reveal:not(.in), .kicker:not(.in)");
    for (var i = 0; i < els.length; i++) els[i].classList.add("in");
  }

  function initReveal() {
    var els = doc.querySelectorAll(".reveal, .kicker");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealAll();
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add("in");
          io.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
    // Timed fallback: whatever has not revealed after 2.5s is shown anyway.
    window.setTimeout(revealAll, 2500);
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    var btn = doc.querySelector("[data-menu]");
    var menu = doc.getElementById("mobile-menu");
    if (!btn || !menu) return;
    var use = btn.querySelector("use");

    function setOpen(open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (use) use.setAttribute("href", open ? "#i-close" : "#i-menu");
      if (open) {
        menu.hidden = false;
        menu.classList.add("open");
      } else {
        menu.classList.remove("open");
        menu.hidden = true;
      }
    }

    btn.addEventListener("click", function () {
      setOpen(btn.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setOpen(false);
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) setOpen(false);
    });
  }

  /* ---------- Service finder: answers come only from the copy ---------- */
  var VEHICLE = {
    car: "Car",
    truck: "Truck or SUV",
    rv: "RV",
    boat: "Boat",
    moto: "Motorcycle"
  };
  var GOAL = {
    refresh: "Quick refresh",
    full: "Full clean",
    premium: "Complete detail",
    coating: "Long-term protection",
    specific: "One specific job"
  };
  var WHERE = {
    shop: "In our shop, 11004 State St, Mossville, IL",
    mobile: "We come to you with mobile detailing",
    pickup: "Fully insured pickup and drop-off"
  };
  var PACKAGE_TEXT = {
    maintenance: {
      title: "Maintenance Detail",
      text: "Call to confirm what is included for your vehicle.",
      row: "maintenance"
    },
    standard: {
      title: "Standard Detail",
      text: "Call to confirm what Standard Detail includes for your vehicle, and we quote it by phone.",
      row: "standard"
    },
    premium: {
      title: "Premium Detail",
      text: "Complete hand wash, clear coat decontamination, engine bay cleaning, windows, mirrors and tire shine, vacuum and blowout, and more.",
      row: "premium"
    },
    misc: {
      title: "Misc. Vehicles",
      text: "For RVs, boats and motorcycles. Call to confirm the scope, what is included and the price for your vehicle.",
      row: "misc"
    },
    coating: {
      title: "System X Ceramic Coating",
      text: "Partial paint correction and a complete interior and exterior detail, then a System X coating with a registered warranty: 3-year, 6-year or Lifetime.",
      row: null
    },
    specific: {
      title: "À la carte",
      text: "Pick and choose from our à la carte services below.",
      row: null
    }
  };

  function checked(form, name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : null;
  }

  function pickPackage(vehicle, goal) {
    if (goal === "specific") return "specific";
    if (goal === "coating") return "coating";
    if (goal === "refresh") return vehicle === "car" || vehicle === "truck" ? "maintenance" : "misc";
    if (goal === "full") return vehicle === "car" || vehicle === "truck" ? "standard" : "misc";
    if (goal === "premium") return vehicle === "car" || vehicle === "truck" ? "premium" : "misc";
    return "maintenance";
  }

  function initFinder() {
    var form = doc.getElementById("finder");
    if (!form) return;
    var label = doc.getElementById("out-label");
    var title = doc.getElementById("out-title");
    var text = doc.getElementById("out-text");
    var where = doc.getElementById("out-where");
    var carte = doc.getElementById("out-carte");
    var rows = doc.querySelectorAll(".pkg-table tr[data-pkg]");

    function update() {
      var vehicle = checked(form, "veh") || "car";
      var goal = checked(form, "goal") || "refresh";
      var place = checked(form, "where") || "shop";
      var pkg = PACKAGE_TEXT[pickPackage(vehicle, goal)];

      label.textContent = VEHICLE[vehicle] + " · " + GOAL[goal] + " · " + (place === "shop" ? "In our shop" : place === "mobile" ? "Mobile" : "Pickup and drop-off");
      title.textContent = pkg.title;
      text.textContent = pkg.text;
      where.textContent = WHERE[place];
      carte.hidden = goal !== "specific";

      for (var i = 0; i < rows.length; i++) {
        rows[i].classList.toggle("is-hit", pkg.row !== null && rows[i].getAttribute("data-pkg") === pkg.row);
      }
    }

    form.addEventListener("change", update);
    update();
  }

  /* ---------- Quote form: front-end only. No backend, nothing stored, nothing sent. ---------- */
  function initQuote() {
    var form = doc.getElementById("qform");
    if (!form) return;
    var status = doc.getElementById("form-status");
    var nameIn = form.elements.name;
    var phoneIn = form.elements.phone;
    var eName = doc.getElementById("e-name");
    var ePhone = doc.getElementById("e-phone");

    function validate() {
      var ok = true;
      var nameVal = nameIn.value.trim();
      var phoneDigits = phoneIn.value.replace(/\D/g, "");

      eName.textContent = "";
      ePhone.textContent = "";
      nameIn.removeAttribute("aria-invalid");
      phoneIn.removeAttribute("aria-invalid");

      if (!nameVal) {
        eName.textContent = "Please enter your name.";
        nameIn.setAttribute("aria-invalid", "true");
        ok = false;
      }
      if (phoneDigits.length < 10) {
        ePhone.textContent = "Please enter a 10-digit phone number, so we can reply by phone.";
        phoneIn.setAttribute("aria-invalid", "true");
        ok = false;
      }
      return ok;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) {
        var first = form.querySelector('[aria-invalid="true"]');
        if (first) first.focus();
        return;
      }
      status.hidden = false;
      status.innerHTML = "";
      var b = doc.createElement("b");
      b.textContent = "Request noted, thank you.";
      var p = doc.createElement("span");
      p.textContent = "We reply by phone to confirm. This page does not send requests yet, so please also call (309) 231-1743.";
      status.appendChild(b);
      status.appendChild(p);
      status.setAttribute("tabindex", "-1");
      status.focus();
    });
  }

  /* ---------- Page progress line along the top edge ---------- */
  function initProgress() {
    var bar = doc.querySelector(".progress");
    if (!bar) return;
    var ticking = false;
    function frame() {
      ticking = false;
      var span = root.scrollHeight - window.innerHeight;
      var p = span > 0 ? Math.min(1, Math.max(0, window.scrollY / span)) : 0;
      bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(frame); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    frame();
  }

  /* ---------- Number counters: run once when the number is seen; the final text is already in the HTML ---------- */
  function initCounters() {
    var els = doc.querySelectorAll("[data-count]");
    if (!els.length || reduceMotion || !("IntersectionObserver" in window)) return;

    function run(el) {
      var target = parseFloat(el.getAttribute("data-count")) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      var finalText = el.textContent;
      var unit = target >= 1000 ? "k" : "";
      function show(v) {
        var n = target >= 1000 ? Math.round(v / 100) / 10 : Math.round(v);
        el.textContent = n + unit + suffix;
      }
      var t0 = null;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var t = Math.min(1, (ts - t0) / 1400);
        var e = 1 - Math.pow(1 - t, 3);
        if (t < 1) {
          show(target * e);
          window.requestAnimationFrame(step);
        } else {
          el.textContent = finalText;
        }
      }
      show(0);
      window.requestAnimationFrame(step);
    }

    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          run(entries[i].target);
          io.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.6 });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  }

  /* ---------- Pinned System X warranty: the three terms build as you scroll (desktop, motion allowed) ---------- */
  function initPin() {
    var wpin = doc.getElementById("wpin");
    if (!wpin) return;
    var stage = wpin.querySelector(".wstage");
    var bar = wpin.querySelector(".wprog i");
    var cells = wpin.querySelectorAll(".wcell");
    var mq = window.matchMedia ? window.matchMedia("(min-width: 900px)") : null;
    var ticking = false;

    function frame() {
      ticking = false;
      if (!root.classList.contains("pin")) return;
      var span = wpin.offsetHeight - stage.offsetHeight;
      var p = span > 0 ? (104 - wpin.getBoundingClientRect().top) / span : 1;
      p = Math.min(1, Math.max(0, p));
      bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      for (var i = 0; i < cells.length; i++) {
        cells[i].classList.toggle("on", p >= i / cells.length - 0.001);
      }
    }
    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(frame); }
    }
    function enable() {
      var on = !reduceMotion && (!mq || mq.matches);
      root.classList.toggle("pin", on);
      if (!on) {
        for (var i = 0; i < cells.length; i++) cells[i].classList.remove("on");
      }
      frame();
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { enable(); });
    if (mq && mq.addEventListener) mq.addEventListener("change", enable);
    enable();
  }

  /* ---------- Gentle parallax on the two photos (skipped with reduced motion) ---------- */
  function initParallax() {
    if (reduceMotion) return;
    var imgs = doc.querySelectorAll(".hero-photo img, .intro-photo img");
    if (!imgs.length) return;
    var ticking = false;
    function frame() {
      ticking = false;
      var vh = window.innerHeight || root.clientHeight;
      for (var i = 0; i < imgs.length; i++) {
        var box = imgs[i].parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) continue;
        var offset = box.top + box.height / 2 - vh / 2;
        var max = box.height * 0.05;
        var y = Math.max(-max, Math.min(max, -offset * 0.1));
        imgs[i].style.transform = "translate3d(0," + y.toFixed(1) + "px,0) scale(1.12)";
      }
    }
    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(frame); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    frame();
  }

  /* ---------- Magnetic buttons on fine pointers (skipped with reduced motion) ---------- */
  function initMagnet() {
    if (reduceMotion || !window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var btns = doc.querySelectorAll(".btn");
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        b.addEventListener("pointermove", function (e) {
          var r = b.getBoundingClientRect();
          var x = (e.clientX - (r.left + r.width / 2)) * 0.18;
          var y = (e.clientY - (r.top + r.height / 2)) * 0.25;
          b.style.setProperty("--mx", x.toFixed(1) + "px");
          b.style.setProperty("--my", y.toFixed(1) + "px");
        });
        b.addEventListener("pointerleave", function () {
          b.style.setProperty("--mx", "0px");
          b.style.setProperty("--my", "0px");
        });
      })(btns[i]);
    }
  }

  function start() {
    root.classList.add("js");
    initReveal();
    initMenu();
    initFinder();
    initQuote();
    initProgress();
    initCounters();
    initPin();
    initParallax();
    initMagnet();
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start);
  else start();
})();
