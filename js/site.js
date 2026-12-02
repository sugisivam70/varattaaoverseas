/* ==========================================================================
   SHARED SITE SCRIPT — Varatta Overseas & Dee Kitchen
   Handles Navigation, Lenis + GSAP Animations, Lightbox, Toast & Enquiry Form
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isTouchDevice =
    window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

  /* ------------------------------------------------------------------------
     1. TOAST HELPER
     ------------------------------------------------------------------------ */
  window.showSiteToast = function (message, duration) {
    let toast = document.getElementById("siteToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "siteToast";
      toast.className = "site-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toast._hideTimer);
    toast._hideTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, duration || 2800);
  };

  /* ------------------------------------------------------------------------
     2. STICKY NAVBAR, PROGRESS BAR & MOBILE DRAWER
     ------------------------------------------------------------------------ */
  const navbar = document.querySelector(".navbar");
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector(".nav-menu");
  const progressEl = document.querySelector(".scroll-progress");

  function closeMobileNav() {
    if (!navbar || !navbar.classList.contains("open")) return;
    navbar.classList.remove("open");
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  if (navToggle && navbar) {
    navToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !navbar.classList.contains("open");
      navbar.classList.toggle("open", willOpen);
      navToggle.setAttribute("aria-expanded", String(willOpen));
      document.body.style.overflow = willOpen ? "hidden" : "";
    });

    document.addEventListener("click", (e) => {
      if (!navbar.classList.contains("open")) return;
      if (!navbar.contains(e.target)) {
        closeMobileNav();
      }
    });

    if (navMenu) {
      navMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMobileNav);
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMobileNav();
        closeLightbox();
      }
    });
  }

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    if (navbar) {
      navbar.classList.toggle("is-scrolled", scrollY > 18);
    }
    if (progressEl) {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressEl.style.transform = `scaleX(${ratio})`;
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     3. LENIS SMOOTH SCROLL + GSAP SCROLLTRIGGER SYNC
     ------------------------------------------------------------------------ */
  let lenisInstance = null;

  if (!prefersReducedMotion && typeof window.Lenis === "function") {
    lenisInstance = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    if (window.gsap && window.ScrollTrigger) {
      lenisInstance.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  // Smooth anchor navigation across the page
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;
      e.preventDefault();
      closeMobileNav();
      if (lenisInstance) {
        lenisInstance.scrollTo(targetEl, { offset: -86, duration: 1.0 });
      } else {
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. GSAP ENTRANCE & SCROLL-TRIGGERED REVEALS
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && window.gsap) {
    const gsap = window.gsap;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Subtle Hero entrance (transform-only so LCP & contrast stay 100% instant)
    const heroCopyItems = document.querySelectorAll(".hero-animate");
    if (heroCopyItems.length) {
      gsap.from(heroCopyItems, {
        y: 12,
        duration: 0.55,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform",
      });
    }

    // Subtle Hero background depth parallax on desktop
    const heroBg = document.querySelector(".hero-bg-img");
    if (heroBg && window.ScrollTrigger && !isTouchDevice) {
      gsap.to(heroBg, {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    }

    // Scroll-triggered section reveals (high visibility threshold so nothing looks faded)
    if (window.ScrollTrigger) {
      document.querySelectorAll(".reveal-section").forEach((section) => {
        gsap.from(section, {
          y: 16,
          opacity: 0.45,
          duration: 0.48,
          ease: "power2.out",
          immediateRender: false,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 98%",
            once: true,
          },
        });
      });

      document.querySelectorAll(".stagger-grid").forEach((grid) => {
        const cards = grid.querySelectorAll(":scope > *");
        if (!cards.length) return;
        gsap.from(cards, {
          y: 14,
          opacity: 0.45,
          duration: 0.42,
          stagger: 0.04,
          ease: "power2.out",
          immediateRender: false,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: grid,
            start: "top 98%",
            once: true,
          },
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. DESKTOP MAGNETIC BUTTON MICRO-INTERACTION
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && !isTouchDevice) {
    document.querySelectorAll(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. SHARED IMAGE LIGHTBOX (Works on Home & Products)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("imgModal");
  const lightboxImg = document.getElementById("imgModalImg");
  const lightboxTitle = document.getElementById("imgModalTitle");
  const lightboxCta = document.getElementById("imgModalEnquire");
  const lightboxClose = document.getElementById("imgModalClose");

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImg) return;
    const toast = document.getElementById("siteToast");
    if (toast) toast.classList.remove("is-visible");
    lightboxImg.src = src;
    lightboxImg.alt = title || "Equipment preview";
    if (lightboxTitle) {
      lightboxTitle.textContent = title || "Dee Kitchen Equipment";
    }
    if (lightboxCta) {
      const msg = encodeURIComponent(
        `Hi Varattaoverseas! I am interested in ${title || "your kitchen equipment"}. Please share pricing and specifications.`
      );
      lightboxCta.href = `https://wa.me/919042664066?text=${msg}`;
    }
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  window.openProductLightbox = openLightbox;

  if (lightbox) {
    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
    }
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Event delegation for product cards across static HTML (Home) & dynamic grids (Products)
  document.addEventListener("click", (e) => {
    const img = e.target.closest(
      ".product2-card img, .best-swiper .product-card img"
    );
    if (!img) return;
    const card = img.closest(".product2-card, .product-card");
    const titleEl = card
      ? card.querySelector(".product2-title, .name")
      : null;
    const title = titleEl ? titleEl.textContent.trim() : img.alt;
    // Use highest-res original fallback if inside <picture>, or currentSrc
    const src = img.getAttribute("src") || img.currentSrc;
    openLightbox(src, title);
  });

  /* ------------------------------------------------------------------------
     7. DIRECT ENQUIRY FORM VALIDATION & SUBMISSION (WhatsApp + Email)
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".enquiry-form").forEach((form) => {
    const feedback = form.querySelector(".enquiry-feedback");

    function setFieldError(fieldName, message) {
      const input = form.querySelector(`[name="${fieldName}"]`);
      if (!input) return;
      const wrapper = input.closest(".enquiry-field");
      const errEl = wrapper ? wrapper.querySelector(".field-error-text") : null;
      if (wrapper) wrapper.classList.toggle("has-error", Boolean(message));
      if (errEl) errEl.textContent = message || "";
    }

    form.querySelectorAll("input, select, textarea").forEach((el) => {
      el.addEventListener("input", () => setFieldError(el.name, ""));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (form.name?.value || "").trim();
      const contact = (form.contact?.value || "").trim();
      const category = (form.category?.value || "").trim();
      const message = (form.message?.value || "").trim();

      let valid = true;

      if (name.length < 2) {
        setFieldError("name", "Please enter your name.");
        valid = false;
      } else {
        setFieldError("name", "");
      }

      const phoneDigits = contact.replace(/\D/g, "");
      const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
      if (phoneDigits.length < 7 && !looksLikeEmail) {
        setFieldError("contact", "Enter a valid phone number or email.");
        valid = false;
      } else {
        setFieldError("contact", "");
      }

      if (message.length < 5) {
        setFieldError("message", "Tell us briefly what equipment you need.");
        valid = false;
      } else {
        setFieldError("message", "");
      }

      if (!valid) {
        if (feedback) {
          feedback.className = "enquiry-feedback is-error";
          feedback.textContent =
            "Please complete the highlighted fields before sending.";
        }
        return;
      }

      const summary = [
        "Hi Varattaoverseas / Dee Kitchen!",
        `Name: ${name}`,
        `Contact: ${contact}`,
        category ? `Category: ${category}` : "",
        `Enquiry: ${message}`,
      ]
        .filter(Boolean)
        .join("\n");

      const waUrl = `https://wa.me/919042664066?text=${encodeURIComponent(
        summary
      )}`;

      if (feedback) {
        feedback.className = "enquiry-feedback is-success";
        feedback.innerHTML = `Thank you, ${name.replace(
          /</g,
          "&lt;"
        )}! Opening WhatsApp with your enquiry details — or <a href="mailto:support@deekitchen.in?subject=${encodeURIComponent(
          "Equipment Enquiry - " + (category || "Dee Kitchen")
        )}&body=${encodeURIComponent(summary)}" style="color:#065f46;font-weight:700;text-decoration:underline;">send via Email</a>.`;
      }

      window.showSiteToast("Enquiry ready — opening WhatsApp...");
      window.open(waUrl, "_blank", "noopener,noreferrer");
      form.reset();
    });
  });
})();
