
// =========================
// 1. PAGE NAVIGATION
// =========================

const navButtons = document.querySelectorAll(".nav-btn");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("page-title");

function showPage(pageId) {

    // Hide all pages
    pages.forEach(page => {
        page.classList.remove("active");
    });

    // Remove active button styling
    navButtons.forEach(button => {
        button.classList.remove("active");
    });

    // Find the selected page and button
    const selectedPage = document.getElementById(pageId);

    const selectedButton = document.querySelector(
        `[data-page="${pageId}"]`
    );

    // Display the selected page
    if (selectedPage && selectedButton) {
        selectedPage.classList.add("active");
        selectedButton.classList.add("active");

        pageTitle.textContent = selectedButton.textContent;
    }

    window.scrollTo(0, 0);
}

// Listen for navigation button clicks
navButtons.forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});


// =========================
// 2. CURRENT DATE
// =========================

function updateDate() {

    const now = new Date();

    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Asia/Manila"
    };

    document.getElementById("current-date").textContent =
        now.toLocaleDateString("en-PH", options);
}


// =========================
// 3. CURRENCY FORMATTER
// =========================

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP"
    }).format(amount);
}


// =========================
// 4. DASHBOARD
// =========================


async function updateDashboard() {

    const products = await getAllRecords("products");

    const lowStockProducts = products.filter(product =>
        product.stock <= product.lowStock
    );

    document.getElementById("daily-sales").textContent =
        formatCurrency(0);

    document.getElementById("daily-profit").textContent =
        formatCurrency(0);

    document.getElementById("total-products").textContent =
        products.length;

    document.getElementById("low-stock").textContent =
        lowStockProducts.length;
}

// =========================
// 5. INITIALIZE APPLICATION
// =========================


async function initializeApp() {

    await initDB();

    updateDate();

    await updateDashboard();

    await loadProducts();

    showPage("dashboard");

    setInterval(updateDate, 60000);

    console.log(
        "Sari-Sari POS successfully initialized."
    );
}



// =========================
// 6. PRODUCT MANAGEMENT
// =========================

const productModal = document.getElementById("product-modal");
const productForm = document.getElementById("product-form");

let allProducts = [];


// Open Add Product form

document.getElementById("add-product-btn")
    .addEventListener("click", () => {

        productForm.reset();

        document.getElementById("product-id").value = "";

        document.getElementById("product-stock").disabled = false;

        document.getElementById("product-modal-title")
            .textContent = "Add Product";

        updateProfitPreview();

        productModal.showModal();
    });


// Close product form

document.getElementById("cancel-product-btn")
    .addEventListener("click", () => {
        productModal.close();
    });


// Calculate estimated profit

function updateProfitPreview() {

    const cost = Number(
        document.getElementById("product-cost").value
    );

    const price = Number(
        document.getElementById("product-price").value
    );

    document.getElementById("product-profit").textContent =
        formatCurrency(price - cost);
}

document.getElementById("product-cost")
    .addEventListener("input", updateProfitPreview);

document.getElementById("product-price")
    .addEventListener("input", updateProfitPreview);


// =========================
// 7. SAVE PRODUCT
// =========================

productForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const submitButton = productForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    try {

        const id = document.getElementById("product-id").value;

        const existingProduct = id
            ? await getRecord("products", Number(id))
            : null;

        const product = {

            name: document.getElementById("product-name")
                .value.trim(),

            barcode: document.getElementById("product-barcode")
                .value.trim(),

            category: document.getElementById("product-category")
                .value.trim(),

            unit: document.getElementById("product-unit").value,

            cost: Number(
                document.getElementById("product-cost").value
            ),

            price: Number(
                document.getElementById("product-price").value
            ),

            stock: Number(document.getElementById("product-stock").value),

            lowStock: Number(
                document.getElementById("product-low-stock").value
            ),

            updatedAt: new Date().toISOString()
        };

        if (!product.name || !product.category) {
            alert("Please enter a product name and category.");
            return;
        }

        if (product.barcode) {

            const products = await getAllRecords("products");

            const duplicate = products.some(item =>
                item.barcode === product.barcode &&
                item.id !== Number(id)
            );

            if (duplicate) {
                alert("This barcode is already registered.");
                return;
            }
        }

        if (product.price < product.cost) {

            const confirmed = confirm(
                "Selling price is below cost. Continue?"
            );

            if (!confirmed) return;
        }

        if (existingProduct) {

            await updateRecord("products", {
                ...existingProduct,
                ...product
            });

        } else {

            product.createdAt = new Date().toISOString();

            await addRecord("products", product);
        }

        productModal.close();

        await loadProducts();
        await updateDashboard();

    } catch (error) {

        console.error(error);

        alert("Unable to save or refresh the product list.");

    } finally {

        submitButton.disabled = false;
    }
});


// =========================
// 8. LOAD PRODUCTS
// =========================

async function loadProducts() {

    allProducts = await getAllRecords("products");

    allProducts.sort((a, b) =>
        a.name.localeCompare(b.name)
    );

    searchProducts();
}


// =========================
// 9. DISPLAY PRODUCTS
// =========================

function renderProducts(products) {

    const productList = document.getElementById("product-list");

    productList.replaceChildren();

    if (products.length === 0) {

        const row = productList.insertRow();
        const cell = row.insertCell();

        cell.colSpan = 6;
        cell.textContent = "No products found.";
        cell.style.textAlign = "center";

        return;
    }

    products.forEach(product => {

        const row = productList.insertRow();

        row.insertCell().textContent = product.name;
        row.insertCell().textContent = product.category;

        row.insertCell().textContent =
            formatCurrency(product.cost);

        row.insertCell().textContent =
            formatCurrency(product.price);

        const stockCell = row.insertCell();

        stockCell.textContent =
            `${product.stock} ${product.unit}`;

        stockCell.className =
            product.stock === 0
                ? "stock-empty"
                : product.stock <= product.lowStock
                    ? "stock-low"
                    : "stock-good";

        const actionCell = row.insertCell();

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", () => {
            editProduct(product.id);
        });

        actionCell.appendChild(editButton);
    });
}


// =========================
// 10. SEARCH PRODUCTS
// =========================

function searchProducts() {

    const query = document.getElementById("product-search")
        .value.toLowerCase().trim();

    const filtered = allProducts.filter(product =>

        product.name.toLowerCase().includes(query) ||

        product.category.toLowerCase().includes(query) ||

        (product.barcode || "").includes(query)
    );

    renderProducts(filtered);
}

document.getElementById("product-search")
    .addEventListener("input", searchProducts);


// =========================
// 11. EDIT PRODUCT
// =========================

async function editProduct(id) {

    try {

        const product = await getRecord("products", id);

        if (!product) return;

        document.getElementById("product-id").value =
            product.id;

        document.getElementById("product-name").value =
            product.name;

        document.getElementById("product-barcode").value =
            product.barcode;

        document.getElementById("product-category").value =
            product.category;

        document.getElementById("product-unit").value =
            product.unit;

        document.getElementById("product-cost").value =
            product.cost;

        document.getElementById("product-price").value =
            product.price;

        document.getElementById("product-stock").value =
            product.stock;

        document.getElementById("product-low-stock").value =
            product.lowStock;

        document.getElementById("product-stock").disabled =
            false;

        document.getElementById("product-modal-title")
            .textContent = "Edit Product";

        updateProfitPreview();

        productModal.showModal();

    } catch (error) {

        console.error(error);

        alert("Unable to open product.");
    }
}



// =========================
// AUTHENTICATION
// =========================

const loginScreen = document.getElementById("login-screen");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const loginButton = document.getElementById("login-btn");

let appInitialized = false;


// Show login screen


function showLogin() {

    stopRealtime();

    document.body.classList.remove("authenticated");

    loginScreen.classList.remove("hidden");

    if (productModal.open) {
        productModal.close();
    }

    allProducts = [];

    renderProducts([]);

    document.getElementById("login-password").value = "";
}



// Show application



async function showApp() {

    if (!appInitialized) {

        await initializeApp();

        appInitialized = true;

    } else {

        await loadProducts();

        await updateDashboard();

        showPage("dashboard");
    }

    document.body.classList.add("authenticated");

    loginScreen.classList.add("hidden");

    loginError.textContent = "";

    startRealtime();
}




// Sign in

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    loginError.textContent = "";

    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    try {

        const email = document.getElementById("login-email")
            .value.trim();

        const password = document.getElementById("login-password")
            .value;

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

        if (error) throw error;

        document.getElementById("login-password").value = "";

        await showApp();

    } catch (error) {

        console.error(error);

        loginError.textContent = error.message;

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Sign In";
    }
});


// Sign out

document.getElementById("logout-btn")
    .addEventListener("click", async () => {

        try {

            const { error } =
                await supabaseClient.auth.signOut({
                    scope: "local"
                });

            if (error) throw error;

            loginForm.reset();

            showLogin();

        } catch (error) {

            alert("Unable to sign out. Please try again.");
        }
    });


// Check existing login session

async function checkSession() {

    try {

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        if (data.session) {

            await showApp();

        } else {

            showLogin();
        }

    } catch (error) {

        console.error(error);

        showLogin();

        loginError.textContent =
            "Unable to connect. Please try again.";
    }
}


// START APPLICATION


// =========================
// REALTIME SYNCHRONIZATION
// =========================

let inventoryChannel = null;
let refreshTimer = null;

async function refreshInventory() {

    if (!document.body.classList.contains(
        "authenticated"
    )) return;

    try {

        await loadProducts();
        await updateDashboard();

        console.log("Inventory synchronized.");

    } catch (error) {

        console.error(
            "Synchronization failed:",
            error
        );
    }
}


function startRealtime() {

    if (inventoryChannel) return;

    inventoryChannel = supabaseClient
        .channel("inventory-changes")
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "products"
            },
            () => {

                clearTimeout(refreshTimer);

                refreshTimer = setTimeout(
                    refreshInventory,
                    300
                );
            }
        )
        .subscribe((status) => {

            console.log("Realtime status:", status);

            if (status === "SUBSCRIBED") {
                refreshInventory();
            }
        });
}


async function stopRealtime() {

    clearTimeout(refreshTimer);

    if (inventoryChannel) {

        const channel = inventoryChannel;

        inventoryChannel = null;

        await supabaseClient.removeChannel(channel);
    }
}


// Refresh when returning to the app

document.addEventListener(
    "visibilitychange",
    () => {

        if (!document.hidden) {
            refreshInventory();
        }
    }
);


// Refresh when internet reconnects

window.addEventListener(
    "online",
    refreshInventory
);


// START APPLICATION

checkSession();


// =========================
// REGISTER SERVICE WORKER
// =========================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            await navigator.serviceWorker.register(
                "./sw.js"
            );

            console.log(
                "Service worker registered."
            );

        } catch (error) {

            console.error(
                "Service worker registration failed:",
                error
            );
        }
    });
}





