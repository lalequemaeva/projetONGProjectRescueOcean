const cartStorageKey = "project-rescue-ocean-cart";
const cartMarks = [...document.querySelectorAll(".cart-mark")];
const cartAnnouncement = document.querySelector(".cart-announcement");
const cartDialog = document.querySelector("#cart-dialog");
const cartClose = cartDialog?.querySelector(".cart-close");
const cartEmpty = cartDialog?.querySelector(".cart-empty");
const cartItems = cartDialog?.querySelector(".cart-items");
const cartTotal = cartDialog?.querySelector(".cart-total");
const cartTotalAmount = cartDialog?.querySelector(".cart-total-amount");

if (
  cartMarks.length === 0 ||
  !cartAnnouncement ||
  !cartDialog ||
  !cartClose ||
  !cartEmpty ||
  !cartItems ||
  !cartTotal ||
  !cartTotalAmount
) {
  throw new Error("Éléments du panier introuvables.");
}

const cartProducts = new Map([
  [
    "assets/Gants.svg",
    { nameFr: "Gants réutilisables", nameEn: "Reusable gloves", priceCents: 1500 },
  ],
  [
    "assets/kit enfant 1.png",
    {
      nameFr: "Kit « Petit protecteur de l’océan »",
      nameEn: "Little Ocean Protector Kit",
      priceCents: 1500,
    },
  ],
  [
    "assets/planche_stickers_titre.png",
    {
      nameFr: "Autocollants « Protégeons l’océan »",
      nameEn: "“Protect the Ocean” stickers",
      priceCents: 1000,
    },
  ],
  [
    "assets/8.webp",
    {
      nameFr: "Gourde isotherme Project Rescue Ocean",
      nameEn: "Project Rescue Ocean insulated bottle",
      priceCents: 2000,
    },
  ],
  [
    "assets/25-2.webp",
    {
      nameFr: "Sac de collecte en toile de jute",
      nameEn: "Jute collection bag",
      priceCents: 500,
    },
  ],
  [
    "assets/14-1.webp",
    {
      nameFr: "Cendrier de poche Project Rescue Ocean",
      nameEn: "Project Rescue Ocean pocket ashtray",
      priceCents: 200,
    },
  ],
  [
    "assets/41.webp",
    {
      nameFr: "Livre Ivy la sirène, le trésor des océans",
      nameEn: "Ivy the Mermaid: The Ocean Treasure",
      priceCents: 1500,
    },
  ],
  [
    "assets/01-cinq-stickers-officiels-decor-reference.webp",
    {
      nameFr: "Pack stickers Project Rescue Ocean",
      nameEn: "Project Rescue Ocean sticker pack",
      priceCents: 500,
    },
  ],
]);

const capProduct = {
  nameFr: "Casquette officielle Project Rescue Ocean",
  nameEn: "Official Project Rescue Ocean cap",
  priceCents: 2000,
};

for (const card of document.querySelectorAll("article.card")) {
  const image = card.querySelector("img");
  if (!image) {
    continue;
  }

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "add-to-cart";
  addButton.dataset.cartAdd = image.getAttribute("src");
  addButton.dataset.cardAddButton = "true";
  card.append(addButton);
}

function readCart() {
  const storedCart = window.localStorage.getItem(cartStorageKey);
  if (storedCart === null) {
    return {};
  }

  const cart = JSON.parse(storedCart);
  if (
    cart === null ||
    typeof cart !== "object" ||
    Array.isArray(cart) ||
    !Object.entries(cart).every(
      ([productId, quantity]) =>
        productId.length > 0 && Number.isSafeInteger(quantity) && quantity > 0,
    )
  ) {
    throw new Error("Le contenu enregistré du panier est invalide.");
  }

  return cart;
}

function getCartItemCount(cart) {
  return Object.values(cart).reduce((total, quantity) => total + quantity, 0);
}

function getCartProduct(productId) {
  const product =
    cartProducts.get(productId) ||
    (productId.startsWith("assets/Casquettes-") ? capProduct : null);
  if (!product) {
    throw new Error(`Produit introuvable dans le panier : ${productId}`);
  }
  return product;
}

function formatPrice(priceCents) {
  return `${(priceCents / 100).toFixed(2).replace(".", ",")} €`;
}

function renderCartContents(cart, isEnglish) {
  const entries = Object.entries(cart);
  cartEmpty.hidden = entries.length > 0;
  cartItems.hidden = entries.length === 0;
  cartTotal.hidden = entries.length === 0;
  cartItems.replaceChildren();

  let totalCents = 0;

  for (const [productId, quantity] of entries) {
    const product = getCartProduct(productId);
    const lineTotalCents = product.priceCents * quantity;
    totalCents += lineTotalCents;
    if (
      !Number.isSafeInteger(lineTotalCents) ||
      !Number.isSafeInteger(totalCents)
    ) {
      throw new Error("Le total du panier dépasse la valeur prise en charge.");
    }

    const item = document.createElement("li");
    item.className = "cart-item";

    const image = document.createElement("img");
    image.src = productId;
    image.alt = "";

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const name = document.createElement("span");
    name.className = "cart-item-name";
    name.textContent = isEnglish ? product.nameEn : product.nameFr;

    const itemQuantity = document.createElement("span");
    itemQuantity.className = "cart-item-quantity";
    itemQuantity.textContent = `${quantity} × ${formatPrice(product.priceCents)}`;

    const subtotal = document.createElement("strong");
    subtotal.className = "cart-item-subtotal";
    subtotal.textContent = formatPrice(lineTotalCents);

    const removeButton = document.createElement("button");
    removeButton.className = "cart-item-remove";
    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute(
      "aria-label",
      isEnglish
        ? `Remove ${product.nameEn} from your cart`
        : `Retirer ${product.nameFr} du panier`,
    );
    removeButton.addEventListener("click", () => {
      const updatedCart = readCart();
      const itemIndex = entries.findIndex(([id]) => id === productId);
      if (!Object.hasOwn(updatedCart, productId)) {
        throw new Error(`Produit absent du panier : ${productId}`);
      }

      delete updatedCart[productId];
      window.localStorage.setItem(cartStorageKey, JSON.stringify(updatedCart));
      updateCartDisplay();

      const remainingCount = getCartItemCount(updatedCart);
      cartAnnouncement.textContent = isEnglish
        ? `Item removed from your cart. ${remainingCount} ${remainingCount === 1 ? "item" : "items"} in your cart.`
        : `Article retiré du panier. ${remainingCount} article${remainingCount === 1 ? "" : "s"} dans votre panier.`;

      const nextRemoveButton = cartItems.querySelectorAll(".cart-item-remove")[
        Math.min(itemIndex, cartItems.children.length - 1)
      ];
      (nextRemoveButton || cartClose).focus();
    });

    info.append(name, itemQuantity);
    item.append(image, info, subtotal, removeButton);
    cartItems.append(item);
  }

  cartTotalAmount.textContent = formatPrice(totalCents);
}

function updateCartDisplay() {
  const cart = readCart();
  const itemCount = getCartItemCount(cart);
  const isEnglish = document.documentElement.lang === "en";

  for (const mark of cartMarks) {
    const count = mark.querySelector(".cart-count");
    count.textContent = itemCount > 99 ? "99+" : String(itemCount);
    count.hidden = itemCount === 0;
    mark.setAttribute(
      "aria-label",
      isEnglish
        ? `Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`
        : `Panier, ${itemCount} article${itemCount === 1 ? "" : "s"}`,
    );
  }

  renderCartContents(cart, isEnglish);
}

function updateCardButtonLabels() {
  const isEnglish = document.documentElement.lang === "en";
  for (const button of document.querySelectorAll("[data-card-add-button]")) {
    button.textContent = isEnglish ? "Add to cart" : "Ajouter au panier";
  }
}

for (const mark of cartMarks) {
  mark.addEventListener("click", () => {
    updateCartDisplay();
    cartDialog.showModal();
  });
}

cartClose.addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) {
    cartDialog.close();
  }
});

for (const button of document.querySelectorAll("[data-cart-add]")) {
  button.addEventListener("click", () => {
    const cart = readCart();
    const productId = button.dataset.cartAdd;
    cart[productId] = (cart[productId] || 0) + 1;
    window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    updateCartDisplay();

    const itemCount = getCartItemCount(cart);
    const isEnglish = document.documentElement.lang === "en";
    cartAnnouncement.textContent = isEnglish
      ? `${itemCount} ${itemCount === 1 ? "item" : "items"} in your cart.`
      : `${itemCount} article${itemCount === 1 ? "" : "s"} dans votre panier.`;
  });
}

window.addEventListener("site-language-change", () => {
  updateCardButtonLabels();
  updateCartDisplay();
});

window.addEventListener("storage", (event) => {
  if (event.key === cartStorageKey) {
    updateCartDisplay();
  }
});

updateCardButtonLabels();
updateCartDisplay();
