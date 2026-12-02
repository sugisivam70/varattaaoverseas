/* ==========================================================================
   ABOUT PAGE INTERACTIONS — Varatta Overseas & Dee Kitchen
   Expandable story details & GSAP ScrollTrigger stats counter animation
   ========================================================================== */

(function () {
  "use strict";

  const readDetailsBtn = document.getElementById("readDetailsBtn");
  const detailsDrawer = document.getElementById("aboutDetailsDrawer");

  if (readDetailsBtn && detailsDrawer) {
    readDetailsBtn.addEventListener("click", () => {
      const willOpen = !detailsDrawer.classList.contains("is-open");
      detailsDrawer.classList.toggle("is-open", willOpen);
      readDetailsBtn.setAttribute("aria-expanded", String(willOpen));
      readDetailsBtn.textContent = willOpen ? "Hide Details" : "Read Details";
    });
  }

  // Animated stats roll-up (respects reduced motion)
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const statNumbers = document.querySelectorAll(".stat-number");
  if (!prefersReducedMotion && window.gsap && window.ScrollTrigger && statNumbers.length) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    statNumbers.forEach((el) => {
      const target = Number(el.dataset.target || 0);
      const suffix = el.dataset.suffix || "";
      if (!target) return;
      const counter = { val: Math.round(target * 0.85) };
      window.gsap.to(counter, {
        val: target,
        duration: 0.55,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          once: true,
        },
        onUpdate: () => {
          el.textContent = Math.round(counter.val) + suffix;
        },
      });
    });
  }
})();
