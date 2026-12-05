import { loadPartial } from "./utils.js";
import quotes from "../json/quotes.json";
import backgrounds from "../json/backgrounds.json";

const quoteText = document.querySelector("#quote-text");
const quoteAuthor = document.querySelector("#quote-author");
const quoteCard = document.querySelector(".quote-card");
const quoteBackground = document.querySelector("#quote-background");
const backgroundToggle = document.querySelector("#background-toggle");

if (
  !quoteText ||
  !quoteAuthor ||
  !quoteCard ||
  !quoteBackground ||
  !backgroundToggle
) {
  throw new Error("Quote or background elements not found in the page.");
}

if (quotes.length === 0) {
  throw new Error("No quotes available.");
}

if (backgrounds.length === 0) {
  throw new Error("No background images available.");
}

quoteText.textContent = `"${quotes[0].text}"`;
quoteAuthor.textContent = `— ${quotes[0].author}`;

// variavel to set localstorage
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

async function loadPagePartials() {
  await Promise.all([
    loadPartial("#site-header", "header.html"),
    loadPartial("#site-footer", "footer.html"),
  ]);
}

loadPagePartials().catch((error) => {
  console.error("Failed to load page partials:", error);
});
