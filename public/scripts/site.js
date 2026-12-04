(() => {
  const root = document.documentElement;
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  const currentTheme = () => root.dataset.theme ?? (systemDark.matches ? "dark" : "light");

  const themeToggle = document.querySelector("[data-theme-toggle]");
  if (themeToggle) {
    const sync = () => themeToggle.setAttribute("aria-pressed", String(currentTheme() === "dark"));
    themeToggle.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {
        /* preference just won't persist */
      }
      sync();
    });
    systemDark.addEventListener("change", sync);
    sync();
  }

  const header = document.querySelector("[data-header]");
  if (header) {
    const marker = document.createElement("div");
    marker.setAttribute("aria-hidden", "true");
    document.body.prepend(marker);
    new IntersectionObserver(([entry]) =>
      header.toggleAttribute("data-scrolled", !entry?.isIntersecting),
    ).observe(marker);
  }

  // Marks the nav link for the section that crosses the upper third of the viewport.
  const navLinks = [...document.querySelectorAll("[data-nav-link]")];
  const sections = navLinks
    .map((link) => document.getElementById(new URL(link.href).hash.slice(1)))
    .filter(Boolean);
  if (sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const hash = `#${entry.target.id}`;
          for (const link of navLinks) {
            if (new URL(link.href).hash === hash) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          }
        }
      },
      { rootMargin: "-30% 0px -65% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
  }

  const menuToggle = document.querySelector("[data-menu-toggle]");
  const menu = menuToggle && document.getElementById(menuToggle.getAttribute("aria-controls"));
  if (menuToggle && menu) {
    const setOpen = (open) => {
      menuToggle.setAttribute("aria-expanded", String(open));
      menu.dataset.open = String(open);
    };
    menuToggle.addEventListener("click", () =>
      setOpen(menuToggle.getAttribute("aria-expanded") !== "true"),
    );
    menu.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.dataset.open === "true") {
        setOpen(false);
        menuToggle.focus();
      }
    });
  }
})();
