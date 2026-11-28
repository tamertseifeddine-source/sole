/* ============================================
   SOLE — PRODUCTION APP.JS
   FRONTEND FIRST — BACKEND SECOND
============================================ */


/* ============================================
   API CONFIGURATION
============================================ */

const API_URL = "https://produit-backend-e5gs.onrender.com";


/* ============================================
   API HELPER
============================================ */

function getApiUrl(path) {
    return `${API_URL.replace(/\/$/, "")}${path}`;
}

function getImageUrl(image) {

    if (!image) return "";

    if (
        image.startsWith("https://") ||
        image.startsWith("http://") ||
        image.startsWith("data:")
    ) {
        return image;
    }

    if (image.startsWith("/uploads/")) {
        return getApiUrl(image);
    }

    return image;
}


/* ============================================
   PRODUCTS
============================================ */

let products = [];


/* ============================================
   LOAD PRODUCTS FROM HTML
   HTML IS THE PRIMARY SOURCE
============================================ */

function loadProductsFromHTML() {

    const shoeWall = document.getElementById("shoeWall");

    if (!shoeWall) return;

    const shoeElements = shoeWall.querySelectorAll(".shoe-place");

    products = Array.from(shoeElements).map(shoe => {

        const image = shoe.querySelector(
            ".shoe-image, .shoe-imagex"
        );

        const sizes = (shoe.dataset.sizes || "")
            .split(",")
            .map(size => size.trim())
            .filter(Boolean);

        const product = {

            id: shoe.dataset.id || null,

            name: shoe.dataset.name || "",

            brand: shoe.dataset.brand || "",

            color: shoe.dataset.color || "",

            price: Number(shoe.dataset.price) || 0,

            sizes,

            image: image
                ? getImageUrl(
                    image.getAttribute("src") || image.src
                )
                : "",

            element: shoe,

            imageElement: image

        };

        if (image) {
            image.src = product.image;
        }

        return product;

    });

    setupProductClicks();

    console.log("HTML products loaded:", products);

}


/* ============================================
   LOAD PRODUCTS FROM SERVER
   NEVER REMOVE HTML PRODUCTS IF SERVER IS EMPTY
============================================ */

async function loadProductsFromServer() {

    try {

        const response = await fetch(
            getApiUrl("/products")
        );

        if (!response.ok) {
            throw new Error("Server response error");
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.products)) {
            throw new Error("Invalid products response");
        }

        // Empty server response must NEVER delete HTML products.
        if (data.products.length === 0) {

            console.log(
                "Backend returned an empty list. Keeping HTML products."
            );

            return;

        }

        const shoeWall = document.getElementById("shoeWall");

        if (!shoeWall) return;

        // Build new elements before replacing anything.
        const fragment = document.createDocumentFragment();

        const newProducts = data.products.map(product => {

            const shoe = document.createElement("div");

            shoe.className = "shoe-place";

            shoe.dataset.id = product.id || "";

            shoe.dataset.name = product.name || "";

            shoe.dataset.brand = product.brand || "";

            shoe.dataset.color = product.color || "";

            shoe.dataset.price = product.price || 0;

            shoe.dataset.sizes = Array.isArray(product.sizes)
                ? product.sizes.join(",")
                : "";

            const light = document.createElement("div");

            light.className = "shoe-light";

            const shelf = document.createElement("div");

            shelf.className = "shelf";

            const img = document.createElement("img");

            img.className = "shoe-image";

            img.alt = product.name || "Sneaker";

            img.loading = "lazy";

            img.src = getImageUrl(product.image);

            const name = document.createElement("div");

            name.className = "shoe-name";

            name.textContent = product.name || "";

            shoe.append(
                light,
                shelf,
                img,
                name
            );

            fragment.appendChild(shoe);

            return {

                id: product.id,

                name: product.name || "",

                brand: product.brand || "",

                color: product.color || "",

                price: Number(product.price) || 0,

                sizes: Array.isArray(product.sizes)
                    ? product.sizes
                    : [],

                image: getImageUrl(product.image),

                element: shoe,

                imageElement: img

            };

        });

        // Do not replace the currently displayed products
        // while a product or cart interaction is active.
        if (
            selectedProduct ||
            cartItems.length > 0
        ) {

            console.log(
                "Backend products received. Keeping current display during interaction."
            );

            return;

        }

        // Replace HTML only when the server has real products.
        shoeWall.replaceChildren(fragment);

        products = newProducts;

        setupProductClicks();

        console.log("Backend products loaded:", products);

    } catch (error) {

        console.warn(
            "Backend unavailable. Keeping HTML products.",
            error
        );

    }

}


/* ============================================
   ELEMENTS
============================================ */

const store = document.querySelector(".store");

const cameraScene = document.getElementById("cameraScene");

const cart = document.getElementById("cart");

const cartProducts = document.getElementById("cartProducts");

const message = document.getElementById("message");

const productPanel = document.getElementById("productPanel");

const brand = document.getElementById("brand");

const productName = document.getElementById("productName");

const productPrice = document.getElementById("productPrice");

const sizesContainer = document.getElementById("sizes");

const addButton = document.getElementById("addButton");

const buyNowButton = document.getElementById("buyNowButton");

const checkoutPanel = document.getElementById("checkoutPanel");

const checkoutForm = document.getElementById("checkoutForm");

const checkoutProducts = document.getElementById("checkoutProducts");

const checkoutTotal = document.getElementById("checkoutTotal");

const wilayaSelect = document.getElementById("wilaya");

const communeGroup = document.getElementById("communeGroup");

const deliveryPriceElement = document.getElementById("deliveryPrice");

const deliveryRadios = document.querySelectorAll(
    'input[name="deliveryType"]'
);


/* ============================================
   VARIABLES
============================================ */

let selectedProduct = null;

let selectedSize = null;

let cartItems = [];

let messageTimer;


/* ============================================
   CAMERA
============================================ */

const CAMERA_ZOOM = 1.55;

const CAMERA_CENTER_Y = 0.52;


/* ============================================
   DELIVERY PRICES - 58 WILAYAS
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


/* ============================================
   COMMUNES
============================================ */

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
        "Ouled Fayet",
        "Bir Touta",
        "Kouba",
        "Baraki",
        "Birkhadem",
        "Les Eucalyptus",
        "Reghaia",
        "Bordj El Kiffan"
    ],

    "Djelfa": ["Djelfa", "Ouled Djellal"],
    "Jijel": ["Jijel", "Taher"],
    "Setif": ["Setif", "El Eulma"],
    "Saida": ["Saida"],
    "Skikda": ["Skikda"],

    "Sidi Bel Abbes": [
        "Sidi Bel Abbes Benhamouda 22",
        "Sidi Bel Abbes La Macta3 22"
    ],

    "Annaba": ["Annaba", "El Bouni"],
    "Guelma": ["Guelma"],

    "Constantine": [
        "Constantine Belle Vue",
        "Constantine Nouvelle Ville",
        "Constantine Zouaghi 25"
    ],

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
   PRICE
============================================ */

function formatPrice(price) {

    return Number(price).toLocaleString("fr-FR") + " DA";

}

function getCartTotal() {

    return cartItems.reduce(
        (total, item) => {
            return total + Number(item.product.price);
        },
        0
    );

}


/* ============================================
   DELIVERY
============================================ */

function getDeliveryType() {

    const selected = document.querySelector(
        'input[name="deliveryType"]:checked'
    );

    return selected ? selected.value : null;

}

function getDeliveryPrice() {

    const wilaya = wilayaSelect.value;

    const type = getDeliveryType();

    if (!wilaya || !type || !deliveryPrices[wilaya]) {
        return 0;
    }

    return deliveryPrices[wilaya][type] || 0;

}


/* ============================================
   COMMUNE FIELD
============================================ */

function updateCommuneField() {

    if (!communeGroup) return;

    const wilaya = wilayaSelect.value;

    const type = getDeliveryType();

    if (type === "domicile") {

        communeGroup.style.display = "flex";

        communeGroup.innerHTML = `
            <label for="commune">Commune</label>
            <input
                type="text"
                id="commune"
                name="commune"
                placeholder="Enter your commune"
                autocomplete="address-level2"
                required
            >
        `;

        return;

    }

    if (type === "bureau") {

        communeGroup.style.display = "flex";

        const wilayaCommunes = communes[wilaya] || [];

        if (wilayaCommunes.length === 0) {

            communeGroup.innerHTML = `
                <label for="commune">Commune</label>
                <input
                    type="text"
                    id="commune"
                    name="commune"
                    placeholder="Enter your commune"
                    autocomplete="address-level2"
                    required
                >
            `;

            return;

        }

        communeGroup.innerHTML = `
            <label for="commune">Commune</label>
            <select id="commune" name="commune" required>
                <option value="">Select your commune</option>
            </select>
        `;

        const communeSelect = document.getElementById("commune");

        wilayaCommunes.forEach(commune => {

            const option = document.createElement("option");

            option.value = commune;

            option.textContent = commune;

            communeSelect.appendChild(option);

        });

        return;

    }

    communeGroup.style.display = "none";

    communeGroup.innerHTML = "";

}


/* ============================================
   UPDATE DELIVERY
============================================ */

function updateDelivery() {

    if (!wilayaSelect) return;

    const wilaya = wilayaSelect.value;

    const bureauRadio = document.querySelector(
        'input[name="deliveryType"][value="bureau"]'
    );

    if (bureauRadio) {

        const bureauLabel =
            bureauRadio.closest("label") ||
            bureauRadio.parentElement;

        const hasBureau =
            deliveryPrices[wilaya] &&
            deliveryPrices[wilaya].bureau !== undefined;

        if (bureauLabel) {

            bureauLabel.style.display = hasBureau ? "" : "none";

        }

        if (!hasBureau && bureauRadio.checked) {

            const domicileRadio = document.querySelector(
                'input[name="deliveryType"][value="domicile"]'
            );

            if (domicileRadio) {
                domicileRadio.checked = true;
            }

        }

    }

    updateCommuneField();

    const deliveryPrice = getDeliveryPrice();

    if (deliveryPriceElement) {

        deliveryPriceElement.textContent =
            formatPrice(deliveryPrice);

    }

    if (checkoutTotal) {

        checkoutTotal.textContent =
            formatPrice(getCartTotal() + deliveryPrice);

    }

}


/* ============================================
   DELIVERY EVENTS
============================================ */

if (wilayaSelect) {

    wilayaSelect.addEventListener("change", updateDelivery);

}

deliveryRadios.forEach(radio => {

    radio.addEventListener("change", updateDelivery);

});


/* ============================================
   PRODUCT INFORMATION
============================================ */

function showProductInfo(product) {

    selectedSize = null;

    brand.textContent = product.brand || "";

    productName.textContent = product.name || "";

    productPrice.textContent =
        formatPrice(product.price);

    sizesContainer.innerHTML = "";

    (product.sizes || []).forEach(size => {

        const button = document.createElement("button");

        button.className = "size";

        button.textContent = size;

        button.addEventListener("click", () => {

            selectedSize = size;

            document.querySelectorAll(".size").forEach(btn => {

                btn.classList.remove("selected");

            });

            button.classList.add("selected");

            addButton.disabled = false;

            addButton.textContent = "ADD TO CART";

            buyNowButton.disabled = false;

        });

        sizesContainer.appendChild(button);

    });

    addButton.disabled = true;

    addButton.textContent = "Pick a size";

    buyNowButton.disabled = true;

}


/* ============================================
   CAMERA
============================================ */

function moveCameraTo(product) {

    if (!store || !cameraScene || !product.element) return;

    const storeRect = store.getBoundingClientRect();

    const sceneRect = cameraScene.getBoundingClientRect();

    const shoeRect = product.element.getBoundingClientRect();

    const shoeCenterX =
        shoeRect.left + shoeRect.width / 2 - sceneRect.left;

    const shoeCenterY =
        shoeRect.top + shoeRect.height / 2 - sceneRect.top;

    const panelWidth = productPanel.offsetWidth;

    const targetX =
        storeRect.left +
        (store.clientWidth - panelWidth) / 2 -
        sceneRect.left;

    const targetY =
        storeRect.top +
        store.clientHeight * CAMERA_CENTER_Y -
        sceneRect.top;

    const moveX = targetX - shoeCenterX * CAMERA_ZOOM;

    const moveY = targetY - shoeCenterY * CAMERA_ZOOM;

    cameraScene.style.transform =
        `translate3d(${moveX}px, ${moveY}px, 0) scale(${CAMERA_ZOOM})`;

}

function resetCamera() {

    if (!cameraScene) return;

    cameraScene.style.transform =
        "translate3d(0, 0, 0) scale(1)";

}


/* ============================================
   OPEN PRODUCT
============================================ */

function openZoom(product) {

    selectedProduct = product;

    showProductInfo(product);

    product.element.classList.add("selected");

    store.classList.add("product-selected");

    store.classList.add("camera-active");

    store.scrollTop = 0;

    productPanel.classList.add("open");

    requestAnimationFrame(() => {

        moveCameraTo(product);

    });

}


/* ============================================
   CLOSE PRODUCT
============================================ */

function closeZoom() {

    if (!selectedProduct) return;

    const shoe = selectedProduct.element;

    resetCamera();

    shoe.classList.remove("selected");

    store.classList.remove("product-selected");

    store.classList.remove("camera-active");

    productPanel.classList.remove("open");

    selectedProduct = null;

    selectedSize = null;

}


/* ============================================
   SHOE CLICK
============================================ */

function setupProductClicks() {

    const shoeElements = document.querySelectorAll(".shoe-place");

    shoeElements.forEach(shoe => {

        if (shoe.dataset.clickReady === "true") return;

        shoe.dataset.clickReady = "true";

        shoe.addEventListener("click", function(event) {

            event.stopPropagation();

            let product = products.find(
                item => item.element === shoe
            );

            if (!product) {

                const image = shoe.querySelector(
                    ".shoe-image, .shoe-imagex"
                );

                const sizes = (shoe.dataset.sizes || "")
                    .split(",")
                    .map(size => size.trim())
                    .filter(Boolean);

                product = {

                    id: shoe.dataset.id || null,

                    name: shoe.dataset.name || "",

                    brand: shoe.dataset.brand || "",

                    color: shoe.dataset.color || "",

                    price: Number(shoe.dataset.price || 0),

                    sizes,

                    image: image
                        ? getImageUrl(
                            image.getAttribute("src") || image.src
                        )
                        : "",

                    element: shoe,

                    imageElement: image

                };

            }

            if (selectedProduct === product) {

                closeZoom();

                return;

            }

            if (selectedProduct) return;

            openZoom(product);

        });

    });

}


/* ============================================
   RESIZE
============================================ */

window.addEventListener("resize", () => {

    if (selectedProduct) {

        requestAnimationFrame(() => {

            if (selectedProduct) {

                moveCameraTo(selectedProduct);

            }

        });

    }

});


/* ============================================
   OUTSIDE CLICK
============================================ */

document.addEventListener("click", event => {

    if (!selectedProduct) return;

    if (
        productPanel.contains(event.target) ||
        cart.contains(event.target) ||
        event.target.closest("#cartButton")
    ) {

        return;

    }

    closeZoom();

});


/* ============================================
   ESC
============================================ */

document.addEventListener("keydown", event => {

    if (event.key !== "Escape") return;

    if (checkoutPanel.classList.contains("open")) {

        checkoutPanel.classList.remove("open");

    } else if (cart.classList.contains("open")) {

        cart.classList.remove("open");

    } else {

        closeZoom();

    }

});


/* ============================================
   ADD TO CART
============================================ */

addButton.addEventListener("click", () => {

    if (!selectedProduct || selectedSize === null) return;

    cartItems.push({

        product: selectedProduct,

        size: selectedSize

    });

    updateCart();

    showMessage("Added to cart successfully ✓");

});


/* ============================================
   BUY NOW
============================================ */

buyNowButton.addEventListener("click", () => {

    if (!selectedProduct || selectedSize === null) return;

    cartItems.push({

        product: selectedProduct,

        size: selectedSize

    });

    updateCart();

    closeZoom();

    openCheckout();

});


/* ============================================
   UPDATE CART
============================================ */

function updateCart() {

    document.getElementById("cartNumber").textContent =
        cartItems.length;

    cartProducts.innerHTML = "";

    if (cartItems.length === 0) {

        cartProducts.innerHTML =
            "<p>Your cart is empty.</p>";

        document.getElementById("totalPrice").textContent =
            "0 DA";

        return;

    }

    cartItems.forEach((item, index) => {

        const div = document.createElement("div");

        div.className = "cart-item";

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

        remove.className = "remove";

        remove.textContent = "×";

        remove.setAttribute("aria-label", "Remove product");

        remove.addEventListener("click", event => {

            event.stopPropagation();

            cartItems.splice(index, 1);

            updateCart();

        });

        div.append(img, info, remove);

        cartProducts.appendChild(div);

    });

    document.getElementById("totalPrice").textContent =
        formatPrice(getCartTotal());

}


/* ============================================
   CART BUTTON
============================================ */

document.getElementById("cartButton").addEventListener("click", event => {

    event.stopPropagation();

    cart.classList.add("open");

});


document.getElementById("closeCart").addEventListener("click", () => {

    cart.classList.remove("open");

});


/* ============================================
   OPEN CHECKOUT
============================================ */

function openCheckout() {

    if (cartItems.length === 0) {

        showMessage("Your cart is empty");

        return;

    }

    cart.classList.remove("open");

    updateCheckoutSummary();

    checkoutPanel.classList.add("open");

}


/* ============================================
   CHECKOUT SUMMARY
============================================ */

function updateCheckoutSummary() {

    checkoutProducts.innerHTML = "";

    cartItems.forEach(item => {

        const div = document.createElement("div");

        div.className = "checkout-product";

        const name = document.createElement("span");

        name.textContent =
            `${item.product.name} · Size ${item.size}`;

        const price = document.createElement("span");

        price.textContent =
            formatPrice(item.product.price);

        div.append(name, price);

        checkoutProducts.appendChild(div);

    });

    updateDelivery();

}


/* ============================================
   CHECKOUT BUTTON
============================================ */

document.getElementById("checkout").addEventListener("click", openCheckout);


/* ============================================
   CLOSE CHECKOUT
============================================ */

document.getElementById("closeCheckout").addEventListener("click", () => {

    checkoutPanel.classList.remove("open");

});


/* ============================================
   SUBMIT ORDER
============================================ */

checkoutForm.addEventListener("submit", async event => {

    event.preventDefault();

    if (cartItems.length === 0) {

        showMessage("Your cart is empty");

        return;

    }

    const deliveryType = getDeliveryType();

    if (!deliveryType) {

        showMessage("Please select a delivery type");

        return;

    }

    const wilaya = wilayaSelect.value;

    if (!wilaya || !deliveryPrices[wilaya]) {

        showMessage("Please select your wilaya");

        return;

    }

    const deliveryPrice = getDeliveryPrice();

    const communeElement = document.getElementById("commune");

    const commune = communeElement
        ? communeElement.value.trim()
        : "";

    if (!commune) {

        showMessage("Please enter or select your commune");

        return;

    }

    const firstName = document.getElementById("firstName").value.trim();

    const lastName = document.getElementById("lastName").value.trim();

    const phone = document.getElementById("phone").value.trim();

    if (!firstName || !lastName || !phone) {

        showMessage("Please complete all required fields");

        return;

    }

    const order = {

        firstName,

        lastName,

        phone,

        wilaya,

        commune,

        deliveryType,

        deliveryPrice,

        products: cartItems.map(item => ({

            name: item.product.name,

            brand: item.product.brand,

            size: item.size,

            price: Number(item.product.price),

            quantity: 1

        })),

        total: getCartTotal() + deliveryPrice

    };

    const submitButton = checkoutForm.querySelector('[type="submit"]');

    if (submitButton) {

        submitButton.disabled = true;

        submitButton.textContent = "Sending...";

    }

    try {

        const response = await fetch(
            getApiUrl("/order"),
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(order)
            }
        );

        let result = {};

        try {

            result = await response.json();

        } catch {

            throw new Error("Invalid server response");

        }

        if (!response.ok || !result.success) {

            throw new Error(
                result.message || "Order failed"
            );

        }

        showMessage("Order sent successfully ✓");

        console.log("ORDER SENT:", order);

        cartItems = [];

        updateCart();

        checkoutPanel.classList.remove("open");

        checkoutForm.reset();

        updateDelivery();

    } catch (error) {

        console.error("ORDER ERROR:", error);

        showMessage(
            "Error sending order. Please try again."
        );

    } finally {

        if (submitButton) {

            submitButton.disabled = false;

            submitButton.textContent = "Confirm Order";

        }

    }

});


/* ============================================
   MESSAGE
============================================ */

function showMessage(text) {

    message.textContent = text;

    message.classList.add("show");

    clearTimeout(messageTimer);

    messageTimer = setTimeout(() => {

        message.classList.remove("show");

    }, 2500);

}


/* ============================================
   START APPLICATION
============================================ */

function startApp() {

    // 1. Read HTML products immediately.
    loadProductsFromHTML();

    // 2. Initialize cart immediately.
    updateCart();

    // 3. Initialize delivery.
    updateDelivery();

    // 4. Ask backend in the background.
    //    Empty or failed response cannot erase HTML products.
    loadProductsFromServer();

}

startApp();
