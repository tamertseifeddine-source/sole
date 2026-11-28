/* ============================================
   SOLE — STABLE PRODUCTION APP
   HTML PRODUCTS ARE NEVER DELETED
============================================ */

"use strict";

const API_URL = "https://produit-backend-e5gs.onrender.com";

function api(path) {
    return API_URL.replace(/\/+$/, "") + path;
}

function imageUrl(value) {
    if (!value) return "";

    const image = String(value).trim();

    if (/^(https?:|data:|blob:)/i.test(image)) {
        return image;
    }

    if (image.startsWith("/uploads/")) {
        return api(image);
    }

    if (image.startsWith("uploads/")) {
        return api("/" + image);
    }

    return image;
}

const $ = id => document.getElementById(id);

const store = document.querySelector(".store");
const cameraScene = $("cameraScene");
const shoeWall = $("shoeWall");

const productPanel = $("productPanel");
const brandElement = $("brand");
const productNameElement = $("productName");
const productPriceElement = $("productPrice");
const sizesContainer = $("sizes");

const addButton = $("addButton");
const buyNowButton = $("buyNowButton");

const cart = $("cart");
const cartProducts = $("cartProducts");
const cartNumber = $("cartNumber");
const totalPriceElement = $("totalPrice");

const checkoutPanel = $("checkoutPanel");
const checkoutForm = $("checkoutForm");
const checkoutProducts = $("checkoutProducts");
const checkoutTotal = $("checkoutTotal");

const wilayaSelect = $("wilaya");
const communeGroup = $("communeGroup");
const deliveryPriceElement = $("deliveryPrice");

const messageElement = $("message");

let products = [];
let cartItems = [];
let selectedProduct = null;
let selectedSize = null;
let messageTimer = null;
let submittingOrder = false;

const CAMERA_ZOOM = 1.55;
const CAMERA_CENTER_Y = 0.52;


/* ============================================
   DELIVERY PRICES
============================================ */

const deliveryPrices = {
    "Adrar": { domicile: 1400, bureau: 970 },
    "Chlef": { domicile: 850, bureau: 520 },
    "Laghouat": { domicile: 950, bureau: 620 },
    "Oum El Bouaghi": { domicile: 850, bureau: 520 },
    "Batna": { domicile: 900, bureau: 520 },
    "Bejaia": { domicile: 800, bureau: 520 },
    "Biskra": { domicile: 950, bureau: 620 },
    "Bechar": { domicile: 1100, bureau: 970 },
    "Blida": { domicile: 600, bureau: 470 },
    "Bouira": { domicile: 700, bureau: 520 },
    "Tamanrasset": { domicile: 1600, bureau: 1120 },
    "Tebessa": { domicile: 900, bureau: 520 },
    "Tlemcen": { domicile: 900, bureau: 570 },
    "Tiaret": { domicile: 850, bureau: 520 },
    "Tizi Ouzou": { domicile: 750, bureau: 520 },
    "Alger": { domicile: 500, bureau: 370 },
    "Djelfa": { domicile: 950, bureau: 570 },
    "Jijel": { domicile: 900, bureau: 520 },
    "Setif": { domicile: 800, bureau: 520 },
    "Saida": { domicile: 900, bureau: 570 },
    "Skikda": { domicile: 900, bureau: 520 },
    "Sidi Bel Abbes": { domicile: 900, bureau: 520 },
    "Annaba": { domicile: 850, bureau: 520 },
    "Guelma": { domicile: 900, bureau: 520 },
    "Constantine": { domicile: 800, bureau: 520 },
    "Medea": { domicile: 800, bureau: 520 },
    "Mostaganem": { domicile: 900, bureau: 520 },
    "M'Sila": { domicile: 850, bureau: 570 },
    "Mascara": { domicile: 900, bureau: 520 },
    "Ouargla": { domicile: 950, bureau: 670 },
    "Oran": { domicile: 800, bureau: 520 },
    "El Bayadh": { domicile: 1100, bureau: 670 },
    "Bordj Bou Arreridj": { domicile: 800, bureau: 520 },
    "Boumerdes": { domicile: 700, bureau: 520 },
    "El Tarf": { domicile: 850, bureau: 520 },
    "Tissemsilt": { domicile: 900, bureau: 520 },
    "El Oued": { domicile: 950, bureau: 670 },
    "Khenchela": { domicile: 900, bureau: 520 },
    "Souk Ahras": { domicile: 900, bureau: 520 },
    "Tipaza": { domicile: 700, bureau: 520 },
    "Mila": { domicile: 900, bureau: 520 },
    "Ain Defla": { domicile: 900, bureau: 520 },
    "Naama": { domicile: 1100, bureau: 670 },
    "Ain Temouchent": { domicile: 900, bureau: 520 },
    "Ghardaia": { domicile: 950, bureau: 620 },
    "Relizane": { domicile: 900, bureau: 520 },
    "Timimoun": { domicile: 1400, bureau: 970 },
    "Ouled Djellal": { domicile: 950, bureau: 620 },
    "Beni Abbes": { domicile: 1200, bureau: 970 },
    "In Salah": { domicile: 1600, bureau: 1120 },
    "In Guezzam": { domicile: 1600 },
    "Touggourt": { domicile: 950, bureau: 670 },
    "El Meghaier": { domicile: 950 },
    "El Meniaa": { domicile: 1000, bureau: 670 }
};

const communes = {
    "Adrar": ["Adrar"],
    "Chlef": ["Chlef", "Tenes"],
    "Laghouat": ["Laghouat"],
    "Oum El Bouaghi": ["Oum El Bouaghi", "Ain Beida"],
    "Batna": ["Batna", "Ain Touta"],
    "Bejaia": ["Akbou", "Bejaia", "Souk El Tenine"],
    "Biskra": ["Biskra", "Tolga"],
    "Bechar": ["Bechar"],
    "Blida": ["Bougara", "Blida", "Mouzaia"],
    "Bouira": ["Bouira", "Lakhdaria"],
    "Tamanrasset": ["Tamanrasset"],
    "Tebessa": ["Tebessa"],
    "Tlemcen": ["Tlemcen", "Remchi", "Maghnia"],
    "Tiaret": ["Tiaret"],
    "Tizi Ouzou": ["Tizi Ouzou"],
    "Alger": [
        "Ouled Fayet", "Bir Touta", "Kouba", "Baraki",
        "Birkhadem", "Les Eucalyptus", "Reghaia", "Bordj El Kiffan"
    ],
    "Djelfa": ["Djelfa", "Ouled Djellal"],
    "Jijel": ["Jijel", "Taher"],
    "Setif": ["Setif", "El Eulma"],
    "Saida": ["Saida"],
    "Skikda": ["Skikda"],
    "Sidi Bel Abbes": ["Sidi Bel Abbes Benhamouda 22", "Sidi Bel Abbes La Macta3 22"],
    "Annaba": ["Annaba", "El Bouni"],
    "Guelma": ["Guelma"],
    "Constantine": ["Constantine Belle Vue", "Constantine Nouvelle Ville", "Constantine Zouaghi 25"],
    "Medea": ["Medea"],
    "Mostaganem": ["Mostaganem"],
    "M'Sila": ["M'Sila", "Bou Saada"],
    "Mascara": ["Mascara"],
    "Ouargla": ["Ouargla", "Hassi Messaoud"],
    "Oran": ["Maraval", "Canastel", "Morchid"],
    "El Bayadh": ["El Bayadh"],
    "Bordj Bou Arreridj": ["Bordj Bou Arreridj"],
    "Boumerdes": ["Boumerdes", "Dellys", "Bordj Menaiel"],
    "El Tarf": ["El Tarf"],
    "Tissemsilt": ["Tissemsilt"],
    "El Oued": ["El Oued"],
    "Khenchela": ["Khenchela"],
    "Souk Ahras": ["Souk Ahras"],
    "Tipaza": ["Tipaza", "Kolea"],
    "Mila": ["Mila"],
    "Ain Defla": ["Ain Defla"],
    "Naama": ["Mecheria"],
    "Ain Temouchent": ["Ain Temouchent"],
    "Ghardaia": ["Ghardaia"],
    "Relizane": ["Relizane"],
    "Timimoun": ["Timimoun"],
    "Ouled Djellal": ["Ouled Djellal"],
    "Beni Abbes": ["Beni Abbes"],
    "In Salah": ["Ain Salah"],
    "Touggourt": ["Touggourt"],
    "El Meniaa": ["El Meniaa"]
};


/* ============================================
   HELPERS
============================================ */

function formatPrice(value) {
    return Number(value || 0).toLocaleString("fr-FR") + " DA";
}

function showMessage(text) {
    if (!messageElement) return;

    messageElement.textContent = text;
    messageElement.classList.add("show");

    clearTimeout(messageTimer);

    messageTimer = setTimeout(() => {
        messageElement.classList.remove("show");
    }, 3000);
}

function getCartTotal() {
    return cartItems.reduce((sum, item) => {
        return sum + Number(item.product.price || 0);
    }, 0);
}

function normalizeProduct(product, element = null) {
    return {
        id: product.id || null,
        name: String(product.name || "").trim(),
        brand: String(product.brand || "").trim(),
        color: String(product.color || "").trim(),
        price: Number(product.price) || 0,
        sizes: Array.isArray(product.sizes)
            ? product.sizes.map(String)
            : String(product.sizes || "")
                .split(",")
                .map(s => s.trim())
                .filter(Boolean),
        image: imageUrl(product.image || ""),
        element,
        imageElement: element
            ? element.querySelector("img")
            : null
    };
}

function productKey(product) {
    if (product.id !== null && product.id !== undefined && product.id !== "") {
        return "id:" + String(product.id);
    }

    return (
        "name:" +
        product.name.toLowerCase() +
        "|brand:" +
        product.brand.toLowerCase()
    );
}


/* ============================================
   HTML PRODUCTS
   THESE PRODUCTS ARE NEVER REMOVED BY BACKEND
============================================ */

function readHTMLProducts() {
    if (!shoeWall) return [];

    return Array.from(shoeWall.querySelectorAll(".shoe-place"))
        .map(element => {
            const img = element.querySelector("img");

            const product = normalizeProduct({
                id: element.dataset.id || null,
                name: element.dataset.name,
                brand: element.dataset.brand,
                color: element.dataset.color,
                price: element.dataset.price,
                sizes: element.dataset.sizes,
                image: img
                    ? img.getAttribute("src")
                    : ""
            }, element);

            if (img && product.image) {
                img.src = product.image;
            }

            return product;
        })
        .filter(product => product.name);
}

function registerProductClick(element) {
    if (element.dataset.clickReady === "true") return;

    element.dataset.clickReady = "true";

    element.addEventListener("click", event => {
        event.stopPropagation();

        const product = products.find(item => item.element === element);

        if (!product) return;

        if (selectedProduct && selectedProduct.element === element) {
            closeProduct();
            return;
        }

        if (selectedProduct) return;

        openProduct(product);
    });
}

function registerAllProductClicks() {
    if (!shoeWall) return;

    shoeWall.querySelectorAll(".shoe-place").forEach(registerProductClick);
}


/* ============================================
   BACKEND PRODUCTS
   MERGE ONLY — NEVER CLEAR HTML PRODUCTS
============================================ */

function createProductElement(product) {
    const element = document.createElement("div");
    element.className = "shoe-place";

    element.dataset.id = product.id || "";
    element.dataset.name = product.name || "";
    element.dataset.brand = product.brand || "";
    element.dataset.color = product.color || "";
    element.dataset.price = String(product.price || 0);
    element.dataset.sizes = (product.sizes || []).join(",");

    const light = document.createElement("div");
    light.className = "shoe-light";

    const shelf = document.createElement("div");
    shelf.className = "shelf";

    const img = document.createElement("img");
    img.className = "shoe-image";
    img.alt = product.name || "Sneaker";
    img.loading = "lazy";
    img.src = product.image || "";

    const name = document.createElement("div");
    name.className = "shoe-name";
    name.textContent = product.name || "";

    element.append(light, shelf, img, name);

    return element;
}

async function loadBackendProducts() {
    try {
        const response = await fetch(api("/products"), {
            method: "GET",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Backend HTTP " + response.status);
        }

        const data = await response.json();

        if (!data || data.success !== true || !Array.isArray(data.products)) {
            throw new Error("Backend products response is invalid");
        }

        if (data.products.length === 0) {
            console.info("Backend has no products. HTML products remain visible.");
            return;
        }

        const knownProducts = new Set(products.map(productKey));

        data.products.forEach(rawProduct => {
            const product = normalizeProduct(rawProduct);

            if (!product.name || knownProducts.has(productKey(product))) {
                return;
            }

            const element = createProductElement(product);

            shoeWall.appendChild(element);

            product.element = element;
            product.imageElement = element.querySelector("img");

            products.push(product);
            knownProducts.add(productKey(product));

            registerProductClick(element);
        });

        console.info("Backend products merged without deleting HTML products.");

    } catch (error) {
        console.warn("Backend products unavailable. HTML catalog remains active.", error);
    }
}


/* ============================================
   PRODUCT PANEL
============================================ */

function showProductInfo(product) {
    selectedSize = null;

    brandElement.textContent = product.brand || "";
    productNameElement.textContent = product.name;
    productPriceElement.textContent = formatPrice(product.price);

    sizesContainer.replaceChildren();

    (product.sizes || []).forEach(size => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "size";
        button.textContent = size;

        button.addEventListener("click", () => {
            selectedSize = size;

            sizesContainer.querySelectorAll(".size").forEach(item => {
                item.classList.remove("selected");
            });

            button.classList.add("selected");

            addButton.disabled = false;
            buyNowButton.disabled = false;

            addButton.textContent = "ADD TO CART";
        });

        sizesContainer.appendChild(button);
    });

    addButton.disabled = true;
    buyNowButton.disabled = true;

    addButton.textContent = "Pick a size";
}

function openProduct(product) {
    if (!product || !product.element) return;

    selectedProduct = product;

    showProductInfo(product);

    product.element.classList.add("selected");

    store.classList.add("product-selected");
    store.classList.add("camera-active");

    productPanel.classList.add("open");

    requestAnimationFrame(() => moveCameraTo(product));
}

function closeProduct() {
    if (!selectedProduct) return;

    selectedProduct.element.classList.remove("selected");

    store.classList.remove("product-selected");
    store.classList.remove("camera-active");

    cameraScene.style.transform = "translate3d(0,0,0) scale(1)";

    productPanel.classList.remove("open");

    selectedProduct = null;
    selectedSize = null;
}

function moveCameraTo(product) {
    if (!product || !product.element) return;

    const storeRect = store.getBoundingClientRect();
    const shoeRect = product.element.getBoundingClientRect();

    const shoeCenterX = shoeRect.left + shoeRect.width / 2;
    const shoeCenterY = shoeRect.top + shoeRect.height / 2;

    const panelWidth = productPanel.offsetWidth;

    const targetX = storeRect.left +
        (store.clientWidth - panelWidth) / 2;

    const targetY = storeRect.top +
        store.clientHeight * CAMERA_CENTER_Y;

    const moveX = targetX - shoeCenterX * CAMERA_ZOOM;
    const moveY = targetY - shoeCenterY * CAMERA_ZOOM;

    cameraScene.style.transform =
        `translate3d(${moveX}px, ${moveY}px, 0) scale(${CAMERA_ZOOM})`;
}


/* ============================================
   CART
============================================ */

function addSelectedToCart() {
    if (!selectedProduct || selectedSize === null) {
        showMessage("Please choose a size first.");
        return false;
    }

    cartItems.push({
        product: selectedProduct,
        size: selectedSize
    });

    updateCart();

    return true;
}

function updateCart() {
    cartNumber.textContent = String(cartItems.length);
    cartProducts.replaceChildren();

    if (cartItems.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "Your cart is empty.";
        cartProducts.appendChild(empty);

        totalPriceElement.textContent = formatPrice(0);
        return;
    }

    cartItems.forEach((item, index) => {
        const row = document.createElement("div");
        row.className = "cart-item";

        const img = document.createElement("img");
        img.src = item.product.image || "";
        img.alt = item.product.name;

        const info = document.createElement("div");
        info.className = "cart-info";

        const name = document.createElement("strong");
        name.textContent = item.product.name;

        const details = document.createElement("small");
        details.textContent =
            `Size ${item.size} · ${formatPrice(item.product.price)}`;

        info.append(name, details);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "remove";
        remove.textContent = "×";
        remove.setAttribute("aria-label", "Remove product");

        remove.addEventListener("click", () => {
            cartItems.splice(index, 1);
            updateCart();
            updateCheckoutSummary();
        });

        row.append(img, info, remove);
        cartProducts.appendChild(row);
    });

    totalPriceElement.textContent = formatPrice(getCartTotal());
}

addButton.addEventListener("click", () => {
    if (addSelectedToCart()) {
        updateCart();
        showMessage("Added to cart successfully ✓");
    }
});

buyNowButton.addEventListener("click", () => {
    if (!addSelectedToCart()) return;

    updateCart();
    closeProduct();
    openCheckout();
});

$("cartButton").addEventListener("click", () => {
    cart.classList.add("open");
});

$("closeCart").addEventListener("click", () => {
    cart.classList.remove("open");
});

$("checkout").addEventListener("click", openCheckout);


/* ============================================
   DELIVERY
============================================ */

function getDeliveryType() {
    const selected = document.querySelector(
        'input[name="deliveryType"]:checked'
    );

    return selected ? selected.value : "";
}

function getDeliveryPrice() {
    const wilaya = wilayaSelect.value;
    const type = getDeliveryType();

    if (!deliveryPrices[wilaya] || !type) return 0;

    return deliveryPrices[wilaya][type] || 0;
}

function updateCommuneField() {
    const wilaya = wilayaSelect.value;
    const type = getDeliveryType();

    communeGroup.replaceChildren();

    if (!type) {
        communeGroup.classList.remove("show");
        return;
    }

    communeGroup.classList.add("show");

    const label = document.createElement("label");
    label.htmlFor = "commune";
    label.textContent = "Commune";

    const list = communes[wilaya] || [];

    let field;

    if (type === "bureau" && list.length > 0) {
        field = document.createElement("select");

        const first = document.createElement("option");
        first.value = "";
        first.textContent = "Select your commune";
        field.appendChild(first);

        list.forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            field.appendChild(option);
        });
    } else {
        field = document.createElement("input");
        field.type = "text";
        field.placeholder = "Enter your commune";
        field.autocomplete = "address-level2";
    }

    field.id = "commune";
    field.name = "commune";
    field.required = true;

    communeGroup.append(label, field);
}

function updateDelivery() {
    const wilaya = wilayaSelect.value;
    const bureauRadio = document.querySelector(
        'input[name="deliveryType"][value="bureau"]'
    );

    const domicileRadio = document.querySelector(
        'input[name="deliveryType"][value="domicile"]'
    );

    const hasBureau = Boolean(
        deliveryPrices[wilaya] &&
        deliveryPrices[wilaya].bureau !== undefined
    );

    if (bureauRadio) {
        const bureauLabel = bureauRadio.closest("label");

        if (bureauLabel) {
            bureauLabel.style.display = hasBureau ? "" : "none";
        }

        if (!hasBureau && bureauRadio.checked) {
            bureauRadio.checked = false;

            if (domicileRadio) {
                domicileRadio.checked = true;
            }
        }
    }

    updateCommuneField();

    const delivery = getDeliveryPrice();

    deliveryPriceElement.textContent = formatPrice(delivery);
    checkoutTotal.textContent = formatPrice(getCartTotal() + delivery);
}

wilayaSelect.addEventListener("change", updateDelivery);

document.querySelectorAll('input[name="deliveryType"]').forEach(radio => {
    radio.addEventListener("change", updateDelivery);
});


/* ============================================
   CHECKOUT
============================================ */

function updateCheckoutSummary() {
    checkoutProducts.replaceChildren();

    cartItems.forEach(item => {
        const row = document.createElement("div");
        row.className = "checkout-product";

        const name = document.createElement("span");
        name.textContent = `${item.product.name} · Size ${item.size}`;

        const price = document.createElement("span");
        price.textContent = formatPrice(item.product.price);

        row.append(name, price);
        checkoutProducts.appendChild(row);
    });

    updateDelivery();
}

function openCheckout() {
    if (cartItems.length === 0) {
        showMessage("Your cart is empty.");
        return;
    }

    cart.classList.remove("open");
    updateCheckoutSummary();
    checkoutPanel.classList.add("open");
}

$("closeCheckout").addEventListener("click", () => {
    checkoutPanel.classList.remove("open");
});


/* ============================================
   ORDER SUBMISSION
============================================ */
/* ============================================
   ORDER SUBMISSION
============================================ */

checkoutForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (submittingOrder) return;

    if (cartItems.length === 0) {
        showMessage("Your cart is empty.");
        return;
    }

    if (!checkoutForm.reportValidity()) return;

    const firstName = $("firstName").value.trim();
    const lastName = $("lastName").value.trim();
    const phone = $("phone").value.trim();

    const wilaya = wilayaSelect.value;
    const deliveryType = getDeliveryType();

    const communeElement = $("commune");
    const commune = communeElement
        ? communeElement.value.trim()
        : "";

    if (!deliveryType) {
        showMessage("Please select delivery type.");
        return;
    }

    if (!deliveryPrices[wilaya]) {
        showMessage("Please select a valid wilaya.");
        return;
    }

    if (!commune) {
        showMessage("Please enter your commune.");
        return;
    }

    const deliveryPrice = getDeliveryPrice();

    // =========================
    // PRODUCTS
    // =========================

    const orderProducts = cartItems.map(item => ({
        id: item.product.id || null,

        name: item.product.name,

        productName: item.product.name,

        brand: item.product.brand || "غير محدد",

        size: String(item.size),

        color: item.product.color || "غير محدد",

        quantity: 1,

        price: Number(item.product.price),

        unitPrice: Number(item.product.price)
    }));

    // =========================
    // CALCULATIONS
    // =========================

    const quantity = orderProducts.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const productsTotal = orderProducts.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const discount = 0;

    const priceBeforeDiscount = productsTotal;

    const finalProductsTotal = productsTotal - discount;

    const finalTotal = finalProductsTotal + deliveryPrice;

    // =========================
    // ORDER DATA
    // =========================

    const order = {
        firstName,
        lastName,
        phone,

        wilaya,
        commune,

        deliveryType,
        deliveryPrice,

        products: orderProducts,

        quantity,

        productsTotal: finalProductsTotal,

        priceBeforeDiscount,

        discount,

        total: finalTotal
    };

    console.log("ORDER DATA:", order);

    // =========================
    // SUBMIT
    // =========================

    const submitButton = checkoutForm.querySelector(
        '[type="submit"]'
    );

    submittingOrder = true;

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    try {

        const response = await fetch(api("/order"), {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(order)
        });

        const result = await response.json();

        if (!response.ok || result.success !== true) {
            throw new Error(
                result.message || "Order could not be sent."
            );
        }

        showMessage("Order sent successfully ✓");

        // Clear cart only after successful submission.

        cartItems = [];

        updateCart();

        checkoutForm.reset();

        checkoutPanel.classList.remove("open");

        updateDelivery();

    } catch (error) {

        console.error("Order error:", error);

        showMessage(
            error.message ||
            "Error sending order. Please try again."
        );

    } finally {

        submittingOrder = false;

        submitButton.disabled = false;

        submitButton.textContent =
            "CONFIRMER LA COMMANDE →";
    }
});

/* ============================================
   CLOSE PRODUCT / ESCAPE
============================================ */

document.addEventListener("click", event => {
    if (!selectedProduct) return;

    if (
        productPanel.contains(event.target) ||
        cart.contains(event.target) ||
        event.target.closest("#cartButton") ||
        event.target.closest(".shoe-place")
    ) {
        return;
    }

    closeProduct();
});

document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;

    if (checkoutPanel.classList.contains("open")) {
        checkoutPanel.classList.remove("open");
    } else if (cart.classList.contains("open")) {
        cart.classList.remove("open");
    } else {
        closeProduct();
    }
});

window.addEventListener("resize", () => {
    if (selectedProduct) {
        requestAnimationFrame(() => {
            if (selectedProduct) moveCameraTo(selectedProduct);
        });
    }
});


/* ============================================
   START
============================================ */

function startApp() {
    // Read products from HTML first.
    products = readHTMLProducts();

    // Attach click events immediately.
    registerAllProductClicks();

    // Initialize cart and delivery.
    updateCart();
    updateDelivery();

    // Backend runs in the background.
    // It can add products, but cannot delete HTML products.
    loadBackendProducts();

    console.info("SOLE started. HTML products:", products.length);
}

startApp();
