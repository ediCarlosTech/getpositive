import {
  applySavedTheme,
  getLocalStorage,
  initializeThemeToggle,
  loadPartial,
  setLocalStorage,
  initializeMobileMenu,
  initializeFooter,
} from "./utils.js";
import backgrounds from "../json/backgrounds.json";

applySavedTheme();

const favoritesKey = "getpositive-favorites";
const backgroundPreferenceKey = "getpositive-background-images";

const favoriteCard = document.querySelector("#favorite-card");
const favoriteBackground = document.querySelector("#favorite-background");
const favoriteType = document.querySelector("#favorite-type");
const favoriteText = document.querySelector("#favorite-text");
const favoriteAttribution = document.querySelector("#favorite-attribution");
const favoritePosition = document.querySelector("#favorite-position");
const favoriteActions = document.querySelector("#favorite-actions");
const emptyMessage = document.querySelector("#favorites-empty");
const nextButton = document.querySelector("#next-favorite");
const removeButton = document.querySelector("#remove-favorite");

if (
  !favoriteCard ||
  !favoriteBackground ||
  !favoriteType ||
  !favoriteText ||
  !favoriteAttribution ||
  !favoritePosition ||
  !favoriteActions ||
  !emptyMessage ||
  !nextButton ||
  !removeButton
) {
  throw new Error("Favorites page elements not found.");
}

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

function getFavoriteType(favorite) {
  return favorite.type ?? "quote";
}

let currentFavoriteIndex = 0;

function updateBackground() {
  const enabled = localStorage.getItem(backgroundPreferenceKey) === "true";

  favoriteCard.classList.toggle("quote-card--with-background", enabled);

  if (!enabled) {
    favoriteBackground.removeAttribute("src");
    return;
  }

  if (backgrounds.length === 0) {
    throw new Error("No background images available.");
  }

  const index = Math.floor(Math.random() * backgrounds.length);
  favoriteBackground.src = `${import.meta.env.BASE_URL}${backgrounds[index]}`;
}

function renderFavorite() {
  const favorites = getFavorites();
  const hasFavorites = favorites.length > 0;

  emptyMessage.hidden = hasFavorites;
  favoriteCard.hidden = !hasFavorites;
  favoriteActions.hidden = !hasFavorites;
  favoritePosition.hidden = !hasFavorites;

  if (!hasFavorites) {
    favoritePosition.textContent = "";
    favoriteCard.classList.remove("quote-card--with-background");
    favoriteBackground.removeAttribute("src");
    return;
  }

  currentFavoriteIndex %= favorites.length;
  const favorite = favorites[currentFavoriteIndex];
  const type = getFavoriteType(favorite);

  if (type !== "quote" && type !== "scripture") {
    throw new Error(`Unknown favorite type: ${type}`);
  }

  favoriteType.textContent = type === "scripture" ? "Scripture" : "Quote";
  favoriteText.textContent = `“${favorite.text}”`;

  favoriteAttribution.textContent =
    type === "scripture"
      ? `${favorite.reference} · ${favorite.translation}`
      : `— ${favorite.author}`;

  favoritePosition.textContent = `${currentFavoriteIndex + 1} of ${favorites.length}`;

  nextButton.disabled = favorites.length < 2;
  updateBackground();
}

nextButton.addEventListener("click", () => {
  const favorites = getFavorites();

  if (favorites.length < 2) {
    return;
  }

  currentFavoriteIndex = (currentFavoriteIndex + 1) % favorites.length;

  renderFavorite();
});

removeButton.addEventListener("click", () => {
  const favorites = getFavorites();

  if (favorites.length === 0) {
    return;
  }

  const favorite = favorites[currentFavoriteIndex];
  const type = getFavoriteType(favorite);

  const updatedFavorites = favorites.filter(
    (savedFavorite) =>
      savedFavorite.id !== favorite.id ||
      getFavoriteType(savedFavorite) !== type,
  );

  setLocalStorage(favoritesKey, updatedFavorites);
  currentFavoriteIndex = Math.min(
    currentFavoriteIndex,
    Math.max(0, updatedFavorites.length - 1),
  );

  renderFavorite();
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

  const favoritesLink = document.querySelector(
    ".site-nav__link[href='./favorites.html']",
  );

  if (!favoritesLink) {
    throw new Error("Favorites navigation link not found.");
  }

  favoritesLink.setAttribute("aria-current", "page");
}

renderFavorite();

loadPagePartials().catch((error) => {
  console.error("Failed to load favorites page partials:", error);
});
