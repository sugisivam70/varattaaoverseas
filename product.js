/* ==========================================================================
   PRODUCTS CATALOG PAGE SCRIPT — Varatta Overseas & Dee Kitchen
   Preserves API integration while adding smart local fallback, search,
   category deep-linking (?category=...), optimized WebP/AVIF picture rendering,
   click-to-zoom lightbox & WhatsApp enquiry per product.
   ========================================================================== */

(function () {
  "use strict";

  let products = [];
  let activeCategory = "all";
  let searchQuery = "";

  const categoryTitles = {
    all: "All Equipment",
    icecream: "Ice Cream Machines",
    juicer: "Juicer Machines",
    juicedispensers: "Juice Dispensers",
    popcorn: "Popcorn Machines",
    deepfryers: "Deep Fryers",
    pizzaovens: "Pizza Ovens",
    waffle: "Waffle Machines",
    foodwarmer: "Food Warmers",
    teacoffee: "Tea & Coffee Machines",
    bakerymachines: "Bakery Machines",
    bakeryequipments: "Bakery Equipment",
    foodprocessing: "Commercial Food Processing Machines",
    fastfood: "Fast Food Kitchen Equipment",
    hotelsupplies: "Hotel Supplies",
    accessories: "Accessories",
    machinespares: "Machine Spares",
    miscellaneous: "Miscellaneous",
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Convert local /img/... paths to optimized AVIF/WebP derivatives when local
  function getOptimizedMediaHtml(rawSrc, altText) {
    const safeSrc = escapeHtml(rawSrc);
    const safeAlt = escapeHtml(altText);

    if (
      rawSrc &&
      rawSrc.startsWith("/img/") &&
      !rawSrc.startsWith("/img/optimized/")
    ) {
      const noPrefix = rawSrc.slice(5); // after '/img/'
      const dotIdx = noPrefix.lastIndexOf(".");
      if (dotIdx > -1) {
        const baseNoExt = noPrefix.slice(0, dotIdx);
        const avifSrc = escapeHtml(encodeURI(`/img/optimized/${baseNoExt}.avif`));
        const webpSrc = escapeHtml(encodeURI(`/img/optimized/${baseNoExt}.webp`));
        return `
          <picture>
            <source srcset="${avifSrc}" type="image/avif" />
            <source srcset="${webpSrc}" type="image/webp" />
            <img src="${safeSrc}" alt="${safeAlt}" loading="lazy" decoding="async" />
          </picture>
        `;
      }
    }
    return `<img src="${safeSrc}" alt="${safeAlt}" loading="lazy" decoding="async" />`;
  }

  function renderCard(product) {
    const title = product.title || "Commercial Kitchen Machine";
    const specs = product.specs
      ? `<div class="product2-specs">${escapeHtml(product.specs).replace(/\|/g, " · ")}</div>`
      : "";
    const priceHtml = product.price
      ? `<div class="product2-price-row">
           <span class="product2-price">${escapeHtml(product.price)}</span>
           ${
             product.oldPrice
               ? `<span class="product2-old-price">${escapeHtml(product.oldPrice)}</span>`
               : ""
           }
         </div>`
      : "";
    const badge = product.badge || "New";
    const rating = product.rating || "4.5";
    const waText = encodeURIComponent(
      `Hi Varattaoverseas! I am interested in ${title}. Please share price and details.`
    );

    return `
      <article class="product2-card">
        <div class="product-media-box">
          ${getOptimizedMediaHtml(product.img || "", title)}
          <span class="product2-badge">${escapeHtml(badge)}</span>
          <span class="product2-rating" aria-label="Rated ${escapeHtml(rating)} out of 5">
            <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            ${escapeHtml(rating)}
          </span>
          <span class="product-zoom-hint" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
          </span>
        </div>
        <div class="product2-info">
          <div class="product2-brand">Dee Kitchen</div>
          <h3 class="product2-title">${escapeHtml(title)}</h3>
          ${specs}
          ${priceHtml}
          <a
            href="https://wa.me/919042664066?text=${waText}"
            target="_blank"
            rel="noopener noreferrer"
            class="product-cta-link"
          >
            <span class="product2-add-cart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              Buy now
            </span>
          </a>
        </div>
      </article>
    `;
  }

  function getFilteredProducts() {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (q) {
        const hay = `${item.title || ""} ${item.specs || ""} ${
          categoryTitles[item.category] || ""
        }`.toLowerCase();
        return hay.includes(q);
      }
      return activeCategory === "all" || item.category === activeCategory;
    });
  }

  function renderSidebar() {
    const sidebarList = document.getElementById("sidebarList");
    if (!sidebarList) return;
    const keys = Object.keys(categoryTitles);

    sidebarList.innerHTML = keys
      .map((key) => {
        const count =
          key === "all"
            ? products.length
            : products.filter((p) => p.category === key).length;
        const isActive = key === activeCategory;
        return `
          <li>
            <a href="?category=${escapeHtml(key)}"
               data-category="${escapeHtml(key)}"
               class="${isActive ? "active" : ""}"
               ${isActive ? 'aria-current="true"' : ""}>
              <span>${escapeHtml(categoryTitles[key])}</span>
              <span class="cat-count">${count}</span>
            </a>
          </li>`;
      })
      .join("");

    sidebarList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        activeCategory = this.getAttribute("data-category") || "all";
        updateUrlParam(activeCategory);
        renderSidebar();
        renderProducts();
        const sectionEl = document.querySelector(".shop-collection");
        if (sectionEl && window.innerWidth <= 960) {
          sectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  function updateUrlParam(cat) {
    try {
      const url = new URL(window.location.href);
      if (cat === "all") {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", cat);
      }
      window.history.replaceState({}, "", url.toString());
    } catch (_e) {
      // Ignore history issues on file:// origins
    }
  }

  function renderProducts() {
    const gridContainer = document.getElementById("productGrid");
    const gridTitle = document.getElementById("gridTitle");
    const countBadge = document.getElementById("catalogCountBadge");
    if (!gridContainer) return;

    const filtered = getFilteredProducts();
    const titleLabel = categoryTitles[activeCategory] || "All Equipment";

    if (gridTitle) {
      gridTitle.textContent = searchQuery
        ? `Results for "${searchQuery}"`
        : titleLabel;
    }

    if (countBadge) {
      countBadge.textContent = `${filtered.length} ${
        filtered.length === 1 ? "Product" : "Products"
      }`;
    }

    if (filtered.length === 0) {
      gridContainer.innerHTML = `
        <section class="collection-grid">
          <div class="no-products-state">
            <h3>No matching equipment found</h3>
            <p>Try another keyword or explore all ${products.length} commercial & modular kitchen products.</p>
            <button type="button" class="btn-primary" id="resetCatalogFiltersBtn">View All Equipment</button>
          </div>
        </section>`;
      const resetBtn = document.getElementById("resetCatalogFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          activeCategory = "all";
          searchQuery = "";
          const searchInput = document.getElementById("catalogSearch");
          const clearBtn = document.getElementById("catalogSearchClear");
          if (searchInput) searchInput.value = "";
          if (clearBtn) clearBtn.classList.remove("is-visible");
          updateUrlParam("all");
          renderSidebar();
          renderProducts();
        });
      }
      return;
    }

    gridContainer.innerHTML = `
      <section class="collection-grid" data-category="${escapeHtml(activeCategory)}">
        ${filtered.map(renderCard).join("")}
      </section>`;
  }

  // Search Input Binding
  const searchInput = document.getElementById("catalogSearch");
  const clearBtn = document.getElementById("catalogSearchClear");

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      if (clearBtn) {
        clearBtn.classList.toggle("is-visible", searchQuery.trim().length > 0);
      }
      renderProducts();
    });
  }

  if (clearBtn && searchInput) {
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchQuery = "";
      clearBtn.classList.remove("is-visible");
      renderProducts();
      searchInput.focus();
    });
  }

  function applyInitialCategory() {
    try {
      const params = new URLSearchParams(window.location.search);
      const paramCat = params.get("category");
      if (paramCat && Object.prototype.hasOwnProperty.call(categoryTitles, paramCat)) {
        activeCategory = paramCat;
      } else {
        activeCategory = "icecream";
      }
      const qParam = params.get("q");
      if (qParam && searchInput) {
        searchInput.value = qParam;
        searchQuery = qParam;
        activeCategory = "all";
        if (clearBtn) clearBtn.classList.add("is-visible");
      }
    } catch (_e) {
      activeCategory = "icecream";
    }
  }

  function loadProducts() {
    applyInitialCategory();
    const localFallback = Array.isArray(window.VARATTA_LOCAL_CATALOG)
      ? window.VARATTA_LOCAL_CATALOG
      : [];

    if (!window.API_URL) {
      products = localFallback;
      renderSidebar();
      renderProducts();
      return;
    }

    // Render local catalog immediately for instant zero-CLS UX, then seamlessly
    // upgrade if live API returns populated items.
    products = localFallback;
    renderSidebar();
    renderProducts();

    const controller =
      typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller
      ? window.setTimeout(() => controller.abort(), 8000)
      : null;

    fetch(`${window.API_URL}/products`, controller ? { signal: controller.signal } : undefined)
      .then((res) => {
        if (!res.ok) throw new Error("API status " + res.status);
        return res.json();
      })
      .then((data) => {
        if (timer) window.clearTimeout(timer);
        if (Array.isArray(data) && data.length > 0) {
          products = data;
          renderSidebar();
          renderProducts();
        }
      })
      .catch(() => {
        if (timer) window.clearTimeout(timer);
        // Keep local catalog active silently with no console error spam
      });
  }

  loadProducts();
})();
