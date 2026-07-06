const sidebar = document.querySelector(".sidebar");
const menuButton = document.querySelector(".mobile-menu-button");
const navLinks = Array.from(document.querySelectorAll(".sidebar a"));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if (menuButton && sidebar) {
  menuButton.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    sidebar?.classList.remove("open");
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const activeLink = navLinks.find(
        (link) => link.getAttribute("href") === `#${entry.target.id}`
      );

      navLinks.forEach((link) => link.classList.remove("active"));
      activeLink?.classList.add("active");
    });
  },
  {
    rootMargin: "-25% 0px -65% 0px",
    threshold: 0.01,
  }
);

sections.forEach((section) => observer.observe(section));
