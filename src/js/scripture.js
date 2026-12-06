import {
  applySavedTheme,
  getLocalStorage,
  initializeThemeToggle,
  loadPartial,
  setLocalStorage,
  shareContent,
  initializeMobileMenu,
  initializeFooter,
} from "./utils.js";
import backgrounds from "../json/backgrounds.json";

applySavedTheme();

const referenceElement = document.querySelector("#scripture-reference");
const textElement = document.querySelector("#scripture-text");
const translationElement = document.querySelector("#scripture-translation");
const newScriptureButton = document.querySelector("#new-scripture");
const scriptureCard = document.querySelector(".quote-card");
const scriptureBackground = document.querySelector("#scripture-background");
const saveScriptureButton = document.querySelector("#save-scripture");
const shareScriptureButton = document.querySelector("#share-scripture");
const scriptureShareStatus = document.querySelector("#scripture-share-status");

if (
  !referenceElement ||
  !textElement ||
  !translationElement ||
  !newScriptureButton ||
  !scriptureCard ||
  !scriptureBackground ||
  !saveScriptureButton ||
  !shareScriptureButton ||
  !scriptureShareStatus
) {
  throw new Error("Scripture page elements not found.");
}

const favoritesKey = "getpositive-favorites";
const backgroundPreferenceKey = "getpositive-background-images";

let currentScripture = null;

function getFavorites() {
  const favorites = getLocalStorage(favoritesKey);

  if (favorites === null) {
    return [];
  }

  if (!Array.isArray(favorites)) {
    throw new Error("Saved favorites must be an array.");
  }

  return favorites;
}

function isSavedScripture(scripture) {
  return getFavorites().some(
    (favorite) => favorite.type === "scripture" && favorite.id === scripture.id,
  );
}

function displayScripture(scripture) {
  referenceElement.textContent = scripture.reference;
  textElement.textContent = `“${scripture.text}”`;
  translationElement.textContent = scripture.translation;

  scriptureCard.classList.remove("quote-card--content-loaded");

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      scriptureCard.classList.add("quote-card--content-loaded");
    });
  });

  const isFavorite = isSavedScripture(scripture);
  saveScriptureButton.textContent = isFavorite ? "Saved" : "Save";
  saveScriptureButton.setAttribute("aria-pressed", String(isFavorite));
}

function updateBackground() {
  const enabled = localStorage.getItem(backgroundPreferenceKey) === "true";

  scriptureCard.classList.toggle("quote-card--with-background", enabled);

  if (!enabled) {
    scriptureBackground.removeAttribute("src");
    return;
  }

  const index = Math.floor(Math.random() * backgrounds.length);
  scriptureBackground.src = `${import.meta.env.BASE_URL}${backgrounds[index]}`;
}

async function loadRandomScripture() {
  newScriptureButton.disabled = true;
  scriptureShareStatus.textContent = "";

  try {
    const response = await fetch("/api/scripture/random");

    if (!response.ok) {
      throw new Error(`Scripture API returned HTTP ${response.status}.`);
    }

    const scripture = await response.json();

    if (
      !scripture ||
      typeof scripture.id !== "string" ||
      typeof scripture.reference !== "string" ||
      typeof scripture.text !== "string" ||
      typeof scripture.translation !== "string"
    ) {
      throw new Error("Scripture API returned an unexpected response.");
    }

    currentScripture = scripture;
    displayScripture(currentScripture);
    updateBackground();
  } catch (error) {
    console.error("Could not load a random scripture:", error);
    scriptureShareStatus.textContent =
      "Could not load a scripture. Please try again.";

    if (!currentScripture) {
      referenceElement.textContent = "Scripture unavailable";
      textElement.textContent = "Please try again.";
      translationElement.textContent = "";
    }
  } finally {
    newScriptureButton.disabled = false;
    saveScriptureButton.disabled = !currentScripture;
    shareScriptureButton.disabled = !currentScripture;
  }
}

saveScriptureButton.disabled = true;
shareScriptureButton.disabled = true;

newScriptureButton.addEventListener("click", loadRandomScripture);

shareScriptureButton.addEventListener("click", () => {
  if (!currentScripture) {
    return;
  }

  shareContent(
    {
      title: "Get Positive 2.0 | Scripture",
      text: `“${currentScripture.text}” — ${currentScripture.reference} (${currentScripture.translation})`,
      url: window.location.href,
    },
    scriptureShareStatus,
  );
});

saveScriptureButton.addEventListener("click", () => {
  if (!currentScripture) {
    return;
  }

  const favorites = getFavorites();
  const isFavorite = favorites.some(
    (favorite) =>
      favorite.type === "scripture" && favorite.id === currentScripture.id,
  );

  const updatedFavorites = isFavorite
    ? favorites.filter(
        (favorite) =>
          !(
            favorite.type === "scripture" && favorite.id === currentScripture.id
          ),
      )
    : [...favorites, { ...currentScripture, type: "scripture" }];

  setLocalStorage(favoritesKey, updatedFavorites);
  displayScripture(currentScripture);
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

  const scriptureLink = document.querySelector(
    ".site-nav__link[href='./scripture.html']",
  );

  if (!scriptureLink) {
    throw new Error("Scripture navigation link not found.");
  }

  scriptureLink.setAttribute("aria-current", "page");
}

loadRandomScripture();
loadPagePartials().catch((error) => {
  console.error("Failed to load scripture page partials:", error);
});
