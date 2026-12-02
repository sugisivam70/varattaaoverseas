/* ==========================================================================
   HOME PAGE INTERACTIONS — Varatta Overseas & Dee Kitchen
   Swiper carousel, New Products category tabs & Discount Voucher reveal
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. BEST OF DEE KITCHEN — SWIPER CAROUSEL
     ------------------------------------------------------------------------ */
  const bestSwiperEl = document.querySelector(".best-swiper");
  if (bestSwiperEl && typeof window.Swiper === "function") {
    new window.Swiper(bestSwiperEl, {
      slidesPerView: 1.25,
      spaceBetween: 14,
      grabCursor: true,
      keyboard: { enabled: true },
      navigation: {
        nextEl: ".carousel-section .nav-btn.right",
        prevEl: ".carousel-section .nav-btn.left",
      },
      pagination: {
        el: ".best-swiper .swiper-pagination",
        clickable: true,
      },
      breakpoints: {
        480: { slidesPerView: 1.8, spaceBetween: 16 },
        680: { slidesPerView: 2.4, spaceBetween: 18 },
        960: { slidesPerView: 3.2, spaceBetween: 20 },
        1220: { slidesPerView: 4, spaceBetween: 22 },
      },
    });
  }

  /* ------------------------------------------------------------------------
     2. NEW PRODUCTS CATEGORY TAB SWITCHING
     ------------------------------------------------------------------------ */
  const tabs = document.querySelectorAll("#new-products .tab");
  const carousels = document.querySelectorAll("#new-products .product-carousel");

  function activateTab(targetTab) {
    const category = targetTab.getAttribute("data-category");
    tabs.forEach((tab) => {
      const isSelected = tab === targetTab;
      tab.classList.toggle("active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
    });

    carousels.forEach((carousel) => {
      const match = carousel.getAttribute("data-category") === category;
      carousel.style.display = match ? "grid" : "none";
      carousel.hidden = !match;
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab));
  });

  if (tabs.length) {
    const defaultActive =
      document.querySelector("#new-products .tab.active") || tabs[0];
    activateTab(defaultActive);
  }

  /* ------------------------------------------------------------------------
     3. INTERACTIVE DISCOUNT BANNER ("Get Code")
     ------------------------------------------------------------------------ */
  const getCodeBtn = document.getElementById("getDiscountCodeBtn");
  const codePill = document.getElementById("discountCodePill");
  const codeValue = "DEEFIRST";

  if (getCodeBtn && codePill) {
    getCodeBtn.addEventListener("click", async () => {
      codePill.classList.add("is-visible");
      codePill.textContent = `CODE: ${codeValue}`;
      getCodeBtn.textContent = "Claim via WhatsApp";
      getCodeBtn.dataset.claimed = "1";

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(codeValue);
          if (window.showSiteToast) {
            window.showSiteToast(
              `Discount code ${codeValue} copied! Apply it on your first WhatsApp order.`
            );
          }
        }
      } catch (_err) {
        if (window.showSiteToast) {
          window.showSiteToast(`Use code ${codeValue} on your first order!`);
        }
      }

      if (getCodeBtn.dataset.boundClaim !== "1") {
        getCodeBtn.dataset.boundClaim = "1";
        getCodeBtn.addEventListener("click", () => {
          if (getCodeBtn.dataset.claimed === "1") {
            const msg = encodeURIComponent(
              `Hi Varattaoverseas! I would like to claim the first-order discount code (${codeValue}) with free shipping.`
            );
            window.open(
              `https://wa.me/919042664066?text=${msg}`,
              "_blank",
              "noopener,noreferrer"
            );
          }
        });
      }
    });
  }
})();
