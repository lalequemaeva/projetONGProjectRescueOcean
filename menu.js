document.querySelectorAll(".menu-toggle").forEach((button) => {
  const menu = document.getElementById(button.getAttribute("aria-controls"));

  if (!menu) {
    throw new Error("Menu mobile introuvable pour le bouton hamburger.");
  }

  const closeMenu = () => {
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", getMenuLabel(false));
    menu.hidden = true;
  };

  const getMenuLabel = (isOpen) => {
    const language = document.documentElement.lang;
    if (language === "en") {
      return isOpen ? "Close menu" : "Open menu";
    }
    return isOpen ? "Fermer le menu" : "Ouvrir le menu";
  };

  button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
    button.setAttribute("aria-label", getMenuLabel(!isOpen));
    menu.hidden = isOpen;
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      closeMenu();
      button.focus();
    }
  });
});
