const searchBar = document.querySelector(".search");
const searchPrompt = searchBar?.querySelector(".search-prompt");
const searchInput = searchBar?.querySelector("#product-search");
const searchToggle = searchBar?.querySelector(".search-toggle");
const searchStatus = document.querySelector(".search-status");
const bestsellerSection = document.querySelector(
  ".products.tinted:not(.nouveautés)",
);
const searchableSections = [
  ...document.querySelectorAll(".nouveautés, #produits"),
];

if (
  !searchBar ||
  !searchPrompt ||
  !searchInput ||
  !searchToggle ||
  !searchStatus ||
  !bestsellerSection ||
  searchableSections.length === 0
) {
  throw new Error("Éléments de recherche des produits introuvables.");
}

function normalizeSearchText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function getCardSearchText(card) {
  const cardCopy = card.cloneNode(true);
  cardCopy.querySelectorAll(".add-to-cart").forEach((button) => button.remove());
  const translatedText = [...card.querySelectorAll("[data-en]")].map(
    (element) => element.dataset.en.replace(/<[^>]+>/g, " "),
  );
  const imageText = [...card.querySelectorAll("img")].flatMap((image) => [
    image.alt,
    image.dataset.enAlt || "",
  ]);

  return normalizeSearchText(
    [cardCopy.textContent, ...translatedText, ...imageText].join(" "),
  );
}

function resetSearchResults() {
  for (const section of searchableSections) {
    section.hidden = false;
    for (const card of section.querySelectorAll(".card")) {
      card.hidden = false;
    }
  }

  bestsellerSection.hidden = false;
  const discoverMore = document.querySelector("#produits > .center");
  if (discoverMore) {
    discoverMore.hidden = false;
  }
  searchStatus.hidden = true;
  searchStatus.textContent = "";
}

function updateSearchResults() {
  const query = normalizeSearchText(searchInput.value.trim());
  if (!query) {
    resetSearchResults();
    return;
  }

  bestsellerSection.hidden = true;
  let totalMatches = 0;

  for (const section of searchableSections) {
    let sectionMatches = 0;
    for (const card of section.querySelectorAll(".card")) {
      const matches = getCardSearchText(card).includes(query);
      card.hidden = !matches;
      if (matches) {
        sectionMatches += 1;
      }
    }
    section.hidden = sectionMatches === 0;
    totalMatches += sectionMatches;
  }

  const discoverMore = document.querySelector("#produits > .center");
  if (discoverMore) {
    discoverMore.hidden = true;
  }

  searchStatus.hidden = totalMatches > 0;
  if (totalMatches === 0) {
    searchStatus.textContent =
      document.documentElement.lang === "en"
        ? searchStatus.dataset.enNoResults
        : searchStatus.dataset.frNoResults;
  }
}

function closeSearch() {
  searchInput.value = "";
  searchInput.hidden = true;
  searchPrompt.hidden = false;
  searchBar.classList.remove("is-open");
  searchToggle.setAttribute("aria-expanded", "false");
  resetSearchResults();
}

searchToggle.addEventListener("click", () => {
  const isOpen = searchToggle.getAttribute("aria-expanded") === "true";
  if (isOpen) {
    closeSearch();
    return;
  }

  searchPrompt.hidden = true;
  searchInput.hidden = false;
  searchBar.classList.add("is-open");
  searchToggle.setAttribute("aria-expanded", "true");
  searchInput.focus();
});

searchInput.addEventListener("input", updateSearchResults);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && searchToggle.getAttribute("aria-expanded") === "true") {
    closeSearch();
    searchToggle.focus();
  }
});

window.addEventListener("site-language-change", () => {
  searchInput.value = "";
  resetSearchResults();
});
