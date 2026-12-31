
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

function updateDashboard() {

    document.getElementById("daily-sales").textContent =
        formatCurrency(0);

    document.getElementById("daily-profit").textContent =
        formatCurrency(0);

    document.getElementById("total-products").textContent = 0;

    document.getElementById("low-stock").textContent = 0;
}


// =========================
// 5. INITIALIZE APPLICATION
// =========================

function initializeApp() {

    updateDate();
    updateDashboard();
    showPage("dashboard");

    // Keep the date updated
    setInterval(updateDate, 60000);

    console.log("Sari-Sari POS successfully initialized.");
}

initializeApp();
