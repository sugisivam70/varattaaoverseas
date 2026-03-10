

document.querySelectorAll(".carousel-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const track = btn.parentElement.querySelector(
      ".carousel-track, .testimonial-track"
    );
    const scrollAmount = 250;
    if (btn.classList.contains("next")) {
      track.scrollBy({ left: scrollAmount, behavior: "smooth" });
    } else {
      track.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    }
  });
});

const track = document.querySelector(".carousel-track");
const leftBtn = document.querySelector(".nav-btn.left");
const rightBtn = document.querySelector(".nav-btn.right");

leftBtn.addEventListener("click", () => {
  track.scrollBy({ left: -320, behavior: "smooth" });
});

rightBtn.addEventListener("click", () => {
  track.scrollBy({ left: 320, behavior: "smooth" });
});

// Product Carousel Tab Switching
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", function () {
    // Set active tab
    document
      .querySelectorAll(".tab")
      .forEach((t) => t.classList.remove("active"));
    this.classList.add("active");
    // Show the correct product carousel
    const cat = this.getAttribute("data-category");
    document.querySelectorAll(".product-carousel").forEach((carousel) => {
      carousel.style.display =
        carousel.getAttribute("data-category") === cat ? "grid" : "none";
    });
  });
});

// Optional: Show the first carousel by default on page load
document.addEventListener("DOMContentLoaded", function () {
  const firstTab = document.querySelector(".tab");
  if (firstTab) firstTab.click();
});

// Mobile Navbar Toggle
document.querySelector(".nav-toggle").addEventListener("click", function () {
  document.querySelector(".navbar").classList.toggle("open");
  document.body.style.overflow = document
    .querySelector(".navbar")
    .classList.contains("open")
    ? "hidden"
    : "";
});

// Close nav when clicking outside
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

// Close nav on ESC
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    document.querySelector(".navbar").classList.remove("open");
    document.body.style.overflow = "";
  }
});



  




