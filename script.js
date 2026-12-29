let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
// Display Current Date
const currentDateDisplay = document.getElementById("current-date");
const transactionCountDisplay = document.getElementById("transaction-count");

const today = new Date();

currentDateDisplay.textContent = today.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});
let editingTransactionId = null;
let deletedTransaction = null;
// Monthly Budget
let monthlyBudget = Number(localStorage.getItem("monthlyBudget")) || 0;

// Savings Goal
let savingsGoal = Number(localStorage.getItem("savingsGoal")) || 0;

const savingsGoalInput = document.getElementById("savings-goal-input");
const saveGoalButton = document.getElementById("save-goal-btn");
const savingsGoalStatus = document.getElementById("savings-goal-status");
const savingsGoalProgress = document.getElementById("savings-goal-progress");
const savingsGoalPercentage = document.getElementById("savings-goal-percentage");
const savingsGoalMilestone = document.getElementById("savings-goal-milestone");
const savingsGoalRemaining = document.getElementById("savings-goal-remaining");

// Monthly Savings Target
let monthlySavingsTarget =
    Number(localStorage.getItem("monthlySavingsTarget")) || 0;

const monthlySavingsTargetInput =
    document.getElementById("monthly-savings-target");

const saveMonthlySavingsTargetButton =
    document.getElementById("save-monthly-savings-target");

const monthlySavingsTargetStatus =
    document.getElementById("monthly-savings-target-status");

const monthlySavingsTargetProgress =
    document.getElementById("monthly-savings-target-progress");

const monthlySavingsTargetPercentage =
    document.getElementById("monthly-savings-target-percentage");

const monthlySavingsTargetRemaining =
    document.getElementById("monthly-savings-target-remaining");

    // Save Monthly Savings Target
saveMonthlySavingsTargetButton.addEventListener("click", function () {
    const target = Number(monthlySavingsTargetInput.value);

    if (target <= 0) {
        alert("Please enter a valid monthly savings target.");
        return;
    }

    monthlySavingsTarget = target;

    localStorage.setItem(
        "monthlySavingsTarget",
        monthlySavingsTarget
    );

    updateMonthlySavingsTarget();

    monthlySavingsTargetInput.value = "";
});


const budgetInput = document.getElementById("budget-input");
const saveBudgetButton = document.getElementById("save-budget-btn");
saveBudgetButton.addEventListener("click", function () {
    const budget = Number(budgetInput.value);

    if (budget <= 0) {
        alert("Please enter a valid monthly budget.");
        return;
    }

    monthlyBudget = budget;
    localStorage.setItem("monthlyBudget", monthlyBudget);

    updateDashboard();
});
const budgetStatus = document.getElementById("budget-status");

const chartCanvas = document.getElementById("expenseChart");


const expenseChart = new Chart(chartCanvas, {
    type: "doughnut",
    data: {
        labels: ["Income", "Expenses"],
        datasets: [{
            data: [0, 0],
            backgroundColor: ["#22c55e", "#ef4444"],
            borderWidth: 0
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: "#ffffff" }
            }
        }
    }
});

const monthlyComparisonChart = new Chart(
    document.getElementById("monthlyComparisonChart"),
    {
        type: "bar",
        data: {
            labels: ["Income", "Expenses"],
            datasets: [{
                label: "Amount (₹)",
                data: [0, 0],
                backgroundColor: ["#22c55e", "#ef4444"]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    }
);

const categoryChart = new Chart(
    document.getElementById("categoryChart"),
    {
        type: "pie",
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    "#6366f1", "#a855f7", "#ec4899",
                    "#14b8a6", "#f59e0b", "#3b82f6"
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: "#ffffff" }
                }
            }
        }
    }
);


const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
dateInput.value = new Date().toISOString().split("T")[0];
const recurringInput = document.getElementById("recurring");
// Set today's date automatically
dateInput.value = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");
const addButton = document.getElementById("add-btn");

const balanceDisplay = document.getElementById("balance");
const incomeDisplay = document.getElementById("income");
const expensesDisplay = document.getElementById("expenses");
const monthlyIncomeDisplay =
    document.getElementById("monthly-income");

const monthlyExpensesDisplay =
    document.getElementById("monthly-expenses");

const savingsRateDisplay =
    document.getElementById("savings-rate");
const transactionList = document.getElementById("transaction-list");
const filterInput = document.getElementById("filter");
const searchInput = document.getElementById("search");
const sortInput = document.getElementById("sort-input");
const clearButton = document.getElementById("clear-btn");
const undoButton = document.getElementById("undo-btn");
const exportButton = document.getElementById("export-btn");

// Clear All Transactions
clearButton.addEventListener("click", function () {
    const confirmClear = confirm(
        "Are you sure you want to clear all transactions?"
    );

    if (!confirmClear) return;

    transactions = [];
    deletedTransaction = null;
    editingTransactionId = null;

    localStorage.setItem("transactions", JSON.stringify(transactions));

    addButton.textContent = "Add Transaction";

    updateDashboard();
    displayCategoryBudgets();
    updateSpendingTrends();

    alert("All transactions cleared successfully!");
});

// Advanced Transaction Search & Filters
searchInput.addEventListener("input", updateDashboard);
filterInput.addEventListener("change", updateDashboard);
sortInput.addEventListener("change", updateDashboard);


// Download Transactions as CSV
exportButton.addEventListener("click", function () {

    if (transactions.length === 0) {
        alert("No transactions available to download.");
        return;
    }

    const headers = [
        "Date",
        "Description",
        "Type",
        "Category",
        "Amount",
        "Recurring"
    ];

    function escapeCSV(value) {
        const text = String(value ?? "");
        return '"' + text.replace(/"/g, '""') + '"';
    }

    const rows = transactions.map(function (transaction) {
        return [
            transaction.date,
            transaction.description,
            transaction.type,
            transaction.category || "Other",
            transaction.amount,
            transaction.recurring || "none"
        ].map(escapeCSV).join(",");
    });

    const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows
    ].join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "expense-tracker-transactions.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Transactions downloaded successfully!");
});


// Add Transaction / Update Transaction
addButton.addEventListener("click", function () {

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;

    if (description === "" || amount <= 0 || !Number.isFinite(amount)) {
        alert("Please enter a valid description and amount!");
        return;
    }

    if (editingTransactionId !== null) {

        const index = transactions.findIndex(function (item) {
            return item.id === editingTransactionId;
        });

        if (index !== -1) {
            transactions[index] = {
    ...transactions[index],
    description: description,
    amount: amount,
    type: type,
    category: categoryInput.value,
    date: dateInput.value,
    recurring: recurringInput.value
};
        }

        editingTransactionId = null;
        addButton.textContent = "Add Transaction";

    } else {

        const transaction = {
    id: Date.now(),
    description: description,
    amount: amount,
    type: type,
    category: categoryInput.value,
    date: dateInput.value,
    recurring: recurringInput.value
};
        transactions.push(transaction);
    }

    localStorage.setItem("transactions", JSON.stringify(transactions));

    descriptionInput.value = "";
amountInput.value = "";
typeInput.value = "expense";
categoryInput.value = "";
dateInput.value = new Date().toISOString().split("T")[0];

updateDashboard();
displayCategoryBudgets();
updateSpendingTrends();

});


// Update Dashboard

function undoDelete() {

    if (deletedTransaction === null) {
        alert("There is no transaction to restore!");
        return;
    }

    transactions.push(deletedTransaction);

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    deletedTransaction = null;

    updateDashboard();
    displayCategoryBudgets();
    updateSpendingTrends();

    alert("Transaction restored successfully!");
}

// Delete Transaction



// Edit Transaction
function editTransaction(id) {

    const transaction = transactions.find(function (item) {
        return item.id == id;
    });

    if (!transaction) return;

    editingTransactionId = id;

    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;
    recurringInput.value = transaction.recurring || "none";

    addButton.textContent = "Update Transaction";

    descriptionInput.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// Delete Transaction

function deleteTransaction(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    deletedTransaction = transactions.find(function (transaction) {
        return transaction.id === id;
    });

    transactions = transactions.filter(function (transaction) {
        return transaction.id !== id;
    });

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    updateDashboard();
    displayCategoryBudgets();
    updateSpendingTrends();

    alert("Transaction deleted! You can undo this using the Undo button.");
}



// Make functions accessible to HTML buttons
window.editTransaction = editTransaction;
window.deleteTransaction = deleteTransaction;

window.undoDelete = undoDelete;

undoButton.addEventListener("click", undoDelete);


// Update Dashboard
function updateDashboard() {


    transactionCountDisplay.textContent =
        "Total Transactions: " + transactions.length;

    transactionList.innerHTML = "";

    let totalIncome = 0;
    let totalExpenses = 0;

    // Calculate totals from ALL transactions
transactions.forEach(function (transaction) {

    if (transaction.type === "income") {
        totalIncome += Number(transaction.amount);
    } else {
        totalExpenses += Number(transaction.amount);
    }

});

    const selectedFilter = filterInput.value;
    const searchText = searchInput.value.toLowerCase();
    const sortValue = sortInput.value;

    const filteredTransactions = transactions.filter(function (transaction) {

        const matchesFilter =
            selectedFilter === "all" || transaction.type === selectedFilter;

        const matchesSearch =
            transaction.description.toLowerCase().includes(searchText) ||
            (transaction.category || "").toLowerCase().includes(searchText);

        return matchesFilter && matchesSearch;
    });

    filteredTransactions.sort(function (a, b) {

        if (sortValue === "newest") {
            return new Date(b.date) - new Date(a.date);
        }

        if (sortValue === "oldest") {
            return new Date(a.date) - new Date(b.date);
        }

        if (sortValue === "highest") {
            return Number(b.amount) - Number(a.amount);
        }

        if (sortValue === "lowest") {
            return Number(a.amount) - Number(b.amount);
        }

        return 0;
    });

    filteredTransactions.forEach(function (transaction) {


        const li = document.createElement("li");

        li.innerHTML = `
    <span>
        ${transaction.description}
        (${transaction.category || "Other"})
        <br>
        <small>${transaction.date || "No date"}</small>
    </span>

    <span>${transaction.type === "income" ? "+" : "-"}₹${transaction.amount}</span>

    <button onclick="editTransaction(${transaction.id})"
    style="width:auto;padding:5px 10px;background:#3b82f6;">
        Edit
    </button>

    <button onclick="deleteTransaction(${transaction.id})"
    style="width:auto;padding:5px 10px;background:#ef4444;">
        Delete
    </button>
`;
transactionList.appendChild(li);

}); // End of filteredTransactions.forEach

    const balance = totalIncome - totalExpenses;

    // Monthly Analytics
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    transactions.forEach(function (transaction) {

        const transactionDate = new Date(
            transaction.date + "T00:00:00"
        );

        if (
            transactionDate.getMonth() === currentMonth &&
            transactionDate.getFullYear() === currentYear
        ) {

            if (transaction.type === "income") {
                monthlyIncome += Number(transaction.amount);
            } else {
                monthlyExpenses += Number(transaction.amount);
            }
        }
    });

    const savingsRate = monthlyIncome > 0
        ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100
        : 0;

    monthlyIncomeDisplay.textContent = "₹" + monthlyIncome;
    monthlyExpensesDisplay.textContent = "₹" + monthlyExpenses;
    savingsRateDisplay.textContent = savingsRate.toFixed(1) + "%";

    // Monthly Budget Status
    if (monthlyBudget > 0) {

        const remainingBudget = monthlyBudget - monthlyExpenses;

        if (remainingBudget >= 0) {
            budgetStatus.textContent =
                "Budget: ₹" + monthlyBudget +
                " | Spent: ₹" + monthlyExpenses +
                " | Remaining: ₹" + remainingBudget;
        } else {
            budgetStatus.textContent =
                "⚠️ Budget exceeded by ₹" + Math.abs(remainingBudget);
        }

        const budgetProgressBar =
            document.getElementById("budget-progress-bar");

        const budgetPercentage =
            document.getElementById("budget-percentage");

        const percentage = (monthlyExpenses / monthlyBudget) * 100;

        budgetProgressBar.style.width =
            Math.min(percentage, 100) + "%";

        budgetPercentage.textContent =
            percentage.toFixed(1) + "% used";

        if (percentage >= 100) {
            budgetProgressBar.style.background = "#ef4444";
        } else {
            budgetProgressBar.style.background =
                "linear-gradient(90deg, #3b82f6, #8b5cf6)";
        }

    } else {
        budgetStatus.textContent = "No budget set";
    }

    budgetInput.value = monthlyBudget || "";

    // Update Summary Cards
    incomeDisplay.textContent = "₹" + totalIncome;
    expensesDisplay.textContent = "₹" + totalExpenses;
    balanceDisplay.textContent = "₹" + balance;

    // Update Expense Chart
    expenseChart.data.datasets[0].data = [
        totalIncome,
        totalExpenses
    ];

    expenseChart.update();

        // Category-wise Expense Chart
    const categoryTotals = {};

    transactions.forEach(function (transaction) {

        if (transaction.type === "expense") {

            const category = transaction.category || "Other";

            categoryTotals[category] =
                (categoryTotals[category] || 0) +
                Number(transaction.amount);
        }
    });

    categoryChart.data.labels = Object.keys(categoryTotals);

    categoryChart.data.datasets[0].data =
        Object.values(categoryTotals);

    categoryChart.update();

    // Update Savings Goal
    updateSavingsGoal();

    // Update Financial Insights
updateFinancialInsights();

// Update Monthly Financial Report
updateMonthlyReport();

// Update Financial Health Score
updateFinancialHealthScore();
}



// Monthly Financial Report
function updateMonthlyReport() {
    const reportMonth = document.getElementById("report-month").value;

    const monthlyTransactions = transactions.filter(function (t) {
        return t.date && t.date.startsWith(reportMonth);
    });

    const income = monthlyTransactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const expenses = monthlyTransactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const savings = income - expenses;

    monthlyComparisonChart.data.datasets[0].data = [
        income,
        expenses
    ];

    monthlyComparisonChart.update();

    document.getElementById("report-income").textContent =
        "₹" + income.toFixed(2);

    document.getElementById("report-expenses").textContent =
        "₹" + expenses.toFixed(2);

    document.getElementById("report-savings").textContent =
        "₹" + savings.toFixed(2);

    const savingsRate = income > 0
        ? (savings / income) * 100
        : 0;

    document.getElementById("report-savings-rate").textContent =
        savingsRate.toFixed(1) + "%";

    // Highest Spending Category
    const categoryTotals = {};

    monthlyTransactions.forEach(function (t) {
        if (t.type === "expense") {
            const category = t.category || "Other";

            categoryTotals[category] =
                (categoryTotals[category] || 0) + Number(t.amount);
        }
    });

    const highestCategory = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])[0];

    document.getElementById("report-category").textContent =
        highestCategory
            ? highestCategory[0] + " - ₹" + highestCategory[1].toFixed(2)
            : "No expenses recorded";

    const breakdownContainer =
        document.getElementById("report-category-breakdown");

    breakdownContainer.innerHTML = "";

    if (Object.keys(categoryTotals).length === 0) {
        breakdownContainer.textContent = "No expenses recorded";
    } else {
        Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1])
            .forEach(function ([category, amount]) {
                const item = document.createElement("p");
                item.textContent =
                    category + " - ₹" + amount.toFixed(2);
                breakdownContainer.appendChild(item);
            });
    }

    // Update Monthly Savings Target
    updateMonthlySavingsTarget();
}


// Update Monthly Savings Target
function updateMonthlySavingsTarget() {
    const reportMonth = document.getElementById("report-month").value;

    const currentMonth = reportMonth ||
        new Date().toISOString().slice(0, 7);

    const monthlyTransactions = transactions.filter(function (t) {
        return t.date && t.date.startsWith(currentMonth);
    });

    const income = monthlyTransactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const expenses = monthlyTransactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const monthlySavings = income - expenses;

    if (monthlySavingsTarget <= 0) {
        monthlySavingsTargetStatus.textContent =
            "No monthly target set";

        monthlySavingsTargetProgress.style.width = "0%";
        monthlySavingsTargetPercentage.textContent =
            "0% completed";

        monthlySavingsTargetRemaining.textContent =
            "Remaining: ₹0";

        return;
    }

    const percentage = Math.min(
        100,
        Math.max(0, (monthlySavings / monthlySavingsTarget) * 100)
    );

    const remaining = Math.max(
        0,
        monthlySavingsTarget - monthlySavings
    );

    monthlySavingsTargetStatus.textContent =
        `Monthly Savings: ₹${monthlySavings.toFixed(2)} / ₹${monthlySavingsTarget.toFixed(2)}`;

    monthlySavingsTargetProgress.style.width =
        percentage + "%";

    monthlySavingsTargetPercentage.textContent =
        percentage.toFixed(1) + "% completed";

    monthlySavingsTargetRemaining.textContent =
        remaining === 0
            ? "Congratulations! Monthly target achieved 🎉"
            : `Remaining: ₹${remaining.toFixed(2)}`;
}


// PASTE MONTH SELECTOR CODE HERE

// Your remaining code continues below...

// Financial Health Score
function updateFinancialHealthScore() {

    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    transactions.forEach(function (transaction) {

        const date = new Date(transaction.date + "T00:00:00");

        if (
            date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear
        ) {
            if (transaction.type === "income") {
                monthlyIncome += Number(transaction.amount);
            } else {
                monthlyExpenses += Number(transaction.amount);
            }
        }
    });

    const savingsRate = monthlyIncome > 0
        ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100
        : 0;

    const savingsScore = Math.max(
        0,
        Math.min(50, (savingsRate / 20) * 50)
    );

    let budgetScore = 25;

    if (monthlyBudget > 0) {
        budgetScore = monthlyExpenses <= monthlyBudget
            ? 50
            : Math.max(
                0,
                50 - ((monthlyExpenses - monthlyBudget) / monthlyBudget) * 50
            );
    }

    const score = Math.round(savingsScore + budgetScore);

    // Update Circular Progress
const healthProgress = document.querySelector(".health-progress");

if (healthProgress) {
    const progressAngle = (score / 100) * 360;

    healthProgress.style.background = `
        conic-gradient(
            #a78bfa 0deg,
            #7c3aed ${progressAngle}deg,
            #292442 ${progressAngle}deg,
            #292442 360deg
        )
    `;
}

    document.getElementById("health-score").textContent =
        score + "/100";

    let status = "Needs Improvement";

    if (score >= 80) {
        status = "Excellent Financial Health!";
    } else if (score >= 60) {
        status = "Good Financial Health";
    } else if (score >= 40) {
        status = "Average Financial Health";
    }

    document.getElementById("health-status").textContent = status;
}

// Monthly Report Month Selector
const reportMonthInput = document.getElementById("report-month");

if (reportMonthInput) {
    const today = new Date();

    reportMonthInput.value =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0");

    reportMonthInput.addEventListener("change", updateMonthlyReport);
}

// Download Monthly Report
document.getElementById("download-report").addEventListener("click", function () {
    window.print();
});


// Update Monthly Financial Report
updateMonthlyReport();

// Load dashboard when page opens
function processRecurringTransactions() {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function getNextDate(date, frequency) {
        const next = new Date(date);

        if (frequency === "weekly") {
            next.setDate(next.getDate() + 7);
        } else if (frequency === "monthly") {
            const day = next.getDate();
            next.setDate(1);
            next.setMonth(next.getMonth() + 1);

            const lastDay = new Date(
                next.getFullYear(),
                next.getMonth() + 1,
                0
            ).getDate();

            next.setDate(Math.min(day, lastDay));
        }

        return next;
    }

    let changed = false;

    [...transactions].forEach(function (transaction) {

        if (
            !transaction.recurring ||
            transaction.recurring === "none" ||
            !transaction.date
        ) {
            return;
        }

        let nextDate = transaction.nextDate
            ? new Date(transaction.nextDate + "T00:00:00")
            : getNextDate(
                new Date(transaction.date + "T00:00:00"),
                transaction.recurring
            );

        while (nextDate <= today) {

            const occurrenceDate = formatDate(nextDate);

            const nextOccurrenceDate = getNextDate(
                nextDate,
                transaction.recurring
            );

            transactions.push({
                ...transaction,
                id: Date.now() + transactions.length,
                date: occurrenceDate,
                recurring: "none",
                nextDate: undefined
            });

            nextDate = nextOccurrenceDate;
            changed = true;
        }

        transaction.nextDate = formatDate(nextDate);
        changed = true;
    });

    if (changed) {
        localStorage.setItem(
            "transactions",
            JSON.stringify(transactions)
        );
    }
}


// Process recurring transactions first




// Update Savings Goal
function updateSavingsGoal() {
    const totalIncome = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const currentSavings = Math.max(0, totalIncome - totalExpenses);

    if (savingsGoal <= 0) {
        savingsGoalStatus.textContent = "No savings goal set";
        savingsGoalProgress.style.width = "0%";
        savingsGoalPercentage.textContent = "0% completed";
        savingsGoalRemaining.textContent = "Remaining: ₹0";
        return;
    }

    const percentage = Math.min(
        100,
        (currentSavings / savingsGoal) * 100
    );

    // Savings Milestones
if (percentage >= 100) {
    savingsGoalMilestone.textContent = "🎉 100% — Savings Goal Achieved!";
} else if (percentage >= 75) {
    savingsGoalMilestone.textContent = "🏆 75% — Almost there! Keep going!";
} else if (percentage >= 50) {
    savingsGoalMilestone.textContent = "🌟 50% — Halfway there! Great progress!";
} else if (percentage >= 25) {
    savingsGoalMilestone.textContent = "🎯 25% — First milestone reached!";
} else {
    savingsGoalMilestone.textContent = "💪 Your savings journey starts here!";
}

    const remaining = Math.max(0, savingsGoal - currentSavings);

    savingsGoalStatus.textContent =
        `Current Savings: ₹${currentSavings.toFixed(2)} / ₹${savingsGoal.toFixed(2)}`;

    savingsGoalProgress.style.width = percentage + "%";
    savingsGoalPercentage.textContent =
        percentage.toFixed(1) + "% completed";

    savingsGoalRemaining.textContent =
        remaining === 0
            ? "Congratulations! Goal achieved 🎉"
            : `Remaining: ₹${remaining.toFixed(2)}`;
}


// Save Savings Goal
saveGoalButton.addEventListener("click", function () {
    const goal = Number(savingsGoalInput.value);

    if (goal <= 0) {
        alert("Please enter a valid savings goal.");
        return;
    }

    savingsGoal = goal;
    localStorage.setItem("savingsGoal", savingsGoal);

    updateSavingsGoal();
    savingsGoalInput.value = "";
});


    // Financial Insights & Smart Tips
function updateFinancialInsights() {

    const insightsContainer =
        document.getElementById("financial-insights");


    const totalIncome = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const currentSavings = totalIncome - totalExpenses;

    let insights = [];

    if (transactions.length === 0) {
        insightsContainer.innerHTML =
            "<p>Add transactions to receive financial insights.</p>";
        return;
    }

    // Savings Insight
    if (totalIncome > 0) {
        const savingsRate =
            (currentSavings / totalIncome) * 100;

        insights.push(`
            <div class="insight-card">
                <h3>💰 Savings Performance</h3>
                <p>You are saving ${savingsRate.toFixed(1)}% of your total income.</p>
            </div>
        `);
    }

    // Highest Spending Category
    const categoryTotals = {};

    transactions.forEach(function (t) {
        if (t.type === "expense") {
            const category = t.category || "Other";

            categoryTotals[category] =
                (categoryTotals[category] || 0) +
                Number(t.amount);
        }
    });

    const highestCategory = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])[0];

    if (highestCategory) {
        insights.push(`
            <div class="insight-card">
                <h3>📊 Highest Spending Category</h3>
                <p>Your highest spending category is ${highestCategory[0]} (₹${highestCategory[1].toFixed(2)}).</p>
            </div>
        `);
    }

    // Budget Warning
if (monthlyBudget > 0) {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlyExpenses = transactions
        .filter(t => {
            const date = new Date(t.date + "T00:00:00");

            return t.type === "expense" &&
                date.getMonth() === currentMonth &&
                date.getFullYear() === currentYear;
        })
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const budgetUsage = (monthlyExpenses / monthlyBudget) * 100;
    const remaining = monthlyBudget - monthlyExpenses;

    if (budgetUsage >= 100) {
        insights.push(`
            <div class="insight-card">
                <h3>🚨 Budget Exceeded</h3>
                <p>You have exceeded your monthly budget by ₹${Math.abs(remaining).toFixed(2)}.</p>
            </div>
        `);
    } else if (budgetUsage >= 90) {
        insights.push(`
            <div class="insight-card">
                <h3>🚨 Critical Budget Alert</h3>
                <p>You have used ${budgetUsage.toFixed(1)}% of your monthly budget. Only ₹${remaining.toFixed(2)} remains!</p>
            </div>
        `);
    } else if (budgetUsage >= 75) {
        insights.push(`
            <div class="insight-card">
                <h3>⚠️ Budget Alert</h3>
                <p>You have used ${budgetUsage.toFixed(1)}% of your monthly budget. Only ₹${remaining.toFixed(2)} remains.</p>
            </div>
        `);
    } else if (budgetUsage >= 50) {
        insights.push(`
            <div class="insight-card">
                <h3>📊 Budget Update</h3>
                <p>You have used ${budgetUsage.toFixed(1)}% of your monthly budget. ₹${remaining.toFixed(2)} remains.</p>
            </div>
        `);
    } else {
        insights.push(`
            <div class="insight-card">
                <h3>✅ Budget Status</h3>
                <p>You have used ${budgetUsage.toFixed(1)}% of your monthly budget. ₹${remaining.toFixed(2)} remains.</p>
            </div>
        `);
    }
}


    // Smart Spending Recommendation
    if (highestCategory && totalExpenses > 0) {
        const highestCategoryPercentage =
            (highestCategory[1] / totalExpenses) * 100;

        if (highestCategoryPercentage >= 40) {
            insights.push(`
                <div class="insight-card">
                    <h3>🎯 Smart Spending Recommendation</h3>
                    <p>${highestCategory[0]} accounts for ${highestCategoryPercentage.toFixed(1)}% of your total expenses.</p>
                    <p>Consider setting a category budget and reviewing non-essential purchases in this category.</p>
                </div>
            `);
        } else {
            insights.push(`
                <div class="insight-card">
                    <h3>🎯 Smart Spending Recommendation</h3>
                    <p>Your expenses are reasonably distributed across categories. Keep monitoring your spending habits.</p>
                </div>
            `);
        }
    }


    // Smart Saving Tip
    if (currentSavings > 0) {
        insights.push(`
            <div class="insight-card">
                <h3>💡 Smart Saving Tip</h3>
                <p>Great work! Keep tracking your expenses and try to save consistently.</p>
            </div>
        `);
    } else {
        insights.push(`
            <div class="insight-card">
                <h3>💡 Smart Saving Tip</h3>
                <p>Review your expenses and look for areas where you can reduce spending.</p>
            </div>
        `);
    }

    insightsContainer.innerHTML = insights.join("");
}

// Load dashboard
updateDashboard();

// Upcoming Bills & Payment Reminders

let bills = JSON.parse(localStorage.getItem("expenseTrackerBills")) || [];

// Add New Bill
document.getElementById("add-bill").addEventListener("click", function () {


    const name = document.getElementById("bill-name").value.trim();
    const amount = Number(document.getElementById("bill-amount").value);
    const date = document.getElementById("bill-date").value;
    const category = document.getElementById("bill-category").value;
    const frequency = document.getElementById("bill-frequency").value;

    if (!name || amount <= 0 || !date) {
        alert("Please enter a valid bill name, amount and due date.");
        return;
    }

    bills.push({
    id: Date.now(),
    name: name,
    amount: amount,
    date: date,
    category: category,
    frequency: frequency,
    paid: false
});

    saveBills();
    displayBills();
    sendBillNotifications();

    document.getElementById("bill-name").value = "";
    document.getElementById("bill-amount").value = "";
    document.getElementById("bill-date").value = "";
});

// Save Bills
function saveBills() {
    localStorage.setItem("expenseTrackerBills", JSON.stringify(bills));
}

// Display Bills
function displayBills() {

    const billsList = document.getElementById("bills-list");

    billsList.innerHTML = "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let upcomingCount = 0;
    let overdueCount = 0;
    let pendingAmount = 0;

    if (bills.length === 0) {
        billsList.textContent = "No bills added yet.";
    }

    bills.forEach(function (bill) {

        const dueDate = new Date(bill.date + "T00:00:00");

        let status = "Upcoming";
        let statusClass = "bill-upcoming";

        if (bill.paid) {
    status = "Paid";
    statusClass = "bill-paid";

} else if (dueDate < today) {
    status = "Overdue";
    statusClass = "bill-overdue";
    overdueCount++;

} else if (dueDate.getTime() === today.getTime()) {
    status = "Due Today";
    statusClass = "bill-upcoming";
    upcomingCount++;

} else {
    status = "Upcoming";
    statusClass = "bill-upcoming";
    upcomingCount++;
}

        if (!bill.paid) {
            pendingAmount += Number(bill.amount);
        }

        const billItem = document.createElement("div");
        billItem.className = "bill-item";

        const details = document.createElement("div");

        const heading = document.createElement("h4");
        heading.textContent = bill.name;

        const amountText = document.createElement("p");
        amountText.textContent = "Amount: ₹" + Number(bill.amount).toLocaleString("en-IN");

        const dateText = document.createElement("p");
        dateText.textContent = "Due Date: " + bill.date;

        const categoryText = document.createElement("p");
        categoryText.textContent = "Category: " + bill.category;

        const statusText = document.createElement("span");
        statusText.className = "bill-status " + statusClass;
        statusText.textContent = status;

        details.append(
            heading,
            amountText,
            dateText,
            categoryText,
            statusText
        );

        const actions = document.createElement("div");
        actions.className = "bill-actions";

        if (!bill.paid) {
            const payButton = document.createElement("button");
            payButton.className = "pay-bill-btn";
            payButton.textContent = "Mark as Paid";
            payButton.addEventListener("click", function () {
                markBillPaid(bill.id);
            });

            actions.appendChild(payButton);
        }

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-bill-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteBill(bill.id);
        });

        actions.appendChild(deleteButton);

        billItem.append(details, actions);
        billsList.appendChild(billItem);
    });

    document.getElementById("upcoming-bills-count").textContent =
        upcomingCount;

    document.getElementById("pending-bills-amount").textContent =
        "₹" + pendingAmount.toLocaleString("en-IN");

            // Update Bill Reminder Alerts
    displayBillReminderAlerts();

    document.getElementById("overdue-bills-count").textContent =
        overdueCount;
}

// Display Automatic Bill Reminder Alerts
function displayBillReminderAlerts() {

    const alertContainer = document.getElementById("bill-reminder-alerts");

    alertContainer.innerHTML = "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    bills.forEach(function (bill) {

        if (bill.paid) return;

        const dueDate = new Date(bill.date + "T00:00:00");

        const daysLeft = Math.round(
            (dueDate - today) / (1000 * 60 * 60 * 24)
        );

        let alertType = "";
        let alertTitle = "";

        if (daysLeft < 0) {
            alertType = "overdue";
            alertTitle = "Overdue Bill!";
        } else if (daysLeft === 0) {
            alertType = "today";
            alertTitle = "Bill Due Today!";
        } else if (daysLeft <= 3) {
            alertType = "soon";
            alertTitle = "Bill Due Soon!";
        }

        if (alertType) {

            const alertBox = document.createElement("div");
            alertBox.className = "bill-alert " + alertType;

            const heading = document.createElement("h4");
            heading.textContent = alertTitle;

            const message = document.createElement("p");

            if (daysLeft < 0) {
                message.textContent =
                    bill.name + " is overdue. Amount: ₹" + bill.amount;
            } else if (daysLeft === 0) {
                message.textContent =
                    bill.name + " is due today. Amount: ₹" + bill.amount;
            } else {
                message.textContent =
                    bill.name + " is due in " + daysLeft +
                    " days. Amount: ₹" + bill.amount;
            }

            alertBox.append(heading, message);
            alertContainer.appendChild(alertBox);
        }
    });
}

// Enable Browser Bill Notifications

document.getElementById("enable-bill-notifications")
    .addEventListener("click", async function () {

        const statusText = document.getElementById("notification-status");

        if (!("Notification" in window)) {
            statusText.textContent =
                "Your browser does not support notifications.";
            return;
        }

        const permission = await Notification.requestPermission();

        if (permission === "granted") {
            statusText.textContent =
                "Notifications enabled successfully!";

            sendBillNotifications();

        } else if (permission === "denied") {
            statusText.textContent =
                "Notifications blocked. Allow them in browser settings.";

        } else {
            statusText.textContent =
                "Notification permission was not granted.";
        }
    });


// Send Bill Notifications

function sendBillNotifications() {

    if (!("Notification" in window)) return;

    if (Notification.permission !== "granted") return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    bills.forEach(function (bill) {

        if (bill.paid) return;

        const dueDate = new Date(bill.date + "T00:00:00");

        const daysLeft = Math.round(
            (dueDate - today) / (1000 * 60 * 60 * 24)
        );

        let alertType = "";
        let title = "";

        if (daysLeft < 0) {
            alertType = "overdue";
            title = "Overdue Bill!";
        } else if (daysLeft === 0) {
            alertType = "today";
            title = "Bill Due Today!";
        } else if (daysLeft <= 3) {
            alertType = "soon";
            title = "Bill Due Soon!";
        }

        if (!alertType) return;

        const notificationKey =
            "billNotification_" + bill.id + "_" + alertType;

        if (localStorage.getItem(notificationKey)) return;

        new Notification(title, {
            body: bill.name + " - ₹" + bill.amount,
            icon: ""
        });

        localStorage.setItem(notificationKey, "sent");
    });
}

// Mark Bill as Paid

    function markBillPaid(id) {

    const bill = bills.find(function (item) {
        return item.id == id;
    });

    if (bill) {

        bill.paid = true;

        // Generate next recurring bill
        if (bill.frequency && bill.frequency !== "none") {

            const nextDate = new Date(bill.date + "T00:00:00");

            if (bill.frequency === "weekly") {
                nextDate.setDate(nextDate.getDate() + 7);

            } else if (bill.frequency === "monthly") {
                const day = nextDate.getDate();
                nextDate.setDate(1);
                nextDate.setMonth(nextDate.getMonth() + 1);

                const lastDay = new Date(
                    nextDate.getFullYear(),
                    nextDate.getMonth() + 1,
                    0
                ).getDate();

                nextDate.setDate(Math.min(day, lastDay));

            } else if (bill.frequency === "yearly") {
                const month = nextDate.getMonth();
                const day = nextDate.getDate();

                nextDate.setDate(1);
                nextDate.setFullYear(nextDate.getFullYear() + 1);
                nextDate.setMonth(month);

                const lastDay = new Date(
                    nextDate.getFullYear(),
                    month + 1,
                    0
                ).getDate();

                nextDate.setDate(Math.min(day, lastDay));
            }

            const nextBill = {
                id: Date.now() + Math.random(),
                name: bill.name,
                amount: bill.amount,
                date: nextDate.getFullYear() + "-" +
                    String(nextDate.getMonth() + 1).padStart(2, "0") + "-" +
                    String(nextDate.getDate()).padStart(2, "0"),
                category: bill.category,
                frequency: bill.frequency,
                paid: false
            };

            bills.push(nextBill);
        }

        saveBills();
        displayBills();
    }
}

// Delete Bill
function deleteBill(id) {

    if (confirm("Are you sure you want to delete this bill?")) {

        bills = bills.filter(function (bill) {
            return bill.id !== id;
        });

        saveBills();
        displayBills();
    }
}

// Load Saved Bills
displayBills();

// Process recurring transactions
processRecurringTransactions();

// Then update dashboard
updateDashboard();

// Data Backup & Restore

// Download Backup
document.getElementById("export-backup").addEventListener("click", function () {

    const backupData = {
    transactions: transactions,
    bills: bills,
    budget: localStorage.getItem("monthlyBudget"),
    savingsGoal: localStorage.getItem("savingsGoal"),
    categoryBudgets: JSON.parse(localStorage.getItem("categoryBudgets")) || [],
    date: new Date().toISOString()
};

    const data = JSON.stringify(backupData, null, 4);

    const blob = new Blob([data], { type: "application/json" });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "expense-tracker-backup.json";

    link.click();

    URL.revokeObjectURL(url);

    document.getElementById("backup-status").textContent =
        "Backup downloaded successfully!";
});


// Restore Backup
document.getElementById("restore-backup").addEventListener("click", function () {

    const fileInput = document.getElementById("import-backup");
    const status = document.getElementById("backup-status");

    const file = fileInput.files[0];

    if (!file) {
        status.textContent = "Please select a backup file first.";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {

        try {
            const backupData = JSON.parse(event.target.result);

            if (
                !Array.isArray(backupData.transactions) ||
                !Array.isArray(backupData.bills)
            ) {
                throw new Error("Invalid backup file");
            }

            if (!confirm("Restoring backup will replace your current data. Continue?")) {
                return;
            }

            transactions = backupData.transactions;
            bills = backupData.bills;

            localStorage.setItem(
                "transactions",
                JSON.stringify(transactions)
            );

            localStorage.setItem(
                "expenseTrackerBills",
                JSON.stringify(bills)
            );

            // Restore Monthly Budget
if (backupData.budget !== null && backupData.budget !== undefined) {
    localStorage.setItem("monthlyBudget", backupData.budget);
} else {
    localStorage.removeItem("monthlyBudget");
}

// Restore Savings Goal
savingsGoal = Number(backupData.savingsGoal) || 0;
localStorage.setItem("savingsGoal", savingsGoal);

// Restore Category Budgets
categoryBudgets = Array.isArray(backupData.categoryBudgets)
    ? backupData.categoryBudgets
    : [];

localStorage.setItem(
    "categoryBudgets",
    JSON.stringify(categoryBudgets)
);

            updateDashboard();
displayBills();
updateSavingsGoal();
displayCategoryBudgets();

status.textContent = "Backup restored successfully!";

        } catch (error) {
            status.textContent = "Invalid backup file. Please select a valid backup.";
        }
    };

    reader.readAsText(file);
});

// Category-wise Budget Tracker

let categoryBudgets =
    JSON.parse(localStorage.getItem("categoryBudgets")) || [];

    // Update both category dropdowns
function updateCategoryDropdowns() {

    const allCategories = [
        ...defaultCategories,
        ...customCategories
    ];

    const transactionDropdown =
        document.getElementById("category");

    const budgetDropdown =
        document.getElementById("category-budget-name");

    [transactionDropdown, budgetDropdown].forEach(function (dropdown) {

        const selectedValue = dropdown.value;

        dropdown.innerHTML = "";

        allCategories.forEach(function (category) {
            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            dropdown.appendChild(option);
        });

        if (allCategories.includes(selectedValue)) {
            dropdown.value = selectedValue;
        }
    });
}

// Custom Category Storage
const defaultCategories = [
    "Food",
    "Travel",
    "Shopping",
    "Bills",
    "Education",
    "Transport",
    "Entertainment",
    "Other"
];

let customCategories =
    JSON.parse(localStorage.getItem("customCategories")) || [];

// Display Custom Categories
function displayCustomCategories() {

    const container =
        document.getElementById("custom-category-list");

    container.innerHTML = "";

    customCategories.forEach(function (category) {

        const item = document.createElement("div");
        item.className = "custom-category-item";

        const name = document.createElement("span");
        name.textContent = category;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {

            const isUsedInTransactions = transactions.some(function (t) {
                return t.category === category;
            });

            const isUsedInBudgets = categoryBudgets.some(function (b) {
                return b.category === category;
            });

            if (isUsedInTransactions || isUsedInBudgets) {
                alert("This category is being used. Remove its transactions and budget before deleting it.");
                return;
            }

            customCategories = customCategories.filter(function (item) {
                return item !== category;
            });

            localStorage.setItem(
                "customCategories",
                JSON.stringify(customCategories)
            );

            updateCategoryDropdowns();
            displayCustomCategories();
        });

        item.append(name, deleteButton);
        container.appendChild(item);
    });
}

// Add Custom Category
document.getElementById("add-category-btn")
    .addEventListener("click", function () {

        const input = document.getElementById("new-category");
        const category = input.value.trim();

        if (category === "") {
            alert("Please enter a category name.");
            return;
        }

        const allCategories = [
            ...defaultCategories,
            ...customCategories
        ];

        if (allCategories.some(function (item) {
            return item.toLowerCase() === category.toLowerCase();
        })) {
            alert("This category already exists.");
            return;
        }

        customCategories.push(category);

        localStorage.setItem(
            "customCategories",
            JSON.stringify(customCategories)
        );

        updateCategoryDropdowns();
        displayCustomCategories();

        input.value = "";
    });

// Load categories when the page opens
updateCategoryDropdowns();
displayCustomCategories();

// Add or Update Category Budget
document.getElementById("add-category-budget")
    .addEventListener("click", function () {

        const category =
            document.getElementById("category-budget-name").value;

        const limit =
            Number(document.getElementById("category-budget-limit").value);

        if (limit <= 0) {
            alert("Please enter a valid budget amount.");
            return;
        }

        const existingBudget = categoryBudgets.find(function (item) {
            return item.category === category;
        });

        if (existingBudget) {
            existingBudget.limit = limit;
        } else {
            categoryBudgets.push({
                category: category,
                limit: limit
            });
        }

        saveCategoryBudgets();
        displayCategoryBudgets();

        document.getElementById("category-budget-limit").value = "";
    });


// Save Category Budgets
function saveCategoryBudgets() {
    localStorage.setItem(
        "categoryBudgets",
        JSON.stringify(categoryBudgets)
    );
}



// Display Category Budgets
function displayCategoryBudgets() {

    const container =
        document.getElementById("category-budget-list");

    container.innerHTML = "";

    if (categoryBudgets.length === 0) {
        container.textContent = "No category budgets set yet.";
        return;
    }

    categoryBudgets.forEach(function (budget) {

        const spent = transactions
            .filter(function (transaction) {
                return transaction.type === "expense" &&
                    transaction.category === budget.category;
            })
            .reduce(function (total, transaction) {
                return total + Number(transaction.amount);
            }, 0);

        const percentage = budget.limit > 0
            ? (spent / budget.limit) * 100
            : 0;

        const progress = Math.min(percentage, 100);
        const remaining = budget.limit - spent;

        const item = document.createElement("div");
        item.className = "category-budget-item";

        const header = document.createElement("div");
        header.className = "category-budget-header";

        const title = document.createElement("h3");
        title.textContent = budget.category;

        const amount = document.createElement("p");
        amount.textContent =
            "₹" + spent.toLocaleString("en-IN") +
            " / ₹" + budget.limit.toLocaleString("en-IN");

        const progressContainer = document.createElement("div");
        progressContainer.className = "category-budget-progress";

        const progressBar = document.createElement("div");
        progressBar.className = "category-budget-progress-bar";
        progressBar.style.width = progress + "%";

        if (percentage >= 100) {
            progressBar.style.background = "#ef4444";
        } else if (percentage >= 90) {
            progressBar.style.background = "#f97316";
        } else if (percentage >= 75) {
            progressBar.style.background = "#eab308";
        }

        progressContainer.appendChild(progressBar);

        const status = document.createElement("p");

        if (percentage >= 100) {
            status.className = "category-budget-warning";
            status.textContent =
                "🚨 Budget exceeded by ₹" +
                Math.abs(remaining).toLocaleString("en-IN") + "!";
        } else if (percentage >= 90) {
            status.className = "category-budget-warning";
            status.textContent =
                "🚨 Critical Alert — " +
                percentage.toFixed(1) +
                "% used. ₹" +
                remaining.toLocaleString("en-IN") +
                " remaining.";
        } else if (percentage >= 75) {
            status.className = "category-budget-warning";
            status.textContent =
                "⚠️ Budget Warning — " +
                percentage.toFixed(1) +
                "% used. ₹" +
                remaining.toLocaleString("en-IN") +
                " remaining.";
        } else if (percentage >= 50) {
            status.className = "category-budget-safe";
            status.textContent =
                "📊 Budget Update — " +
                percentage.toFixed(1) +
                "% used. ₹" +
                remaining.toLocaleString("en-IN") +
                " remaining.";
        } else {
            status.className = "category-budget-safe";
            status.textContent =
                percentage.toFixed(1) +
                "% used — Within budget";
        }

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-category-budget";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            categoryBudgets = categoryBudgets.filter(function (item) {
                return item.category !== budget.category;
            });

            saveCategoryBudgets();
            displayCategoryBudgets();
        });

        header.append(title, amount);
        item.append(header, progressContainer, status, deleteButton);

        container.appendChild(item);
    });
}



// Load Saved Category Budgets
displayCategoryBudgets();

// Spending Trends & Comparison

let spendingTrendChart;

function updateSpendingTrends() {

    const today = new Date();

    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const previousDate = new Date(currentYear, currentMonth - 1, 1);

    const previousYear = previousDate.getFullYear();
    const previousMonth = previousDate.getMonth();

    const currentExpenses = transactions
        .filter(function (transaction) {
            const date = new Date(transaction.date + "T00:00:00");

            return transaction.type === "expense" &&
                date.getFullYear() === currentYear &&
                date.getMonth() === currentMonth;
        })
        .reduce(function (total, transaction) {
            return total + Number(transaction.amount);
        }, 0);

    const previousExpenses = transactions
        .filter(function (transaction) {
            const date = new Date(transaction.date + "T00:00:00");

            return transaction.type === "expense" &&
                date.getFullYear() === previousYear &&
                date.getMonth() === previousMonth;
        })
        .reduce(function (total, transaction) {
            return total + Number(transaction.amount);
        }, 0);

    document.getElementById("current-month-expense").textContent =
        "₹" + currentExpenses.toLocaleString("en-IN");

    document.getElementById("previous-month-expense").textContent =
        "₹" + previousExpenses.toLocaleString("en-IN");

    const changeElement =
        document.getElementById("monthly-expense-change");

    if (previousExpenses === 0) {
        changeElement.textContent = "No previous data";
    } else {
        const change =
            ((currentExpenses - previousExpenses) / previousExpenses) * 100;

        changeElement.textContent =
            (change > 0 ? "+" : "") + change.toFixed(1) + "%";

        changeElement.style.color =
            change > 0 ? "#f87171" :
            change < 0 ? "#4ade80" : "#a78bfa";
    }

    const labels = [];
    const monthlyTotals = [];

    for (let i = 5; i >= 0; i--) {

        const date = new Date(currentYear, currentMonth - i, 1);

        const year = date.getFullYear();
        const month = date.getMonth();

        const total = transactions
            .filter(function (transaction) {
                const transactionDate =
                    new Date(transaction.date + "T00:00:00");

                return transaction.type === "expense" &&
                    transactionDate.getFullYear() === year &&
                    transactionDate.getMonth() === month;
            })
            .reduce(function (sum, transaction) {
                return sum + Number(transaction.amount);
            }, 0);

        labels.push(date.toLocaleString("en-IN", { month: "short" }));
        monthlyTotals.push(total);
    }

    if (spendingTrendChart) {
        spendingTrendChart.data.labels = labels;
        spendingTrendChart.data.datasets[0].data = monthlyTotals;
        spendingTrendChart.update();
    } else {
        const ctx = document
            .getElementById("spendingTrendChart")
            .getContext("2d");

        spendingTrendChart = new Chart(ctx, {
            type: "line",
            data: {
                labels: labels,
                datasets: [{
                    label: "Monthly Expenses",
                    data: monthlyTotals,
                    borderColor: "#a78bfa",
                    backgroundColor: "rgba(167, 139, 250, 0.15)",
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: "#ffffff"
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: "#aaa6c3"
                        }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: "#aaa6c3"
                        }
                    }
                }
            }
        });
    }
}

// Load Spending Trends
updateSpendingTrends();