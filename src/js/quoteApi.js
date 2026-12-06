let quotePool = null;
let previousQuoteId = null;

export async function getRandomQuote() {
  if (!quotePool) {
    const response = await fetch("/api/quotes");

    if (!response.ok) {
      throw new Error(`Could not load quotes (${response.status}).`);
    }

    const data = await response.json();

    if (
      !Array.isArray(data) ||
      data.length === 0 ||
      data.some(
        (item) =>
          !item ||
          typeof item.q !== "string" ||
          typeof item.a !== "string",
      )
    ) {
      throw new Error("Quote service returned an unexpected response.");
    }

    quotePool = data
      .map((item) => {
        const text = item.q.trim();
        const author = item.a.trim() || "Unknown";

        return {
          id: `zenquotes:${author}:${text}`,
          text,
          author,
        };
      })
      .filter((quote) => quote.text);

    if (quotePool.length === 0) {
      throw new Error("Quote service returned no usable quotes.");
    }
  }

  const candidates = quotePool.filter(
    (quote) => quote.id !== previousQuoteId,
  );
  const availableQuotes = candidates.length > 0 ? candidates : quotePool;
  const quote =
    availableQuotes[Math.floor(Math.random() * availableQuotes.length)];

  previousQuoteId = quote.id;
  return quote;
}