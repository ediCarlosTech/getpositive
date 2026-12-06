import { loadPartial, getLocalStorage, setLocalStorage } from "./utils.js";
import quotes from "../json/quotes.json";
import backgrounds from "../json/backgrounds.json";

const quoteText = document.querySelector("#quote-text");
const quoteAuthor = document.querySelector("#quote-author");
const quoteCard = document.querySelector(".quote-card");
const quoteBackground = document.querySelector("#quote-background");
const backgroundToggle = document.querySelector("#background-toggle");
const newQuoteButton = document.querySelector("#new-quote");
const saveQuoteButton = document.querySelector("#save-quote");

const shareQuoteButton = document.querySelector("#share-quote");
const shareStatus = document.querySelector("#share-status");

if (
  !quoteText ||
  !quoteAuthor ||
  !quoteCard ||
  !quoteBackground ||
  !backgroundToggle ||
  !newQuoteButton ||
  !saveQuoteButton ||
  !shareQuoteButton ||
  !shareStatus
) {
  throw new Error("Quote or background elements not found in the page.");
}

if (quotes.length === 0) {
  throw new Error("No quotes available.");
}

if (backgrounds.length === 0) {
  throw new Error("No background images available.");
}

// handle favoritie quotes
const favoritesStorageKey = "getpositive-favorites";

function getFavorites() {
  return getLocalStorage(favoritesStorageKey) ?? [];
}

function isSavedQuote(favorite, quote) {
  return (
    (favorite.type ?? "quote") === "quote" &&
    favorite.id === quote.id
  );
}

// code to handle new quote
let currentQuoteIndex = 0;

async function shareCurrentQuote() {
  const quote = quotes[currentQuoteIndex];
  const text = `“${quote.text}” — ${quote.author}`;
  const url = window.location.href;

  shareStatus.textContent = "";

  if (typeof navigator.share === "function") {
    try {
      await navigator.share({
        title: "Get Positive 2.0",
        text,
        url,
      });

      shareStatus.textContent = "Quote shared.";
      return;
    } catch (error) {
      if (error && error.name === "AbortError") {
        shareStatus.textContent = "Sharing cancelled.";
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
    shareStatus.textContent =
      "Sharing is unavailable here. Please try using the deployed site.";
    return;
  }

  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    shareStatus.textContent = "Quote and page link copied.";
  } catch (error) {
    console.error("Could not copy the quote:", error);
    shareStatus.textContent =
      "Could not share or copy the quote. Please try again.";
  }
}

shareQuoteButton.addEventListener("click", shareCurrentQuote);

function displayQuote(quote) {
  quoteText.textContent = `"${quote.text}"`;
  quoteAuthor.textContent = `— ${quote.author}`;

  const isFavorite = getFavorites().some((favorite) =>
    isSavedQuote(favorite, quote),
  );

  saveQuoteButton.textContent = isFavorite ? "Saved" : "Save";
  saveQuoteButton.setAttribute("aria-pressed", String(isFavorite));
}

displayQuote(quotes[currentQuoteIndex]);

newQuoteButton.disabled = quotes.length < 2;

newQuoteButton.addEventListener("click", () => {
  // Choose a non-zero offset to avoid showing the current quote again.
  const offset = 1 + Math.floor(Math.random() * (quotes.length - 1));
  currentQuoteIndex = (currentQuoteIndex + offset) % quotes.length;

  displayQuote(quotes[currentQuoteIndex]);

  if (backgroundToggle.checked) {
    updateBackground();
  }
});

// variavel to set localstorage to toggle showing background images
const backgroundPreferenceKey = "getpositive-background-images";

function updateBackground() {
  const enabled = backgroundToggle.checked;

  quoteCard.classList.toggle("quote-card--with-background", enabled);

  if (enabled) {
    const index = Math.floor(Math.random() * backgrounds.length);
    quoteBackground.src = `${import.meta.env.BASE_URL}${backgrounds[index]}`;
  } else {
    quoteBackground.removeAttribute("src");
  }

  localStorage.setItem(backgroundPreferenceKey, String(enabled));
}

backgroundToggle.checked =
  localStorage.getItem(backgroundPreferenceKey) === "true";

backgroundToggle.addEventListener("change", updateBackground);
updateBackground();

// handle saved quotes
saveQuoteButton.addEventListener("click", () => {
  const quote = quotes[currentQuoteIndex];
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

  const homeLink = document.querySelector(
  '.site-nav a[href="./index.html"]',
);

if (!homeLink) {
  throw new Error("Home navigation link not found.");
}

homeLink.setAttribute("aria-current", "page");
}

loadPagePartials().catch((error) => {
  console.error("Failed to load page partials:", error);
});

