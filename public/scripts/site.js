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
