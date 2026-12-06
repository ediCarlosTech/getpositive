export async function loadPartial(selector, fileName) {
  const container = document.querySelector(selector);

  if (!container) {
    throw new Error(`Could not find element: ${selector}`);
  }

  const response = await fetch(
    `${import.meta.env.BASE_URL}partials/${fileName}`,
  );

  if (!response.ok) {
    throw new Error(`Could not load partial: ${fileName}`);
  }

  container.innerHTML = await response.text();
}

export function getLocalStorage(key) {
  const item = localStorage.getItem(key);
  return item === null ? null : JSON.parse(item);
}

export function setLocalStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function shareContent({ title, text, url }, statusElement) {
  statusElement.textContent = "";

  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text, url });
      statusElement.textContent = "Content shared.";
      return;
    } catch (error) {
      if (error && error.name === "AbortError") {
        statusElement.textContent = "Sharing cancelled.";
        return;
      }

      console.error("Native sharing failed:", error);
    }
  }

  if (!window.isSecureContext || !navigator.clipboard) {
    const error = new Error(
      "Sharing and clipboard access are unavailable in this browser context.",
    );

    console.error(error);
    statusElement.textContent = "Sharing is unavailable in this browser.";
    return;
  }

  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    statusElement.textContent = "Content and link copied.";
  } catch (error) {
    console.error("Could not copy content:", error);
    statusElement.textContent = "Could not share or copy. Please try again.";
  }
}

const themeStorageKey = "getpositive-theme";

export function applySavedTheme() {
  const savedTheme = localStorage.getItem(themeStorageKey);

  document.documentElement.dataset.theme =
    savedTheme === "dark" ? "dark" : "light";
}

export function initializeThemeToggle() {
  const themeToggle = document.querySelector("#theme-toggle");
  const themeIcon = document.querySelector("#theme-icon");

  if (!themeToggle || !themeIcon) {
    throw new Error("Theme toggle elements not found in the header.");
  }

  function updateThemeButton() {
    const isDark = document.documentElement.dataset.theme === "dark";

    themeIcon.textContent = isDark ? "☾︎" : "☀︎";
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode",
    );
    themeToggle.setAttribute("aria-pressed", String(isDark));
  }

  updateThemeButton();

  themeToggle.addEventListener("click", () => {
    const nextTheme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem(themeStorageKey, nextTheme);
    updateThemeButton();
  });
}

export function initializeMobileMenu() {
  const menuToggle = document.querySelector("#menu-toggle");
  const menuIcon = document.querySelector("#menu-icon");
  const siteNav = document.querySelector("#site-nav");
  const menuBackdrop = document.querySelector("#menu-backdrop");

  if (!menuToggle || !menuIcon || !siteNav || !menuBackdrop) {
    throw new Error("Mobile navigation elements not found.");
  }

  function setMenuOpen(isOpen) {
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu",
    );

    menuBackdrop.hidden = !isOpen;
    document.body.classList.toggle("menu-open", isOpen);

    menuIcon.textContent = isOpen ? "×" : "☰";
    siteNav.classList.toggle("is-open", isOpen);
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  menuBackdrop.addEventListener("click", () => {
    setMenuOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuOpen(false);
    }
  });

  window
    .matchMedia("(min-width: 48rem)")
    .addEventListener("change", (event) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    });
}

export function initializeFooter() {
  const yearElement = document.querySelector("#currentyear");
  const lastModifiedElement = document.querySelector("#lastModified");

  if (!yearElement || !lastModifiedElement) {
    throw new Error("Footer date elements not found.");
  }

  yearElement.textContent = String(new Date().getFullYear());

  const lastModifiedDate = new Date(document.lastModified);
  const formattedDate = lastModifiedDate.toLocaleDateString("pt-BR", {
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  lastModifiedElement.textContent = `Last Modification: ${formattedDate}`;
}
