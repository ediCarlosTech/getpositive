import {
  applySavedTheme,
  getLocalStorage,
  initializeThemeToggle,
  loadPartial,
  setLocalStorage,
  shareContent,
} from "./utils.js";
  
applySavedTheme();

async function loadPagePartials() {
  await Promise.all([
    loadPartial("#site-header", "header.html"),
    loadPartial("#site-footer", "footer.html"),
  ]);

  initializeThemeToggle();

  document.querySelectorAll(".site-nav a").forEach((link) => {
    link.removeAttribute("aria-current");
  });

  const settingsLink = document.querySelector(
    '.site-nav a[href="./settings.html"]',
  );

  if (!settingsLink) {
    throw new Error("Settings navigation link not found.");
  }

  settingsLink.setAttribute("aria-current", "page");
}

loadPagePartials().catch((error) => {
  console.error("Failed to load settings page partials:", error);
});