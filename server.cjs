const express = require("express");
const path = require("path");
const scriptureReferences = require("./src/json/scripture-references.json");

const app = express();
const port = process.env.PORT || 3000;
const distPath = path.join(__dirname, "dist");
const cacheDuration = 60 * 60 * 1000;

let cachedQuotes = null;
let cacheExpiresAt = 0;
let pendingRequest = null;

async function fetchQuotes() {
  const response = await fetch("https://zenquotes.io/api/quotes");

  if (!response.ok) {
    throw new Error(`ZenQuotes returned HTTP ${response.status}.`);
  }

  const quotes = await response.json();
  const validResponse =
    Array.isArray(quotes) &&
    quotes.length > 0 &&
    quotes.every(
      (quote) =>
        quote &&
        typeof quote.q === "string" &&
        typeof quote.a === "string",
    );

  if (!validResponse) {
    throw new Error("ZenQuotes returned an unexpected response.");
  }

  cachedQuotes = quotes;
  cacheExpiresAt = Date.now() + cacheDuration;
  return quotes;
}

app.get("/api/quotes", async (request, response) => {
  try {
    if (cachedQuotes && Date.now() < cacheExpiresAt) {
      return response.json(cachedQuotes);
    }

    if (!pendingRequest) {
      pendingRequest = fetchQuotes();
    }

    return response.json(await pendingRequest);
  } catch (error) {
    console.error("Could not load quotes from ZenQuotes:", error);
    return response.status(502).json({ error: "Quote service is unavailable." });
  } finally {
    pendingRequest = null;
  }
});

app.get("/api/scripture/random", async (request, response) => {
  try {
    const randomIndex = Math.floor(
      Math.random() * scriptureReferences.length,
    );
    const reference = scriptureReferences[randomIndex];
    const referenceForUrl = reference.replace(/ /g, "+");

    const upstreamResponse = await fetch(
      `https://bible-api.com/${referenceForUrl}?translation=kjv`,
    );

    if (!upstreamResponse.ok) {
      return response
        .status(502)
        .json({ error: `Bible API returned HTTP ${upstreamResponse.status}.` });
    }

    const data = await upstreamResponse.json();
    const verse =
      data && Array.isArray(data.verses) ? data.verses[0] : null;

    if (
      !verse ||
      typeof verse.book_id !== "string" ||
      typeof verse.chapter !== "number" ||
      typeof verse.verse !== "number" ||
      typeof data.reference !== "string" ||
      typeof data.text !== "string" ||
      typeof data.translation_id !== "string"
    ) {
      return response
        .status(502)
        .json({ error: "Bible API returned an unexpected response." });
    }

    return response.json({
      id: `${verse.book_id}-${verse.chapter}-${verse.verse}`,
      reference: data.reference,
      text: data.text.trim(),
      translation: data.translation_id.toUpperCase(),
    });
  } catch (error) {
    console.error("Could not load a random scripture:", error);
    return response
      .status(502)
      .json({ error: "Scripture service is unavailable." });
  }
});

app.use(express.static(distPath));

app.listen(port, () => {
  console.log(`Get Positive server listening on port ${port}`);
});