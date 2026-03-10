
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
