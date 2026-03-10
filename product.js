let products = [];

const categoryTitles = {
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
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderCard(product) {
  return `
    <div class="product2-card">
      <img src="${escapeHtml(product.img)}" alt="${escapeHtml(product.title)}" />
      <span class="product2-badge">${escapeHtml(product.badge)}</span>
      <span class="product2-rating"><i class="fa fa-star"></i> ${product.rating}</span>
      <div class="product2-info">
        <div class="product2-brand">Dee Kitchen</div>
        <div class="product2-title">${escapeHtml(product.title)}</div>
        <div class="product2-title">${escapeHtml(product.specs).replace(/\|/g, "&nbsp; | &nbsp;")}</div>
        <div class="product2-price">
          ${escapeHtml(product.price)} <span class="product2-old-price">${escapeHtml(product.oldPrice)}</span>
        </div>
      </div>
    </div>`;
}

function renderSidebar() {
  const sidebarList = document.getElementById("sidebarList");
  const keys = Object.keys(categoryTitles);

  sidebarList.innerHTML = keys
    .map(
      (key, i) =>
        `<li><a href="#" data-category="${escapeHtml(key)}"${i === 0 ? ' class="active"' : ""}>${escapeHtml(categoryTitles[key])}</a></li>`
    )
    .join("");

  document.getElementById("gridTitle").textContent =
    categoryTitles[keys[0]] || "";

  sidebarList.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      sidebarList
        .querySelectorAll("a")
        .forEach((l) => l.classList.remove("active"));
      this.classList.add("active");

      const cat = this.getAttribute("data-category");

      document.querySelectorAll(".collection-grid").forEach((grid) => {
        grid.style.display =
          grid.getAttribute("data-category") === cat ? "grid" : "none";
      });

      document.getElementById("gridTitle").textContent =
        categoryTitles[cat] || "";

      document
        .querySelector(".popcorn-machine-section")
        .scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function renderProducts() {
  const gridContainer = document.getElementById("productGrid");
  const categories = Object.keys(categoryTitles);

  gridContainer.innerHTML = categories
    .map((cat) => {
      const catProducts = products.filter((p) => p.category === cat);
      const isFirst = cat === categories[0];
      return `
      <section class="collection-grid" data-category="${escapeHtml(cat)}" style="display: ${isFirst ? "grid" : "none"}">
        ${catProducts.length > 0 ? catProducts.map(renderCard).join("") : '<p class="no-products">Coming Soon...</p>'}
      </section>`;
    })
    .join("");

  gridContainer.querySelectorAll(".product2-card img").forEach((img) => {
    img.style.cursor = "zoom-in";
    img.onclick = function () {
      showImageModal(this.src);
    };
  });
}

function showImageModal(src) {
  const modal = document.getElementById("imgModal");
  const modalImg = document.getElementById("imgModalImg");
  modalImg.src = src;
  modal.style.display = "flex";
}

document.getElementById("imgModalClose").onclick = function () {
  document.getElementById("imgModal").style.display = "none";
};

document.getElementById("imgModal").onclick = function (e) {
  if (e.target === this) this.style.display = "none";
};

document.querySelector(".nav-toggle").addEventListener("click", function () {
  document.querySelector(".navbar").classList.toggle("open");
  document.body.style.overflow = document
    .querySelector(".navbar")
    .classList.contains("open")
    ? "hidden"
    : "";
});

document.addEventListener("click", function (e) {
  const navbar = document.querySelector(".navbar");
  if (!navbar.classList.contains("open")) return;
  if (
    !navbar.contains(e.target) &&
    !e.target.classList.contains("nav-toggle")
  ) {
    navbar.classList.remove("open");
    document.body.style.overflow = "";
  }
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    document.querySelector(".navbar").classList.remove("open");
    document.body.style.overflow = "";
  }
});

function loadProductsFromAPI() {
  if (!window.API_URL) {
    console.warn("API URL not set");
    renderSidebar();
    renderProducts();
    return;
  }

  const gridContainer = document.getElementById("productGrid");
  gridContainer.innerHTML = '<p style="text-align:center;padding:2rem;color:#888;">Loading products...</p>';

  fetch(window.API_URL + "/products")
    .then(function (res) {
      if (!res.ok) throw new Error("API request failed");
      return res.json();
    })
    .then(function (data) {
      products = data || [];
      renderSidebar();
      renderProducts();
    })
    .catch(function (err) {
      console.error("API fetch failed:", err);
      products = [];
      renderSidebar();
      renderProducts();
    });
}

loadProductsFromAPI();
