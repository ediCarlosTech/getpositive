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
