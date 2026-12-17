const languageButton = document.querySelector(".language-toggle");

if (!languageButton) {
  throw new Error("Bouton de changement de langue introuvable.");
}

const translatableNodes = [...document.querySelectorAll("[data-en]")];
const frenchMarkup = new Map(
  translatableNodes.map((element) => [element, element.innerHTML]),
);
const translatedAttributes = ["alt", "aria-label", "placeholder", "title"];
const originalAttributes = new Map();

for (const element of document.querySelectorAll(
  translatedAttributes.map((attribute) => `[data-en-${attribute}]`).join(","),
)) {
  const attributes = new Map();

  for (const attribute of translatedAttributes) {
    if (element.hasAttribute(`data-en-${attribute}`)) {
      attributes.set(attribute, element.getAttribute(attribute));
    }
  }

  originalAttributes.set(element, attributes);
}

function getLanguage() {
  const queryLanguage = new URLSearchParams(window.location.search).get("lang");
  if (queryLanguage === "en" || queryLanguage === "fr") {
    return queryLanguage;
  }

  try {
    const savedLanguage = window.localStorage.getItem("site-language");
    if (savedLanguage === "en" || savedLanguage === "fr") {
      return savedLanguage;
    }
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "SecurityError")) {
      throw error;
    }
  }

  return "fr";
}

function updateInternalLinks(language) {
  for (const link of document.querySelectorAll("a[href]")) {
    const href = link.getAttribute("href");
    if (!/\.html(?:[?#]|$)/i.test(href)) {
      continue;
    }

    const url = new URL(href, window.location.href);
    if (
      url.protocol !== window.location.protocol ||
      url.host !== window.location.host ||
      !/\.html$/i.test(url.pathname)
    ) {
      continue;
    }

    if (language === "en") {
      url.searchParams.set("lang", "en");
    } else {
      url.searchParams.delete("lang");
    }

    const fileName = url.pathname.split("/").pop();
    link.href = `${fileName}${url.search}${url.hash}`;
  }
}

function updateCurrentUrl(language) {
  const url = new URL(window.location.href);
  if (language === "en") {
    url.searchParams.set("lang", "en");
  } else {
    url.searchParams.delete("lang");
  }

  try {
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "SecurityError")) {
      throw error;
    }
  }
}

function setLanguage(language) {
  const isEnglish = language === "en";
  document.documentElement.lang = language;

  for (const element of translatableNodes) {
    element.innerHTML = isEnglish ? element.dataset.en : frenchMarkup.get(element);
  }

  for (const [element, attributes] of originalAttributes) {
    for (const [attribute, frenchValue] of attributes) {
      element.setAttribute(
        attribute,
        isEnglish ? element.getAttribute(`data-en-${attribute}`) : frenchValue,
      );
    }
  }

  const flag = languageButton.querySelector("img");
  flag.src = isEnglish ? "assets/flag-us.svg" : "assets/flag-fr.svg";
  languageButton.setAttribute(
    "aria-label",
    isEnglish ? "Switch to French" : "Passer le site en anglais",
  );
  languageButton.title = isEnglish ? "Switch to French" : "Passer le site en anglais";

  updateInternalLinks(language);
  updateCurrentUrl(language);
  window.dispatchEvent(
    new CustomEvent("site-language-change", { detail: { language } }),
  );
}

languageButton.addEventListener("click", () => {
  const language = document.documentElement.lang === "en" ? "fr" : "en";
  setLanguage(language);

  try {
    window.localStorage.setItem("site-language", language);
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "SecurityError")) {
      throw error;
    }
  }
});

setLanguage(getLanguage());
