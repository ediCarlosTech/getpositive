import {
  applySavedTheme,
  getLocalStorage,
  initializeThemeToggle,
  loadPartial,
  setLocalStorage,
  shareContent, } from "./utils.js";
import scriptures from "../json/scriptures.json";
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
const scriptureShareStatus = document.querySelector(
  "#scripture-share-status",
);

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

if (scriptures.length === 0) {
  throw new Error("No scriptures available.");
}

const favoritesKey = "getpositive-favorites";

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
    (favorite) =>
      favorite.type === "scripture" && favorite.id === scripture.id,
  );
}

let currentScriptureIndex = 0;

function displayScripture(scripture) {
  referenceElement.textContent = scripture.reference;
  textElement.textContent = `“${scripture.text}”`;
    translationElement.textContent = scripture.translation;
    
    const isFavorite = isSavedScripture(scripture);

    saveScriptureButton.textContent = isFavorite ? "Saved" : "Save";
    saveScriptureButton.setAttribute("aria-pressed", String(isFavorite));
}

const backgroundPreferenceKey = "getpositive-background-images";

function updateBackground() {
  const enabled =
    localStorage.getItem(backgroundPreferenceKey) === "true";

  scriptureCard.classList.toggle(
    "quote-card--with-background",
    enabled,
  );

  if (!enabled) {
    scriptureBackground.removeAttribute("src");
    return;
  }

  const index = Math.floor(Math.random() * backgrounds.length);

  scriptureBackground.src =
    `${import.meta.env.BASE_URL}${backgrounds[index]}`;
}

updateBackground();

displayScripture(scriptures[currentScriptureIndex]);
newScriptureButton.disabled = scriptures.length < 2;

newScriptureButton.addEventListener("click", () => {
  const offset =
    1 + Math.floor(Math.random() * (scriptures.length - 1));

  currentScriptureIndex =
    (currentScriptureIndex + offset) % scriptures.length;

    displayScripture(scriptures[currentScriptureIndex]);
    updateBackground();
});

// share scripture
shareScriptureButton.addEventListener("click", () => {
  const scripture = scriptures[currentScriptureIndex];

  shareContent(
    {
      title: "Get Positive 2.0 | Scripture",
      text: `“${scripture.text}” — ${scripture.reference} (${scripture.translation})`,
      url: window.location.href,
    },
    scriptureShareStatus,
  );
});

saveScriptureButton.addEventListener("click", () => {
  const scripture = scriptures[currentScriptureIndex];
  const favorites = getFavorites();
  const isFavorite = favorites.some(
    (favorite) =>
      favorite.type === "scripture" && favorite.id === scripture.id,
  );

  const updatedFavorites = isFavorite
    ? favorites.filter(
        (favorite) =>
          !(
            favorite.type === "scripture" &&
            favorite.id === scripture.id
          ),
      )
    : [...favorites, { ...scripture, type: "scripture" }];

  setLocalStorage(favoritesKey, updatedFavorites);
  displayScripture(scripture);
});

async function loadPagePartials() {
  await Promise.all([
    loadPartial("#site-header", "header.html"),
    loadPartial("#site-footer", "footer.html"),
  ]);

  initializeThemeToggle();

  document.querySelectorAll(".site-nav a").forEach((link) => {
    link.removeAttribute("aria-current");
  });

  const scriptureLink = document.querySelector(
    '.site-nav a[href="./scripture.html"]',
  );

  if (!scriptureLink) {
    throw new Error("Scripture navigation link not found.");
  }

  scriptureLink.setAttribute("aria-current", "page");
}

loadPagePartials().catch((error) => {
  console.error("Failed to load scripture page partials:", error);
});