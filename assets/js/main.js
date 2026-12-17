/* TribeLabz — premium interactions (vanilla, no deps) */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasIO = "IntersectionObserver" in window;

  /* ---- Year ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Stagger delays ---- */
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    var kids = group.querySelectorAll(":scope > .anim, :scope > * > .anim");
    kids.forEach(function (el, i) { el.style.transitionDelay = (i * 80) + "ms"; });
  });
  document.querySelectorAll(".section-title, .hero__title, .quote__text, .cta__panel h2").forEach(function (t) {
    t.querySelectorAll(".mask").forEach(function (m, i) { m.style.transitionDelay = (i * 90) + "ms"; });
  });

  /* ---- Reveal on scroll ---- */
  var reveals = document.querySelectorAll(".anim, .mask, .process__track");
  if (reduce || !hasIO) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---- Count-up ---- */
  var animateCount = function (el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = target + suffix; return; }
    var start = null, dur = 1500;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  var counters = document.querySelectorAll("[data-count]");
  if (!hasIO) { counters.forEach(animateCount); }
  else {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { animateCount(e.target); cObs.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cObs.observe(el); });
  }

  /* ---- Cinemagraph: lazy-load + play when visible ---- */
  if (!reduce && hasIO) {
    var vids = document.querySelectorAll(".cinema__video");
    var loadVideo = function (v) {
      if (v.dataset.loaded) return;
      v.dataset.loaded = "1";
      var webm = v.getAttribute("data-webm"), mp4 = v.getAttribute("data-mp4");
      if (webm) { var s1 = document.createElement("source"); s1.src = webm; s1.type = "video/webm"; v.appendChild(s1); }
      if (mp4) { var s2 = document.createElement("source"); s2.src = mp4; s2.type = "video/mp4"; v.appendChild(s2); }
      v.load();
    };
    var vObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target, cine = v.closest(".cinema");
        if (e.isIntersecting) {
          loadVideo(v);
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
          v.addEventListener("playing", function () { if (cine) cine.classList.add("is-playing"); }, { once: true });
        } else if (!v.paused) { v.pause(); }
      });
    }, { threshold: 0.25, rootMargin: "200px 0px" });
    vids.forEach(function (v) { vObs.observe(v); });
  }

  /* ---- Nav / scroll rail / parallax (single rAF) ---- */
  var nav = document.getElementById("nav");
  var fill = document.getElementById("scrollFill");
  var parallaxEls = [].map.call(document.querySelectorAll("[data-parallax]"), function (el) {
    return { el: el, speed: parseFloat(el.getAttribute("data-parallax")) || 0 };
  });
  var ticking = false;
  var vh = window.innerHeight;
  var onResize = function () { vh = window.innerHeight; };
  window.addEventListener("resize", onResize, { passive: true });

  var render = function () {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;

    if (nav) { if (y > 20) nav.classList.add("scrolled"); else nav.classList.remove("scrolled"); }

    if (fill) {
      var max = document.documentElement.scrollHeight - vh;
      fill.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    }

    if (!reduce) {
      for (var i = 0; i < parallaxEls.length; i++) {
        var p = parallaxEls[i], r = p.el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        var center = r.top + r.height / 2 - vh / 2;
        p.el.style.transform = "translate3d(0," + (center * p.speed).toFixed(2) + "px,0)";
      }
    }
  };
  var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(render); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  render();

  /* ---- Magnetic elements ---- */
  if (finePointer && !reduce) {
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var strength = 0.3;
      el.addEventListener("pointermove", function (ev) {
        var r = el.getBoundingClientRect();
        var mx = ev.clientX - (r.left + r.width / 2);
        var my = ev.clientY - (r.top + r.height / 2);
        el.style.transform = "translate(" + (mx * strength).toFixed(1) + "px," + (my * strength).toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ---- Custom cursor ---- */
  if (finePointer && !reduce) {
    var cursor = document.querySelector(".cursor");
    var dot = document.querySelector(".cursor__dot");
    var ring = document.querySelector(".cursor__ring");
    if (cursor && dot && ring) {
      var mx = 0, my = 0, rx = 0, ry = 0, raf;
      window.addEventListener("pointermove", function (e) {
        mx = e.clientX; my = e.clientY;
        cursor.style.opacity = "1";
        dot.style.transform = "translate(" + mx + "px," + my + "px) translate(-50%,-50%)";
        if (!raf) raf = requestAnimationFrame(followRing);
      });
      var followRing = function () {
        rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
        ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
        if (Math.abs(mx - rx) > 0.3 || Math.abs(my - ry) > 0.3) raf = requestAnimationFrame(followRing);
        else raf = null;
      };
      document.querySelectorAll("a, button, [data-magnetic]").forEach(function (el) {
        el.addEventListener("pointerenter", function () { cursor.classList.add("is-active"); });
        el.addEventListener("pointerleave", function () { cursor.classList.remove("is-active"); });
      });
    }
  }

  /* ---- Mobile menu ---- */
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.getElementById("mobileMenu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      menu.hidden = open;
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { toggle.setAttribute("aria-expanded", "false"); menu.hidden = true; });
    });
  }
})();
