import {
  applySavedTheme,
  initializeThemeToggle,
  loadPartial,
  initializeMobileMenu,
  initializeFooter,
} from "./utils.js";

applySavedTheme();

const backgroundToggle = document.querySelector("#settings-background-toggle");
const settingsStatus = document.querySelector("#settings-status");
const backgroundPreferenceKey = "getpositive-background-images";

if (!backgroundToggle || !settingsStatus) {
  throw new Error("Settings page controls not found.");
}

backgroundToggle.checked =
  localStorage.getItem(backgroundPreferenceKey) === "true";

backgroundToggle.addEventListener("change", () => {
  const enabled = backgroundToggle.checked;
  localStorage.setItem(backgroundPreferenceKey, String(enabled));

  settingsStatus.textContent = enabled
    ? "Background images enabled."
    : "Background images disabled.";
});

async function loadPagePartials() {
  await Promise.all([
    loadPartial("#site-header", "header.html"),
    loadPartial("#site-footer", "footer.html"),
  ]);

  initializeFooter();
  initializeThemeToggle();
  initializeMobileMenu();

  document.querySelectorAll(".site-nav__link").forEach((link) => {
    link.removeAttribute("aria-current");
  });

  const settingsLink = document.querySelector(
    ".site-nav__link[href='./settings.html']",
  );

  if (!settingsLink) {
    throw new Error("Settings navigation link not found.");
  }

  settingsLink.setAttribute("aria-current", "page");
}

loadPagePartials().catch((error) => {
  console.error("Failed to load settings page partials:", error);
});
