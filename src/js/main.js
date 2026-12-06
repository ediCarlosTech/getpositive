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
import quotes from "../json/quotes.json";
import backgrounds from "../json/backgrounds.json";
import { getRandomQuote } from "./quoteApi.js";

applySavedTheme();

const quoteText = document.querySelector("#quote-text");
const quoteAuthor = document.querySelector("#quote-author");
const quoteCard = document.querySelector(".quote-card");
const quoteBackground = document.querySelector("#quote-background");
const newQuoteButton = document.querySelector("#new-quote");
const saveQuoteButton = document.querySelector("#save-quote");

const shareQuoteButton = document.querySelector("#share-quote");
const shareStatus = document.querySelector("#share-status");

const backgroundNotice = document.querySelector("#background-notice");
const dismissBackgroundNoticeButton = document.querySelector(
  "#dismiss-background-notice",
);

if (
  !quoteText ||
  !quoteAuthor ||
  !quoteCard ||
  !quoteBackground ||
  !newQuoteButton ||
  !saveQuoteButton ||
  !shareQuoteButton ||
  !shareStatus ||
  !backgroundNotice ||
  !dismissBackgroundNoticeButton
) {
  throw new Error("Quote or background elements not found in the page.");
}

if (quotes.length === 0) {
  throw new Error("No quotes available.");
}

if (backgrounds.length === 0) {
  throw new Error("No background images available.");
}

// handle message of showing possibility of enabling background image
const backgroundNoticeDismissedKey = "getpositive-background-notice-dismissed";

if (getLocalStorage(backgroundNoticeDismissedKey) === true) {
  backgroundNotice.hidden = true;
}

dismissBackgroundNoticeButton.addEventListener("click", () => {
  backgroundNotice.hidden = true;
  setLocalStorage(backgroundNoticeDismissedKey, true);
});

// handle favoritie quotes
const favoritesStorageKey = "getpositive-favorites";

function getFavorites() {
  return getLocalStorage(favoritesStorageKey) ?? [];
}

function isSavedQuote(favorite, quote) {
  return (favorite.type ?? "quote") === "quote" && favorite.id === quote.id;
}

// code to handle new quote
let currentQuote = quotes[0];

// share quote
shareQuoteButton.addEventListener("click", () => {
  const quote = currentQuote;

  shareContent(
    {
      title: "Get Positive 2.0",
      text: `“${quote.text}” — ${quote.author}`,
      url: window.location.href,
    },
    shareStatus,
  );
});

function displayQuote(quote) {
  currentQuote = quote;

  quoteText.textContent = `"${quote.text}"`;
  quoteAuthor.textContent = `— ${quote.author}`;

  const isFavorite = getFavorites().some((favorite) =>
    isSavedQuote(favorite, quote),
  );

  saveQuoteButton.textContent = isFavorite ? "Saved" : "Save";
  saveQuoteButton.setAttribute("aria-pressed", String(isFavorite));

  quoteCard.classList.remove("quote-card--content-loaded");

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      quoteCard.classList.add("quote-card--content-loaded");
    });
  });
}

displayQuote(currentQuote);

async function loadQuote() {
  newQuoteButton.disabled = true;
  shareStatus.textContent = "";

  try {
    const quote = await getRandomQuote();
    displayQuote(quote);
    updateBackground();
  } catch (error) {
    console.error("Could not load a quote:", error);
    shareStatus.textContent = "Could not load a quote. Please try again.";
  } finally {
    newQuoteButton.disabled = false;
  }
}

newQuoteButton.addEventListener("click", loadQuote);
loadQuote();

// variavel to set localstorage to toggle showing background images
const backgroundPreferenceKey = "getpositive-background-images";

function updateBackground() {
  const enabled = localStorage.getItem(backgroundPreferenceKey) === "true";

  quoteCard.classList.toggle("quote-card--with-background", enabled);

  if (enabled) {
    const index = Math.floor(Math.random() * backgrounds.length);
    quoteBackground.src = `${import.meta.env.BASE_URL}${backgrounds[index]}`;
  } else {
    quoteBackground.removeAttribute("src");
  }
}

updateBackground();

// handle saved quotes
saveQuoteButton.addEventListener("click", () => {
  const quote = currentQuote;
  const favorites = getFavorites();
  const isFavorite = favorites.some((favorite) =>
    isSavedQuote(favorite, quote),
  );

  const updatedFavorites = isFavorite
    ? favorites.filter((favorite) => !isSavedQuote(favorite, quote))
    : [...favorites, { ...quote, type: "quote" }];

  setLocalStorage(favoritesStorageKey, updatedFavorites);
  displayQuote(quote);
});

async function loadPagePartials() {
  await Promise.all([
    loadPartial("#site-header", "header.html"),
    loadPartial("#site-footer", "footer.html"),
  ]);

  initializeFooter();
  initializeThemeToggle();
  initializeMobileMenu();

  const homeLink = document.querySelector(
    ".site-nav__link[href='./index.html']",
  );

  if (!homeLink) {
    throw new Error("Home navigation link not found.");
  }

  homeLink.setAttribute("aria-current", "page");
}

loadPagePartials().catch((error) => {
  console.error("Failed to load page partials:", error);
});
