"use strict";

/* ==========================================================
   NEO WALLET
   Premium Expense Tracker
   Module 1A - Core App
========================================================== */

/* ===========================
   LOCAL STORAGE KEYS
=========================== */

const STORAGE_KEY = "neo_wallet_transactions";
const THEME_KEY = "neo_wallet_theme";

/* ===========================
   APPLICATION STATE
=========================== */

const App = {

    transactions: [],

    editingId: null,

    chart: null,

    monthlyBudget: 50000,

    currency: "₹"

};

/* ===========================
   DOM CACHE
=========================== */

const DOM = {

    title: document.getElementById("title"),

    amount: document.getElementById("amount"),

    type: document.getElementById("type"),

    addBtn: document.getElementById("addBtn"),

    search: document.getElementById("search"),

    transactionList:
        document.getElementById("transactionList"),

    income:
        document.getElementById("incomeAmount"),

    expense:
        document.getElementById("expenseAmount"),

    savings:
        document.getElementById("savingAmount"),

    wallet:
        document.getElementById("walletAmount"),

    chart:
        document.getElementById("expenseChart"),

    themeToggle:
        document.getElementById("themeToggle"),

    budgetPercent:
        document.getElementById("budgetPercent"),

    progressFill:
        document.getElementById("progressFill"),

    budgetRemaining:
        document.getElementById("budgetRemaining"),

    totalTransactions:
        document.getElementById("totalTransactions"),

    incomePercent:
        document.getElementById("incomePercent"),

    expensePercent:
        document.getElementById("expensePercent"),

    savingRate:
        document.getElementById("savingRate"),

    activityList:
        document.getElementById("activityList"),

    floatingButton:
        document.getElementById("floatingAdd")

};

/* ===========================
   INITIALIZE
=========================== */

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);

function initializeApp() {

    loadTheme();

    loadTransactions();

    registerEvents();

    renderTransactions();

    updateDashboard();

    updateBudget();

    createExpenseChart();

    addActivity(
        "Application Started"
    );

}

/* ===========================
   REGISTER EVENTS
=========================== */

function registerEvents() {

    DOM.addBtn.addEventListener(
        "click",
        saveTransaction
    );

    DOM.search.addEventListener(
        "input",
        searchTransactions
    );

    DOM.themeToggle.addEventListener(
        "click",
        toggleTheme
    );

    DOM.floatingButton.addEventListener(
        "click",
        () => DOM.title.focus()
    );

    DOM.title.addEventListener(
        "keydown",
        handleEnter
    );

    DOM.amount.addEventListener(
        "keydown",
        handleEnter
    );

}

function handleEnter(event){

    if(event.key==="Enter"){

        saveTransaction();

    }

}

/* ===========================
   LOCAL STORAGE
=========================== */

function loadTransactions(){

    try{

        const data =
        localStorage.getItem(
            STORAGE_KEY
        );

        App.transactions =
            data
            ? JSON.parse(data)
            : [];

    }

    catch{

        App.transactions=[];

    }

}

function saveTransactions(){

    localStorage.setItem(

        STORAGE_KEY,

        JSON.stringify(
            App.transactions
        )

    );

}

/* ===========================
   UTILITIES
=========================== */

function formatMoney(value){

    return App.currency +

    Number(value).toLocaleString(
        "en-IN"
    );

}

function generateId(){

    return Date.now() +

    Math.floor(

        Math.random()*1000

    );

}

function capitalize(text){

    return text.charAt(0)

    .toUpperCase()

    +

    text.slice(1);

}
/* ==========================================================
   MODULE 1B
   Theme • Toast • Validation • Activity
========================================================== */

/* ===========================
   THEME
=========================== */

function loadTheme() {

    const theme = localStorage.getItem(THEME_KEY);

    if (theme === "light") {

        document.body.classList.add("light");

        DOM.themeToggle.innerHTML =
            '<i class="fa-solid fa-sun"></i> Light Mode';

    } else {

        document.body.classList.remove("light");

        DOM.themeToggle.innerHTML =
            '<i class="fa-solid fa-moon"></i> Dark Mode';

    }

}

function toggleTheme() {

    document.body.classList.toggle("light");

    const lightMode =
        document.body.classList.contains("light");

    localStorage.setItem(

        THEME_KEY,

        lightMode ? "light" : "dark"

    );

    DOM.themeToggle.innerHTML = lightMode

        ? '<i class="fa-solid fa-sun"></i> Light Mode'

        : '<i class="fa-solid fa-moon"></i> Dark Mode';

    if (App.chart) {

        App.chart.destroy();

        createExpenseChart();

    }

    showToast(

        lightMode

            ? "Light Mode Enabled"

            : "Dark Mode Enabled"

    );

}

/* ===========================
   TOAST
=========================== */

function showToast(message) {

    let toast =
        document.querySelector(".toast");

    if (!toast) {

        toast =
            document.createElement("div");

        toast.className = "toast";

        document.body.appendChild(toast);

    }

    toast.textContent = message;

    toast.style.opacity = "1";

    toast.style.transform =
        "translateY(0)";

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {

        toast.style.opacity = "0";

        toast.style.transform =
            "translateY(20px)";

    }, 2500);

}

/* ===========================
   FORM
=========================== */

function clearForm() {

    DOM.title.value = "";

    DOM.amount.value = "";

    DOM.type.value = "income";

    App.editingId = null;

    DOM.addBtn.textContent =
        "Save Transaction";

    DOM.title.focus();

}

function validateForm() {

    const title =
        DOM.title.value.trim();

    const amount =
        Number(DOM.amount.value);

    if (title.length < 2) {

        showToast(

            "Enter a valid title"

        );

        DOM.title.focus();

        return false;

    }

    if (isNaN(amount) || amount <= 0) {

        showToast(

            "Enter a valid amount"

        );

        DOM.amount.focus();

        return false;

    }

    return true;

}

/* ===========================
   ACTIVITY TIMELINE
=========================== */

function addActivity(text) {

    if (!DOM.activityList) return;

    const item =
        document.createElement("div");

    item.className =
        "activity-item";

    item.innerHTML = `

        <i class="fa-solid fa-clock-rotate-left"></i>

        <div>

            <h4>${text}</h4>

            <p>${new Date().toLocaleString()}</p>

        </div>

    `;

    DOM.activityList.prepend(item);

    while (

        DOM.activityList.children.length > 6

    ) {

        DOM.activityList.removeChild(

            DOM.activityList.lastElementChild

        );

    }

}

/* ===========================
   SMALL HELPERS
=========================== */

function getIncome() {

    return App.transactions

        .filter(t => t.type === "income")

        .reduce(

            (sum, t) => sum + Number(t.amount),

            0

        );

}

function getExpense() {

    return App.transactions

        .filter(t => t.type === "expense")

        .reduce(

            (sum, t) => sum + Number(t.amount),

            0

        );

}

function getWallet() {

    return getIncome() - getExpense();

}

function getSavings() {

    return Math.max(

        getWallet(),

        0

    );

}

/* ===========================
   MODULE 1B END
=========================== */
/* ==========================================================
   MODULE 2A
   TRANSACTION CRUD
========================================================== */

/* ===========================
   SAVE TRANSACTION
=========================== */

function saveTransaction() {

    if (!validateForm()) return;

    const transaction = {

        id: App.editingId || generateId(),

        title: DOM.title.value.trim(),

        amount: Number(DOM.amount.value),

        type: DOM.type.value,

        createdAt: new Date().toISOString()

    };

    if (App.editingId === null) {

        App.transactions.unshift(transaction);

        addActivity(
            `Added ${transaction.title}`
        );

        showToast("Transaction Added");

    } else {

        const index = App.transactions.findIndex(

            item => item.id === App.editingId

        );

        if (index !== -1) {

            App.transactions[index] = transaction;

            addActivity(
                `Updated ${transaction.title}`
            );

            showToast(
                "Transaction Updated"
            );

        }

    }

    App.editingId = null;

    saveTransactions();

    renderTransactions();

    updateDashboard();

    updateBudget();

    updateChart();

    clearForm();

}

/* ===========================
   RENDER TABLE
=========================== */

function renderTransactions(

    list = App.transactions

) {

    DOM.transactionList.innerHTML = "";

    if (list.length === 0) {

        DOM.transactionList.innerHTML = `

        <tr>

            <td colspan="4"

            style="text-align:center;padding:25px;">

                No Transactions Found

            </td>

        </tr>

        `;

        return;

    }

    list.forEach(transaction => {

        const row = document.createElement("tr");

        row.innerHTML = `

        <td>

            ${transaction.title}

        </td>

        <td>

            <span style="font-weight:700;color:${
                transaction.type === "income"
                    ? "#22c55e"
                    : "#ef4444"
            }">

                ${capitalize(transaction.type)}

            </span>

        </td>

        <td>

            ${formatMoney(transaction.amount)}

        </td>

        <td>

            <button

                class="edit"

                data-id="${transaction.id}">

                Edit

            </button>

            <button

                class="delete"

                data-id="${transaction.id}">

                Delete

            </button>

        </td>

        `;

        DOM.transactionList.appendChild(row);

    });

    attachTransactionEvents();

}

/* ===========================
   BUTTON EVENTS
=========================== */

function attachTransactionEvents() {

    document

        .querySelectorAll(".edit")

        .forEach(button => {

            button.onclick = function () {

                editTransaction(

                    Number(

                        this.dataset.id

                    )

                );

            };

        });

    document

        .querySelectorAll(".delete")

        .forEach(button => {

            button.onclick = function () {

                deleteTransaction(

                    Number(

                        this.dataset.id

                    )

                );

            };

        });

}
/* ==========================================================
   MODULE 2B
   EDIT • DELETE • SEARCH
========================================================== */

/* ===========================
   EDIT TRANSACTION
=========================== */

function editTransaction(id) {

    const transaction = App.transactions.find(

        item => item.id === id

    );

    if (!transaction) return;

    App.editingId = id;

    DOM.title.value = transaction.title;

    DOM.amount.value = transaction.amount;

    DOM.type.value = transaction.type;

    DOM.addBtn.textContent = "Update Transaction";

    DOM.title.focus();

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

    showToast("Editing Transaction");

}

/* ===========================
   DELETE TRANSACTION
=========================== */

function deleteTransaction(id) {

    const confirmDelete = confirm(

        "Delete this transaction?"

    );

    if (!confirmDelete) return;

    const transaction = App.transactions.find(

        item => item.id === id

    );

    App.transactions = App.transactions.filter(

        item => item.id !== id

    );

    saveTransactions();

    renderTransactions();

    updateDashboard();

    updateBudget();

    updateChart();

    if (transaction) {

        addActivity(

            `Deleted ${transaction.title}`

        );

    }

    showToast("Transaction Deleted");

}

/* ===========================
   SEARCH
=========================== */

function searchTransactions() {

    const keyword =

        DOM.search.value

        .trim()

        .toLowerCase();

    if (keyword === "") {

        renderTransactions();

        return;

    }

    const filtered = App.transactions.filter(item => {

        return (

            item.title

            .toLowerCase()

            .includes(keyword)

            ||

            item.type

            .toLowerCase()

            .includes(keyword)

        );

    });

    renderTransactions(filtered);

}

/* ===========================
   TABLE ANIMATION
=========================== */

function animateRows() {

    const rows =

        DOM.transactionList.querySelectorAll("tr");

    rows.forEach((row, index) => {

        row.style.opacity = "0";

        row.style.transform =

            "translateY(20px)";

        setTimeout(() => {

            row.style.transition =

                ".35s ease";

            row.style.opacity = "1";

            row.style.transform =

                "translateY(0)";

        }, index * 60);

    });

}

/* ===========================
   OVERRIDE RENDER
=========================== */

const originalRenderTransactions = renderTransactions;

renderTransactions = function (

    list = App.transactions

) {

    originalRenderTransactions(list);

    animateRows();

};

/* ===========================
   EMPTY TABLE MESSAGE
=========================== */

function checkEmptyTransactions() {

    if (

        App.transactions.length === 0

    ) {

        DOM.transactionList.innerHTML = `

        <tr>

            <td colspan="4"

            style="padding:30px;text-align:center;">

                No Transactions Available

            </td>

        </tr>

        `;

    }

}

/* ===========================
   MODULE 2B END
=========================== */
/* ==========================================================
   MODULE 3A
   DASHBOARD CALCULATIONS
========================================================== */

/* ===========================
   DASHBOARD
=========================== */

function updateDashboard() {

    const income = getIncome();

    const expense = getExpense();

    const wallet = getWallet();

    const savings = getSavings();

    animateNumber(

        DOM.income,

        income

    );

    animateNumber(

        DOM.expense,

        expense

    );

    animateNumber(

        DOM.wallet,

        wallet

    );

    animateNumber(

        DOM.savings,

        savings

    );

    if (DOM.totalTransactions) {

        DOM.totalTransactions.textContent =

            App.transactions.length;

    }

    updateOverview(

        income,

        expense,

        savings

    );

}

/* ===========================
   OVERVIEW
=========================== */

function updateOverview(

    income,

    expense,

    savings

) {

    const total = income + expense;

    let incomePercent = 0;

    let expensePercent = 0;

    let savingRate = 0;

    if (total > 0) {

        incomePercent =

            Math.round(

                (income / total) * 100

            );

        expensePercent =

            Math.round(

                (expense / total) * 100

            );

    }

    if (income > 0) {

        savingRate =

            Math.round(

                (savings / income) * 100

            );

    }

    DOM.incomePercent.textContent =

        incomePercent + "%";

    DOM.expensePercent.textContent =

        expensePercent + "%";

    DOM.savingRate.textContent =

        savingRate + "%";

}

/* ===========================
   ANIMATION
=========================== */

function animateNumber(

    element,

    value

) {

    if (!element) return;

    const end = Number(value);

    const duration = 600;

    const start = 0;

    const startTime = performance.now();

    function frame(now) {

        const progress = Math.min(

            (now - startTime) /

            duration,

            1

        );

        const current = Math.floor(

            start +

            (end - start) *

            progress

        );

        element.textContent =

            formatMoney(current);

        if (progress < 1) {

            requestAnimationFrame(frame);

        } else {

            element.textContent =

                formatMoney(end);

        }

    }

    requestAnimationFrame(frame);

}

/* ===========================
   REFRESH
=========================== */

function refreshDashboard() {

    updateDashboard();

    updateBudget();

    updateChart();

}
/* ==========================================================
   MODULE 3B
   BUDGET SYSTEM
========================================================== */

/* ===========================
   UPDATE BUDGET
=========================== */

function updateBudget() {

    const income = getIncome();

    const expense = getExpense();

    const budget = App.monthlyBudget;

    const remaining = Math.max(

        budget - expense,

        0

    );

    const percentage = Math.min(

        Math.round(

            (expense / budget) * 100

        ),

        100

    );

    if (DOM.budgetRemaining) {

        DOM.budgetRemaining.textContent =

            formatMoney(remaining);

    }

    if (DOM.budgetPercent) {

        DOM.budgetPercent.textContent =

            percentage + "%";

    }

    if (DOM.progressFill) {

        DOM.progressFill.style.width =

            percentage + "%";

    }

    updateBudgetColor(

        percentage

    );

    updateBudgetMessage(

        percentage,

        remaining,

        income,

        expense

    );

}

/* ===========================
   BUDGET BAR COLORS
=========================== */

function updateBudgetColor(percent) {

    if (!DOM.progressFill) return;

    if (percent < 50) {

        DOM.progressFill.style.background =

        "linear-gradient(90deg,#22c55e,#16a34a)";

    }

    else if (percent < 80) {

        DOM.progressFill.style.background =

        "linear-gradient(90deg,#f59e0b,#f97316)";

    }

    else {

        DOM.progressFill.style.background =

        "linear-gradient(90deg,#ef4444,#dc2626)";

    }

}

/* ===========================
   BUDGET STATUS
=========================== */

function updateBudgetMessage(

    percent,

    remaining,

    income,

    expense

) {

    if (percent >= 100) {

        showToast(

            "⚠ Budget Limit Reached"

        );

    }

    else if (percent >= 80) {

        showToast(

            "Budget Almost Full"

        );

    }

}

/* ===========================
   AUTO SYNC
=========================== */

function syncDashboard() {

    renderTransactions();

    updateDashboard();

    updateBudget();

    updateChart();

    saveTransactions();

}

/* ===========================
   AUTO SAVE
=========================== */

setInterval(function () {

    saveTransactions();

},30000);

/* ===========================
   WINDOW REFRESH
=========================== */

window.addEventListener(

    "focus",

    function(){

        updateDashboard();

        updateBudget();

        updateChart();

    }

);

/* ===========================
   MODULE 3B END
=========================== */
/* ==========================================================
   MODULE 4A
   CHART.JS ANALYTICS
========================================================== */

/* ===========================
   CREATE CHART
=========================== */

function createExpenseChart() {

    if (!DOM.chart) return;

    const income = getIncome();
    const expense = getExpense();

    const textColor = getComputedStyle(document.body)
        .getPropertyValue("--text")
        .trim() || "#ffffff";

    App.chart = new Chart(DOM.chart, {

        type: "doughnut",

        data: {

            labels: [

                "Income",

                "Expense"

            ],

            datasets: [

                {

                    data: [

                        income,

                        expense

                    ],

                    backgroundColor: [

                        "#22c55e",

                        "#ef4444"

                    ],

                    hoverBackgroundColor: [

                        "#16a34a",

                        "#dc2626"

                    ],

                    borderWidth: 0,

                    hoverOffset: 18

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            animation: {

                duration: 1200,

                easing: "easeOutQuart"

            },

            plugins: {

                legend: {

                    position: "bottom",

                    labels: {

                        color: textColor,

                        padding: 20,

                        font: {

                            family: "Inter",

                            size: 14,

                            weight: "600"

                        }

                    }

                },

                tooltip: {

                    callbacks: {

                        label(context) {

                            return (
                                context.label +
                                ": " +
                                formatMoney(context.raw)
                            );

                        }

                    }

                }

            }

        }

    });

}

/* ===========================
   UPDATE CHART
=========================== */

function updateChart() {

    if (!App.chart) return;

    App.chart.data.datasets[0].data = [

        getIncome(),

        getExpense()

    ];

    App.chart.update();

}
/* ==========================================================
   MODULE 4B
   CHART UTILITIES
========================================================== */

/* ===========================
   REBUILD CHART
=========================== */

function rebuildChart() {

    if (App.chart) {

        App.chart.destroy();

        App.chart = null;

    }

    createExpenseChart();

}

/* ===========================
   CHART EMPTY STATE
=========================== */

function refreshChartState() {

    if (!App.chart) return;

    const income = getIncome();

    const expense = getExpense();

    if (income === 0 && expense === 0) {

        App.chart.data.datasets[0].data = [1, 1];

        App.chart.data.datasets[0].backgroundColor = [

            "#94a3b8",

            "#cbd5e1"

        ];

    } else {

        App.chart.data.datasets[0].data = [

            income,

            expense

        ];

        App.chart.data.datasets[0].backgroundColor = [

            "#22c55e",

            "#ef4444"

        ];

    }

    App.chart.update();

}

/* ===========================
   CHART ANIMATION
=========================== */

function animateChartRefresh() {

    if (!App.chart) return;

    App.chart.update("active");

}

/* ===========================
   ANALYTICS SUMMARY
=========================== */

function getAnalyticsSummary() {

    return {

        income: getIncome(),

        expense: getExpense(),

        wallet: getWallet(),

        savings: getSavings(),

        totalTransactions:

            App.transactions.length

    };

}

/* ===========================
   SYNC ANALYTICS
=========================== */

function syncAnalytics() {

    refreshChartState();

    animateChartRefresh();

}

/* ===========================
   AUTO REFRESH
=========================== */

setInterval(function () {

    syncAnalytics();

}, 60000);

/* ===========================
   CHART RESIZE
=========================== */

window.addEventListener(

    "resize",

    function () {

        if (App.chart) {

            App.chart.resize();

        }

    }

);

/* ===========================
   MODULE 4B END
=========================== */
/* ==========================================================
   MODULE 5A
   IMPORT / EXPORT
========================================================== */

/* ===========================
   EXPORT JSON
=========================== */

function exportTransactions() {

    if (App.transactions.length === 0) {

        showToast("No transactions available");

        return;

    }

    const json = JSON.stringify(

        App.transactions,

        null,

        2

    );

    const blob = new Blob(

        [json],

        {

            type: "application/json"

        }

    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "NeoWalletTransactions.json";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    addActivity("Transactions Exported");

    showToast("Export Complete");

}

/* ===========================
   IMPORT
=========================== */

function importTransactions(file) {

    const reader = new FileReader();

    reader.onload = function(event){

        try{

            const imported = JSON.parse(

                event.target.result

            );

            if(!Array.isArray(imported)){

                throw new Error();

            }

            App.transactions = imported;

            saveTransactions();

            syncDashboard();

            syncAnalytics();

            addActivity(

                "Transactions Imported"

            );

            showToast(

                "Import Successful"

            );

        }

        catch{

            showToast(

                "Invalid JSON File"

            );

        }

    };

    reader.readAsText(file);

}

/* ===========================
   HIDDEN FILE INPUT
=========================== */

const fileImporter =

document.createElement("input");

fileImporter.type = "file";

fileImporter.accept = ".json";

fileImporter.style.display = "none";

document.body.appendChild(fileImporter);

fileImporter.addEventListener(

    "change",

    function(){

        if(this.files.length){

            importTransactions(

                this.files[0]

            );

        }

    }

);
/* ==========================================================
   MODULE 5B
   FINAL INITIALIZATION
========================================================== */

/* ===========================
   KEYBOARD SHORTCUTS
=========================== */

document.addEventListener("keydown", function (event) {

    if (event.ctrlKey && event.key.toLowerCase() === "e") {

        event.preventDefault();

        exportTransactions();

    }

    if (event.ctrlKey && event.key.toLowerCase() === "i") {

        event.preventDefault();

        fileImporter.click();

    }

    if (event.key === "Escape") {

        clearForm();

    }

});

/* ===========================
   FLOATING BUTTON
=========================== */

if (DOM.floatingButton) {

    DOM.floatingButton.addEventListener(

        "click",

        function () {

            DOM.title.focus();

            window.scrollTo({

                top: 0,

                behavior: "smooth"

            });

        }

    );

}

/* ===========================
   AUTO SAVE
=========================== */

setInterval(function () {

    saveTransactions();

}, 15000);

/* ===========================
   BEFORE EXIT
=========================== */

window.addEventListener(

    "beforeunload",

    function () {

        saveTransactions();

    }

);

/* ===========================
   PAGE VISIBILITY
=========================== */

document.addEventListener(

    "visibilitychange",

    function () {

        if (!document.hidden) {

            refreshDashboard();

            syncAnalytics();

        }

    }

);

/* ===========================
   WELCOME MESSAGE
=========================== */

window.addEventListener(

    "load",

    function () {

        setTimeout(function () {

            showToast(

                "Welcome to Neo Wallet 👋"

            );

        }, 700);

    }

);

/* ===========================
   FINAL APP REFRESH
=========================== */

function refreshApplication() {

    renderTransactions();

    updateDashboard();

    updateBudget();

    refreshChartState();

}

/* ===========================
   INITIAL STARTUP
=========================== */

refreshApplication();

/* ===========================
   VERSION INFO
=========================== */

console.log(

    "%cNeo Wallet v1.0",

    "color:#2563eb;font-size:18px;font-weight:bold;"

);

console.log(

    "Premium Expense Tracker Loaded Successfully."

);

/* ==========================================================
   END OF SCRIPT.JS
========================================================== */