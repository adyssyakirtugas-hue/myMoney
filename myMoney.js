
// ==========================================
// MYMONEY - FINANCIAL MANAGEMENT
// FINAL VERSION + STATISTIK KEUANGAN
// HOME + DASHBOARD + TRANSAKSI + KALENDER
// STATISTIK + FAQ SEARCH + TOAST + CONFIRMATION
// LIGHT MODE + DARK MODE + SYSTEM MODE
// ==========================================


// ==========================================
// 1. KONFIGURASI DAN PENYIMPANAN DATA
// ==========================================

const TRANSACTION_KEY = "myMoneyTransactions";
const PLANNING_KEY = "myMoneyPlans";
const THEME_KEY = "myMoneyTheme";

function loadStorage(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Gagal membaca penyimpanan:", error);
        return [];
    }
}

let transactions = loadStorage(TRANSACTION_KEY);
let plans = loadStorage(PLANNING_KEY);

function saveTransactions() {
    try {
        localStorage.setItem(TRANSACTION_KEY, JSON.stringify(transactions));
        return true;
    } catch (error) {
        console.error("Gagal menyimpan transaksi:", error);
        showToast("Gagal menyimpan transaksi. Periksa penyimpanan browser.", "error");
        return false;
    }
}

function savePlans() {
    try {
        localStorage.setItem(PLANNING_KEY, JSON.stringify(plans));
        return true;
    } catch (error) {
        console.error("Gagal menyimpan rencana:", error);
        showToast("Gagal menyimpan rencana keuangan.", "error");
        return false;
    }
}


// ==========================================
// 2. FUNGSI UMUM
// ==========================================

function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(Number(amount) || 0);
}

function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getMonthKey(date) {
    return date.slice(0, 7);
}

function formatDate(dateString) {
    if (!dateString) return "-";

    const parts = dateString.split("-");
    if (parts.length !== 3) return dateString;

    return new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    ).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function createElement(tag, className = "", text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
}

function parseLocalDate(dateString) {
    if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return null;
    }

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return Number.isNaN(date.getTime()) ? null : date;
}

function addDays(date, amount) {
    const result = new Date(date);
    result.setDate(result.getDate() + amount);
    return result;
}

function addMonths(date, amount) {
    return new Date(
        date.getFullYear(),
        date.getMonth() + amount,
        1
    );
}


// ==========================================
// 3. STYLE TAMBAHAN MYMONEY
// ==========================================

function installMyMoneyStyles() {
    if (document.getElementById("myMoneyExtraStyles")) return;

    const style = document.createElement("style");
    style.id = "myMoneyExtraStyles";

    style.textContent = `
        .welcome-banner {
            position: relative;
            overflow: hidden;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 20px;
            padding: 28px 30px;
            margin-bottom: 25px;
            border-radius: 20px;
            color: #ffffff;
            background: linear-gradient(120deg, #123f36, #16865e);
            box-shadow: 0 8px 24px rgba(22, 134, 94, 0.16);
            animation: myMoneyWelcomeIn .55s ease both;
        }

        .welcome-banner::after {
            content: "";
            position: absolute;
            width: 220px;
            height: 220px;
            right: -65px;
            top: -110px;
            border-radius: 50%;
            background: rgba(255,255,255,.08);
            pointer-events: none;
        }

        .welcome-content {
            position: relative;
            z-index: 1;
        }

        .welcome-label {
            display: inline-block;
            margin-bottom: 10px;
            padding: 5px 11px;
            border-radius: 30px;
            background: rgba(255,255,255,.14);
            font-size: 11px;
            letter-spacing: 1px;
            font-weight: 700;
        }

        .welcome-title {
            margin: 0 0 9px;
            font-size: clamp(21px, 3vw, 29px);
            font-weight: 750;
            line-height: 1.3;
            color: #ffffff;
        }

        .welcome-description {
            margin: 0;
            max-width: 520px;
            font-size: 14px;
            line-height: 1.7;
            color: rgba(255,255,255,.85);
        }

        .welcome-date {
            margin-top: 15px;
            font-size: 12px;
            color: rgba(255,255,255,.75);
        }

        .welcome-icon {
            position: relative;
            z-index: 1;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 75px;
            height: 75px;
            border-radius: 22px;
            background: rgba(255,255,255,.14);
            font-size: 38px;
        }

        .toast-container {
            position: fixed;
            top: 22px;
            right: 22px;
            z-index: 99999;
            display: flex;
            flex-direction: column;
            gap: 12px;
            width: min(370px, calc(100vw - 32px));
            pointer-events: none;
        }

        .myMoney-toast {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 15px 17px;
            border-radius: 13px;
            background: #ffffff;
            color: #26332e;
            box-shadow: 0 8px 28px rgba(0,0,0,.15);
            border-left: 5px solid #16865e;
            font-size: 13px;
            line-height: 1.5;
            pointer-events: auto;
            animation: myMoneyToastIn .3s ease both;
        }

        .myMoney-toast.success { border-left-color: #16865e; }
        .myMoney-toast.error { border-left-color: #d94d4d; }
        .myMoney-toast.warning { border-left-color: #e6a23c; }
        .myMoney-toast.info { border-left-color: #3987d6; }

        .toast-icon {
            flex-shrink: 0;
            font-size: 21px;
        }

        .toast-message {
            flex: 1;
            font-weight: 550;
        }

        .toast-close {
            border: none;
            background: transparent;
            color: #888;
            font-size: 19px;
            cursor: pointer;
            padding: 0 3px;
        }

        .myMoney-toast.toast-out {
            animation: myMoneyToastOut .25s ease forwards;
        }

        .mymoney-modal-overlay {
            position: fixed;
            inset: 0;
            z-index: 100000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(0,0,0,.55);
            backdrop-filter: blur(4px);
            animation: myMoneyWelcomeIn .2s ease;
        }

        .mymoney-modal {
            width: 100%;
            max-width: 410px;
            padding: 28px;
            border-radius: 20px;
            background: #ffffff;
            color: #26332e;
            box-shadow: 0 15px 50px rgba(0,0,0,.2);
            text-align: center;
            animation: myMoneyModalIn .25s ease;
        }

        .mymoney-modal-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 65px;
            height: 65px;
            margin: 0 auto 17px;
            border-radius: 50%;
            background: #fff0f0;
            font-size: 30px;
        }

        .mymoney-modal-title {
            margin: 0 0 10px;
            color: #26332e;
            font-size: 21px;
            font-weight: 750;
        }

        .mymoney-modal-message {
            margin: 0 0 25px;
            color: #777777;
            font-size: 14px;
            line-height: 1.7;
        }

        .mymoney-modal-actions {
            display: flex;
            justify-content: center;
            gap: 10px;
        }

        .mymoney-modal-actions button {
            flex: 1;
            padding: 12px 15px;
            border: none;
            border-radius: 10px;
            font-size: 13px;
            font-weight: 650;
            cursor: pointer;
            transition: .2s ease;
        }

        .mymoney-modal-cancel {
            background: #edf0ef;
            color: #444444;
        }

        .mymoney-modal-cancel:hover {
            background: #dfe4e2;
        }

        .mymoney-modal-confirm {
            background: #d94d4d;
            color: #ffffff;
        }

        .mymoney-modal-confirm:hover {
            background: #bd3838;
        }

        .mymoney-modal-confirm.success {
            background: #16865e;
        }

        .mymoney-modal-confirm.success:hover {
            background: #116d4b;
        }

        .mymoney-modal-actions button:focus-visible {
            outline: 3px solid rgba(22,134,94,.35);
            outline-offset: 3px;
        }

        @keyframes myMoneyWelcomeIn {
            from { opacity: 0; transform: translateY(12px); }
            to { opacity: 1; transform: translateY(0); }
        }

        @keyframes myMoneyToastIn {
            from { opacity: 0; transform: translateX(25px); }
            to { opacity: 1; transform: translateX(0); }
        }

        @keyframes myMoneyToastOut {
            to { opacity: 0; transform: translateX(25px); }
        }

        @keyframes myMoneyModalIn {
            from { opacity: 0; transform: translateY(12px) scale(.97); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (max-width: 600px) {
            .welcome-banner {
                padding: 22px 19px;
                border-radius: 16px;
            }

            .welcome-icon {
                width: 55px;
                height: 55px;
                font-size: 28px;
                border-radius: 16px;
            }

            .welcome-description {
                font-size: 12px;
            }

            .toast-container {
                top: 12px;
                right: 12px;
                width: calc(100vw - 24px);
            }

            .mymoney-modal {
                padding: 23px 19px;
            }

            .mymoney-modal-actions {
                flex-direction: column-reverse;
            }

            .mymoney-modal-actions button {
                width: 100%;
            }
        }
    `;

    document.head.appendChild(style);
}


// ==========================================
// 4. TOAST NOTIFICATION
// ==========================================

function createToastContainer() {
    let container = document.getElementById("toastContainer");

    if (!container) {
        container = createElement("div", "toast-container");
        container.id = "toastContainer";
        container.setAttribute("aria-live", "polite");
        container.setAttribute("aria-atomic", "false");
        document.body.appendChild(container);
    }

    return container;
}

function showToast(message, type = "success") {
    const container = createToastContainer();

    const icons = {
        success: "✓",
        error: "✕",
        warning: "⚠",
        info: "ⓘ"
    };

    const toast = createElement("div", `myMoney-toast ${type}`);
    const icon = createElement("span", "toast-icon", icons[type] || icons.info);
    const text = createElement("span", "toast-message", message);
    const closeButton = createElement("button", "toast-close", "×");

    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Tutup notifikasi");

    toast.append(icon, text, closeButton);
    container.appendChild(toast);

    let removed = false;

    function removeToast() {
        if (removed) return;

        removed = true;
        toast.classList.add("toast-out");

        setTimeout(() => {
            toast.remove();

            if (container.children.length === 0) {
                container.remove();
            }
        }, 250);
    }

    closeButton.addEventListener("click", removeToast);
    setTimeout(removeToast, 3500);
}


// ==========================================
// 5. CUSTOM CONFIRMATION DIALOG
// ==========================================

function showConfirmDialog(
    message,
    title = "Konfirmasi",
    confirmText = "Ya, Lanjutkan",
    type = "danger"
) {
    return new Promise(resolve => {
        const overlay = createElement("div", "mymoney-modal-overlay");
        overlay.setAttribute("role", "presentation");

        const modal = createElement("div", "mymoney-modal");
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-labelledby", "mymoneyModalTitle");
        modal.setAttribute("aria-describedby", "mymoneyModalMessage");

        const icon = createElement(
            "div",
            "mymoney-modal-icon",
            type === "success" ? "💰" : "🗑️"
        );

        const heading = createElement("h3", "mymoney-modal-title", title);
        heading.id = "mymoneyModalTitle";

        const description = createElement("p", "mymoney-modal-message", message);
        description.id = "mymoneyModalMessage";

        const actions = createElement("div", "mymoney-modal-actions");

        const cancelButton = createElement("button", "mymoney-modal-cancel", "Batal");
        cancelButton.type = "button";

        const confirmButton = createElement(
            "button",
            `mymoney-modal-confirm ${type === "success" ? "success" : ""}`,
            confirmText
        );
        confirmButton.type = "button";

        actions.append(cancelButton, confirmButton);
        modal.append(icon, heading, description, actions);
        overlay.appendChild(modal);

        let finished = false;

        function close(result) {
            if (finished) return;

            finished = true;
            overlay.remove();
            document.removeEventListener("keydown", handleKeydown);
            resolve(result);
        }

        function handleKeydown(event) {
            if (event.key === "Escape") close(false);
        }

        cancelButton.addEventListener("click", () => close(false));
        confirmButton.addEventListener("click", () => close(true));

        overlay.addEventListener("click", event => {
            if (event.target === overlay) close(false);
        });

        document.addEventListener("keydown", handleKeydown);
        document.body.appendChild(overlay);
        confirmButton.focus();
    });
}


// ==========================================
// 6. WELCOME BANNER
// ==========================================

function createWelcomeBanner() {
    if (document.getElementById("welcomeBanner")) return;

    const dashboardHeader = document.getElementById("dashboard");

    if (!dashboardHeader || !dashboardHeader.parentElement) {
        console.warn("Elemen dashboard belum ditemukan.");
        return;
    }

    const hour = new Date().getHours();

    let greeting = "Selamat datang";
    let emoji = "👋";

    if (hour >= 5 && hour < 11) {
        greeting = "Selamat pagi";
        emoji = "🌤️";
    } else if (hour >= 11 && hour < 15) {
        greeting = "Selamat siang";
        emoji = "☀️";
    } else if (hour >= 15 && hour < 18) {
        greeting = "Selamat sore";
        emoji = "🌇";
    } else {
        greeting = "Selamat malam";
        emoji = "🌙";
    }

    const banner = createElement("section", "welcome-banner");
    banner.id = "welcomeBanner";

    const content = createElement("div", "welcome-content");

    content.appendChild(createElement("span", "welcome-label", "MYMONEY FINANCIAL"));
    content.appendChild(createElement("h2", "welcome-title", `${greeting}! ${emoji}`));

    content.appendChild(
        createElement(
            "p",
            "welcome-description",
            "Selamat datang kembali di MyMoney. Kelola pemasukan, pengeluaran, dan rencana keuanganmu dengan lebih mudah."
        )
    );

    content.appendChild(
        createElement(
            "p",
            "welcome-date",
            new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            })
        )
    );

    const icon = createElement("div", "welcome-icon", "💰");

    banner.append(content, icon);
    dashboardHeader.parentElement.insertBefore(banner, dashboardHeader);
}


// ==========================================
// 7. TANGGAL DASHBOARD DAN FORM TRANSAKSI
// ==========================================

const today = getLocalDate();

const currentDateElement = document.getElementById("currentDate");
const transactionDate = document.getElementById("date");

if (currentDateElement) {
    currentDateElement.textContent = new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

if (transactionDate && !transactionDate.value) {
    transactionDate.value = today;
}


// ==========================================
// 8. LAPORAN KEUANGAN BULANAN
// ==========================================

const reportMonth = document.getElementById("reportMonth");

if (reportMonth && !reportMonth.value) {
    reportMonth.value = today.slice(0, 7);
}

function renderMonthlyReport() {
    if (!reportMonth) return;

    const selectedMonth = reportMonth.value;

    const monthlyTransactions = transactions.filter(item =>
        item.date && item.date.startsWith(selectedMonth)
    );

    const income = monthlyTransactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const expense = monthlyTransactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const balance = income - expense;

    const monthlyIncome = document.getElementById("monthlyIncome");
    const monthlyExpense = document.getElementById("monthlyExpense");
    const monthlyBalance = document.getElementById("monthlyBalance");

    if (monthlyIncome) monthlyIncome.textContent = formatRupiah(income);
    if (monthlyExpense) monthlyExpense.textContent = formatRupiah(expense);

    if (monthlyBalance) {
        monthlyBalance.textContent = formatRupiah(balance);
        monthlyBalance.style.color = balance < 0 ? "#d94d4d" : "#16865e";
    }

    const maximum = Math.max(income, expense, 1);

    const incomeBar = document.getElementById("incomeBar");
    const expenseBar = document.getElementById("expenseBar");

    if (incomeBar) incomeBar.style.width = `${(income / maximum) * 100}%`;
    if (expenseBar) expenseBar.style.width = `${(expense / maximum) * 100}%`;

    const total = income + expense;

    const incomePercentage = document.getElementById("incomePercentage");
    const expensePercentage = document.getElementById("expensePercentage");

    if (incomePercentage) {
        incomePercentage.textContent = `${total ? Math.round((income / total) * 100) : 0}%`;
    }

    if (expensePercentage) {
        expensePercentage.textContent = `${total ? Math.round((expense / total) * 100) : 0}%`;
    }
}

if (reportMonth) {
    reportMonth.addEventListener("change", renderMonthlyReport);
}


// ==========================================
// 9. DASHBOARD DAN RIWAYAT TRANSAKSI
// ==========================================

function updateDashboard() {
    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const totalBalance = totalIncome - totalExpense;

    const balanceElement = document.getElementById("totalBalance");
    const incomeElement = document.getElementById("totalIncome");
    const expenseElement = document.getElementById("totalExpense");

    if (balanceElement) balanceElement.textContent = formatRupiah(totalBalance);
    if (incomeElement) incomeElement.textContent = formatRupiah(totalIncome);
    if (expenseElement) expenseElement.textContent = formatRupiah(totalExpense);

    renderMonthlyReport();
    renderTransactionHistory();
    renderCalendar();
    renderSelectedDate();
    renderStatistics();
}

function renderTransactionHistory() {
    const transactionList = document.getElementById("transactionList");
    if (!transactionList) return;

    transactionList.replaceChildren();

    const headerRow = transactionList.closest("table")?.querySelector("thead tr");
    const columnCount = headerRow ? headerRow.querySelectorAll("th").length : 4;

    const sortedTransactions = [...transactions].sort((a, b) => {
        return String(b.date || "").localeCompare(String(a.date || "")) ||
            Number(b.id) - Number(a.id);
    });

    if (sortedTransactions.length === 0) {
        const row = document.createElement("tr");
        const cell = createElement("td", "", "Belum ada transaksi.");

        cell.colSpan = Math.max(columnCount, 1);
        cell.style.textAlign = "center";

        row.appendChild(cell);
        transactionList.appendChild(row);
        return;
    }

    sortedTransactions.forEach(item => {
        const row = document.createElement("tr");

        const deleteButton = createElement("button", "", "Hapus");
        deleteButton.type = "button";
        deleteButton.style.background = "#d94d4d";
        deleteButton.style.padding = "7px 12px";
        deleteButton.addEventListener("click", () => deleteTransaction(item.id));

        const actionCell = document.createElement("td");
        actionCell.appendChild(deleteButton);

        if (columnCount >= 6) {
            const values = [
                formatDate(item.date),
                item.type === "income" ? "Pemasukan" : "Pengeluaran",
                item.category || "-",
                formatRupiah(item.amount),
                item.description || "-"
            ];

            values.forEach((value, index) => {
                const cell = createElement("td", "", value);

                if (index === 1) {
                    cell.style.color = item.type === "income" ? "#16865e" : "#d94d4d";
                }

                row.appendChild(cell);
            });
        } else {
            const dateCell = createElement("td", "", formatDate(item.date));
            const informationCell = createElement("td");

            informationCell.appendChild(
                createElement(
                    "strong",
                    "",
                    item.description || item.category || "Transaksi"
                )
            );

            informationCell.appendChild(
                createElement(
                    "small",
                    "",
                    `${item.type === "income" ? "Pemasukan" : "Pengeluaran"} • ${item.category || "-"}`
                )
            );

            informationCell.style.display = "table-cell";

            const amountCell = createElement("td", "", formatRupiah(item.amount));
            amountCell.style.color = item.type === "income" ? "#16865e" : "#d94d4d";

            row.append(dateCell, informationCell, amountCell);
        }

        row.appendChild(actionCell);
        transactionList.appendChild(row);
    });
}


// ==========================================
// 10. TAMBAH TRANSAKSI
// ==========================================

const transactionForm = document.getElementById("transactionForm");
let isTransactionSubmitting = false;

if (transactionForm) {
    transactionForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        if (isTransactionSubmitting) return;

        const type = document.getElementById("type")?.value;
        const date = document.getElementById("date")?.value;
        const category = document.getElementById("category")?.value.trim();
        const amount = Number(document.getElementById("amount")?.value);
        const description = document.getElementById("description")?.value.trim();

        if (
            !date ||
            !category ||
            !description ||
            !Number.isSafeInteger(amount) ||
            amount <= 0 ||
            !["income", "expense"].includes(type)
        ) {
            showToast("Mohon isi semua data transaksi dengan benar.", "warning");
            return;
        }

        const transactionType = type === "income" ? "Pemasukan" : "Pengeluaran";

        const confirmationMessage =
            `Apakah kamu yakin ingin menyimpan transaksi ${transactionType} sebesar ${formatRupiah(amount)} dengan kategori ${category} pada tanggal ${formatDate(date)}?`;

        isTransactionSubmitting = true;

        try {
            const confirmed = await showConfirmDialog(
                confirmationMessage,
                "Konfirmasi Simpan Transaksi?",
                "Ya, Simpan",
                "success"
            );

            if (!confirmed) return;

            const newTransaction = {
                id: Date.now(),
                type,
                date,
                category,
                amount,
                description
            };

            transactions.push(newTransaction);

            if (!saveTransactions()) {
                transactions.pop();
                return;
            }

            updateDashboard();
            transactionForm.reset();

            if (transactionDate) transactionDate.value = today;

            showToast(`${transactionType} berhasil ditambahkan!`, "success");
        } catch (error) {
            console.error("Gagal menambahkan transaksi:", error);
            showToast("Terjadi kesalahan saat menambahkan transaksi.", "error");
        } finally {
            isTransactionSubmitting = false;
        }
    });
}


// ==========================================
// 11. HAPUS TRANSAKSI
// ==========================================

async function deleteTransaction(id) {
    const confirmed = await showConfirmDialog(
        "Apakah kamu yakin ingin menghapus transaksi ini? Data yang dihapus tidak dapat dikembalikan.",
        "Hapus Transaksi?",
        "Ya, Hapus",
        "danger"
    );

    if (!confirmed) return;

    const previousTransactions = transactions.map(item => ({ ...item }));
    const previousPlans = plans.map(item => ({ ...item }));

    const relatedPlan = plans.find(plan =>
        String(plan.transactionId) === String(id)
    );

    transactions = transactions.filter(item =>
        String(item.id) !== String(id)
    );

    if (relatedPlan) {
        relatedPlan.status = "pending";
        relatedPlan.transactionId = null;
    }

    if (!saveTransactions()) {
        transactions = previousTransactions;
        plans = previousPlans;
        return;
    }

    if (relatedPlan && !savePlans()) {
        transactions = previousTransactions;
        plans = previousPlans;
        saveTransactions();
        return;
    }

    updateDashboard();
    showToast("Transaksi berhasil dihapus!", "success");
}


// ==========================================
// 12. EXPORT LAPORAN CSV
// ==========================================

const exportButton = document.getElementById("exportCSV");

if (exportButton) {
    exportButton.addEventListener("click", function() {
        if (transactions.length === 0) {
            showToast("Belum ada transaksi untuk diekspor.", "warning");
            return;
        }

        const headers = [
            "Tanggal",
            "Jenis",
            "Kategori",
            "Nominal",
            "Keterangan"
        ];

        const rows = transactions.map(item => [
            item.date,
            item.type === "income" ? "Pemasukan" : "Pengeluaran",
            item.category || "",
            item.amount,
            item.description || ""
        ]);

        const escapeCSV = value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`;

        const csvContent = [
            headers,
            ...rows
        ].map(row => row.map(escapeCSV).join(";")).join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "Laporan_MyMoney.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        showToast("Laporan berhasil diekspor.", "success");
    });
}


// ==========================================
// 13. KALENDER PERENCANAAN KEUANGAN
// ==========================================

let calendarDate = new Date();
let selectedDate = getLocalDate();

const calendarDays = document.getElementById("calendarDays");
const calendarMonth = document.getElementById("calendarMonth");

const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");

const planningForm = document.getElementById("planningForm");
const planningList = document.getElementById("planningList");


// ==========================================
// 14. MENAMPILKAN KALENDER
// ==========================================

function renderCalendar() {
    if (!calendarDays || !calendarMonth) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    calendarMonth.textContent = calendarDate.toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric"
    });

    calendarDays.replaceChildren();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPreviousMonth = new Date(year, month, 0).getDate();

    const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
        let day;
        let cellDate;
        let isOtherMonth = false;

        if (i < firstDay) {
            day = daysInPreviousMonth - firstDay + i + 1;
            cellDate = getLocalDate(new Date(year, month - 1, day));
            isOtherMonth = true;
        } else if (i >= firstDay + daysInMonth) {
            day = i - firstDay - daysInMonth + 1;
            cellDate = getLocalDate(new Date(year, month + 1, day));
            isOtherMonth = true;
        } else {
            day = i - firstDay + 1;
            cellDate = getLocalDate(new Date(year, month, day));
        }

        const dayButton = createElement("button", "calendar-day");
        dayButton.type = "button";

        if (cellDate === today) dayButton.classList.add("today");
        if (cellDate === selectedDate) dayButton.classList.add("selected");
        if (isOtherMonth) dayButton.classList.add("other-month");

        dayButton.appendChild(createElement("span", "day-number", String(day)));

        const eventsContainer = createElement("div", "day-events");

        const dailyPlans = plans.filter(plan =>
            plan.date === cellDate && plan.status !== "paid"
        );

        const dailyTransactions = transactions.filter(transaction =>
            transaction.date === cellDate
        );

        const dailyEvents = [
            ...dailyPlans.map(plan => ({
                name: plan.name,
                type: plan.type,
                source: "plan"
            })),
            ...dailyTransactions.map(transaction => ({
                name: transaction.description || transaction.category,
                type: transaction.type,
                source: "transaction"
            }))
        ];

        dailyEvents.slice(0, 2).forEach(event => {
            const eventText = event.source === "plan"
                ? `Rencana: ${event.name}`
                : `Aktual: ${event.name}`;

            eventsContainer.appendChild(
                createElement("span", `event-dot ${event.type}`, eventText)
            );
        });

        if (dailyEvents.length > 2) {
            eventsContainer.appendChild(
                createElement("span", "event-dot", `+${dailyEvents.length - 2} lainnya`)
            );
        }

        dayButton.appendChild(eventsContainer);

        dayButton.addEventListener("click", () => {
            selectedDate = cellDate;

            calendarDate = new Date(
                Number(cellDate.slice(0, 4)),
                Number(cellDate.slice(5, 7)) - 1,
                1
            );

            renderCalendar();
            renderSelectedDate();
        });

        calendarDays.appendChild(dayButton);
    }

    renderCalendarSummary();
}


// ==========================================
// 15. RINGKASAN RENCANA BULANAN
// ==========================================

function renderCalendarSummary() {
    const monthKey =
        `${calendarDate.getFullYear()}-${String(calendarDate.getMonth() + 1).padStart(2, "0")}`;

    const monthlyPlans = plans.filter(plan =>
        plan.date &&
        plan.date.startsWith(monthKey) &&
        plan.status !== "paid"
    );

    const income = monthlyPlans
        .filter(plan => plan.type === "income")
        .reduce((total, plan) => total + Number(plan.amount || 0), 0);

    const expense = monthlyPlans
        .filter(plan => plan.type === "expense")
        .reduce((total, plan) => total + Number(plan.amount || 0), 0);

    const balance = income - expense;

    const incomeElement = document.getElementById("plannedIncome");
    const expenseElement = document.getElementById("plannedExpense");
    const balanceElement = document.getElementById("plannedBalance");

    if (incomeElement) incomeElement.textContent = formatRupiah(income);
    if (expenseElement) expenseElement.textContent = formatRupiah(expense);

    if (balanceElement) {
        balanceElement.textContent = formatRupiah(balance);
        balanceElement.style.color = balance < 0 ? "#d94d4d" : "#16865e";
    }
}


// ==========================================
// 16. PILIH TANGGAL DAN DAFTAR RENCANA
// ==========================================

function renderSelectedDate() {
    const title = document.getElementById("selectedDateTitle");

    if (title) title.textContent = formatDate(selectedDate);

    const dateInput = document.getElementById("planningDate");
    if (dateInput) dateInput.value = selectedDate;

    renderPlanningList();
}

function renderPlanningList() {
    if (!planningList) return;

    planningList.replaceChildren();

    const dailyPlans = plans.filter(plan =>
        plan.date === selectedDate && plan.status !== "paid"
    );

    const dailyTransactions = transactions.filter(transaction =>
        transaction.date === selectedDate
    );

    const dailyIncome = dailyTransactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const dailyExpense = dailyTransactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const dailyIncomeElement = document.getElementById("dailyIncome");
    const dailyExpenseElement = document.getElementById("dailyExpense");
    const dailyBalanceElement = document.getElementById("dailyBalance");

    if (dailyIncomeElement) dailyIncomeElement.textContent = formatRupiah(dailyIncome);
    if (dailyExpenseElement) dailyExpenseElement.textContent = formatRupiah(dailyExpense);

    if (dailyBalanceElement) {
        dailyBalanceElement.textContent = formatRupiah(dailyIncome - dailyExpense);
    }

    if (dailyPlans.length === 0 && dailyTransactions.length === 0) {
        planningList.appendChild(
            createElement("p", "", "Belum ada rencana atau transaksi pada tanggal ini.")
        );
        return;
    }

    dailyPlans.forEach(plan => {
        const item = createElement("div", "planning-item");
        const information = createElement("div");

        information.appendChild(createElement("h4", "", plan.name));

        information.appendChild(
            createElement(
                "p",
                "",
                `Rencana ${plan.type === "income" ? "Pemasukan" : "Pengeluaran"} • ${plan.category || "-"}`
            )
        );

        if (plan.note) {
            information.appendChild(createElement("p", "", plan.note));
        }

        information.appendChild(
            createElement("span", "planning-status", "Belum direalisasikan")
        );

        const actionArea = createElement("div");

        actionArea.appendChild(
            createElement("div", `planning-amount ${plan.type}`, formatRupiah(plan.amount))
        );

        const actions = createElement("div", "planning-actions");

        const realizeButton = createElement("button", "", "Realisasikan");
        realizeButton.type = "button";
        realizeButton.style.background = "#16865e";
        realizeButton.addEventListener("click", () => realizePlan(plan.id));

        const deleteButton = createElement("button", "", "Hapus");
        deleteButton.type = "button";
        deleteButton.style.background = "#d94d4d";
        deleteButton.addEventListener("click", () => deletePlan(plan.id));

        actions.append(realizeButton, deleteButton);
        actionArea.appendChild(actions);

        item.append(information, actionArea);
        planningList.appendChild(item);
    });

    dailyTransactions.forEach(transaction => {
        const item = createElement("div", "planning-item");
        const information = createElement("div");

        information.appendChild(
            createElement(
                "h4",
                "",
                transaction.description || transaction.category || "Transaksi"
            )
        );

        information.appendChild(
            createElement(
                "p",
                "",
                `Transaksi Aktual • ${transaction.type === "income" ? "Pemasukan" : "Pengeluaran"} • ${transaction.category || "-"}`
            )
        );

        information.appendChild(
            createElement("span", "planning-status paid", "Sudah terjadi")
        );

        const amountArea = createElement("div");

        amountArea.appendChild(
            createElement(
                "div",
                `planning-amount ${transaction.type}`,
                formatRupiah(transaction.amount)
            )
        );

        item.append(information, amountArea);
        planningList.appendChild(item);
    });
}


// ==========================================
// 17. TAMBAH RENCANA PEMASUKAN / PENGELUARAN
// ==========================================

if (planningForm) {
    planningForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const type = document.getElementById("planningType")?.value;
        const name = document.getElementById("planningName")?.value.trim();
        const category = document.getElementById("planningCategory")?.value.trim();
        const amount = Number(document.getElementById("planningAmount")?.value);
        const note = document.getElementById("planningNote")?.value.trim();

        if (
            !selectedDate ||
            !name ||
            !category ||
            !Number.isSafeInteger(amount) ||
            amount <= 0 ||
            !["income", "expense"].includes(type)
        ) {
            showToast("Mohon isi data rencana dengan benar.", "warning");
            return;
        }

        const newPlan = {
            id: Date.now(),
            type,
            date: selectedDate,
            name,
            category,
            amount,
            note,
            status: "pending",
            transactionId: null
        };

        plans.push(newPlan);

        if (!savePlans()) {
            plans.pop();
            return;
        }

        planningForm.reset();
        renderCalendar();
        renderSelectedDate();

        showToast("Rencana keuangan berhasil disimpan!", "success");
    });
}


// ==========================================
// 18. REALISASIKAN RENCANA MENJADI TRANSAKSI
// ==========================================

async function realizePlan(id) {
    const plan = plans.find(item =>
        String(item.id) === String(id)
    );

    if (!plan || plan.status === "paid") return;

    const confirmed = await showConfirmDialog(
        `Realisasikan rencana "${plan.name}" sebesar ${formatRupiah(plan.amount)}? Rencana ini akan dimasukkan ke riwayat transaksi aktual.`,
        "Realisasikan Rencana?",
        "Ya, Realisasikan",
        "success"
    );

    if (!confirmed) return;

    const previousTransactions = transactions.map(item => ({ ...item }));
    const previousPlans = plans.map(item => ({ ...item }));

    const newTransaction = {
        id: Date.now(),
        type: plan.type,
        date: plan.date,
        category: plan.category,
        amount: plan.amount,
        description: plan.name + (plan.note ? " - " + plan.note : ""),
        planningId: plan.id
    };

    transactions.push(newTransaction);

    if (!saveTransactions()) {
        transactions = previousTransactions;
        plans = previousPlans;
        return;
    }

    plan.status = "paid";
    plan.transactionId = newTransaction.id;

    if (!savePlans()) {
        transactions = previousTransactions;
        plans = previousPlans;
        saveTransactions();
        return;
    }

    updateDashboard();

    showToast(
        "Rencana berhasil direalisasikan dan masuk ke riwayat transaksi!",
        "success"
    );
}


// ==========================================
// 19. HAPUS RENCANA
// ==========================================

async function deletePlan(id) {
    const plan = plans.find(item =>
        String(item.id) === String(id)
    );

    if (!plan) return;

    if (plan.status === "paid") {
        showToast("Rencana ini sudah direalisasikan.", "warning");
        return;
    }

    const confirmed = await showConfirmDialog(
        "Apakah kamu yakin ingin menghapus rencana keuangan ini? Data yang dihapus tidak dapat dikembalikan.",
        "Hapus Rencana?",
        "Ya, Hapus",
        "danger"
    );

    if (!confirmed) return;

    const previousPlans = plans.map(item => ({ ...item }));

    plans = plans.filter(item =>
        String(item.id) !== String(id)
    );

    if (!savePlans()) {
        plans = previousPlans;
        return;
    }

    renderCalendar();
    renderSelectedDate();

    showToast("Rencana berhasil dihapus!", "success");
}


// ==========================================
// 20. NAVIGASI BULAN KALENDER
// ==========================================

if (prevMonthButton) {
    prevMonthButton.addEventListener("click", () => {
        calendarDate = new Date(
            calendarDate.getFullYear(),
            calendarDate.getMonth() - 1,
            1
        );

        renderCalendar();
    });
}

if (nextMonthButton) {
    nextMonthButton.addEventListener("click", () => {
        calendarDate = new Date(
            calendarDate.getFullYear(),
            calendarDate.getMonth() + 1,
            1
        );

        renderCalendar();
    });
}


// ==========================================
// 21. STATISTIK KEUANGAN - FINAL IMPROVEMENT
// DAILY + WEEKLY + MONTHLY + YEARLY
// CASHFLOW TREND + INCOME EXPENSE CHART
// ==========================================

let cashflowTrendChart = null;
let incomeExpenseChart = null;

const statisticsPeriod = document.getElementById("statisticsPeriod");

// ==========================================
// 21.1. RENTANG PERIODE STATISTIK
// ==========================================

function getStatisticsRange(period) {
    const now = new Date();

    const startOfToday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );

    let startDate;
    let endDate = startOfToday;
    let groupBy = "day";

    switch (period) {

        // Harian: khusus transaksi hari ini.
        case "daily":
            startDate = new Date(startOfToday);
            groupBy = "day";
            break;

        // Mingguan: 7 hari terakhir termasuk hari ini.
        case "weekly":
            startDate = addDays(startOfToday, -6);
            groupBy = "day";
            break;

        // Bulanan: tanggal 1 sampai hari ini.
        case "monthly":
            startDate = new Date(
                now.getFullYear(),
                now.getMonth(),
                1
            );
            groupBy = "day";
            break;

        // 3 bulan terakhir.
        case "3months":
            startDate = new Date(
                now.getFullYear(),
                now.getMonth() - 2,
                1
            );
            groupBy = "month";
            break;

        // 6 bulan terakhir.
        case "6months":
            startDate = new Date(
                now.getFullYear(),
                now.getMonth() - 5,
                1
            );
            groupBy = "month";
            break;

        // Tahun berjalan.
        case "yearly":
            startDate = new Date(
                now.getFullYear(),
                0,
                1
            );
            groupBy = "month";
            break;

        // Seluruh riwayat transaksi.
        case "all": {
            const validDates = transactions
                .map(item => parseLocalDate(item.date))
                .filter(Boolean)
                .sort((a, b) => a - b);

            startDate = validDates.length
                ? new Date(
                    validDates[0].getFullYear(),
                    validDates[0].getMonth(),
                    1
                )
                : new Date(
                    now.getFullYear(),
                    now.getMonth(),
                    1
                );

            groupBy = "month";
            break;
        }

        default:
            startDate = new Date(
                now.getFullYear(),
                now.getMonth(),
                1
            );
            groupBy = "day";
    }

    return {
        startDate,
        endDate,
        groupBy
    };
}

// ==========================================
// 21.2. KELOMPOK DATA STATISTIK
// ==========================================

function getStatisticsGroupKey(date, groupBy) {
    if (groupBy === "month") {
        return `${date.getFullYear()}-${String(
            date.getMonth() + 1
        ).padStart(2, "0")}`;
    }

    return getLocalDate(date);
}


function getStatisticsLabel(key, groupBy) {
    if (groupBy === "month") {
        const [year, month] = key.split("-").map(Number);

        return new Date(
            year,
            month - 1,
            1
        ).toLocaleDateString("id-ID", {
            month: "short",
            year: "numeric"
        });
    }

    const date = parseLocalDate(key);

    if (!date) return key;

    return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short"
    });
}


// ==========================================
// 21.3. MENGHAPUS GRAFIK SEBELUM DIPERBARUI
// ==========================================

function destroyStatisticsCharts() {
    if (cashflowTrendChart) {
        cashflowTrendChart.destroy();
        cashflowTrendChart = null;
    }

    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
        incomeExpenseChart = null;
    }
}


// ==========================================
// 21.4. MEMPERBARUI TEKS STATISTIK
// ==========================================

function setStatisticsText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


// ==========================================
// 21.5. RENDER STATISTIK KEUANGAN
// ==========================================

function renderStatistics() {

    const trendCanvas = document.getElementById(
        "cashflowTrendChart"
    );

    const comparisonCanvas = document.getElementById(
        "incomeExpenseChart"
    );

    if (!trendCanvas || !comparisonCanvas) return;

    if (typeof Chart === "undefined") {
        destroyStatisticsCharts();

        setStatisticsText(
            "statisticsCashflowDescription",
            "Library grafik belum dimuat. Pastikan Chart.js sudah ditambahkan di HTML."
        );

        return;
    }


    // ==========================================
    // MENGAMBIL PERIODE
    // ==========================================

    const period = statisticsPeriod?.value || "monthly";

    const {
        startDate,
        endDate,
        groupBy
    } = getStatisticsRange(period);


    // ==========================================
    // VALIDASI TRANSAKSI
    // ==========================================

    const validTransactions = transactions
        .map(item => ({
            ...item,
            parsedDate: parseLocalDate(item.date),
            numericAmount: Number(item.amount) || 0
        }))
        .filter(item =>
            item.parsedDate &&
            item.numericAmount > 0 &&
            ["income", "expense"].includes(item.type)
        );


    // ==========================================
    // FILTER TRANSAKSI BERDASARKAN PERIODE
    // ==========================================

    const selectedTransactions = validTransactions.filter(item =>
        item.parsedDate >= startDate &&
        item.parsedDate <= endDate
    );


    // ==========================================
    // PERHITUNGAN PEMASUKAN DAN PENGELUARAN
    // ==========================================

    const totalIncome = selectedTransactions
        .filter(item => item.type === "income")
        .reduce(
            (total, item) => total + item.numericAmount,
            0
        );

    const totalExpense = selectedTransactions
        .filter(item => item.type === "expense")
        .reduce(
            (total, item) => total + item.numericAmount,
            0
        );

    const netBalance = totalIncome - totalExpense;

    const expensePercentage = totalIncome > 0
        ? (totalExpense / totalIncome) * 100
        : 0;

    const savingPercentage = totalIncome > 0
        ? (netBalance / totalIncome) * 100
        : 0;


    // ==========================================
    // MEMPERBARUI KARTU RINGKASAN
    // ==========================================

    setStatisticsText(
        "statisticsIncome",
        formatRupiah(totalIncome)
    );

    setStatisticsText(
        "statisticsExpense",
        formatRupiah(totalExpense)
    );

    setStatisticsText(
        "statisticsBalance",
        formatRupiah(netBalance)
    );

    setStatisticsText(
        "statisticsExpensePercentage",
        `${expensePercentage.toFixed(1)}%`
    );

    setStatisticsText(
        "statisticsSavingPercentage",
        `${savingPercentage.toFixed(1)}%`
    );


    // ==========================================
    // STATUS DATA KOSONG
    // ==========================================

    const emptyState = document.getElementById(
        "statisticsEmpty"
    );

    const hasData = selectedTransactions.length > 0;

    if (emptyState) {
        emptyState.classList.toggle(
            "hidden",
            hasData
        );
    }


    // ==========================================
    // DESKRIPSI CASHFLOW
    // ==========================================

    const noteElement = document.getElementById(
        "statisticsCashflowDescription"
    );

    if (noteElement) {

        if (!hasData) {
            noteElement.textContent =
                "Belum ada transaksi pada periode ini. Tambahkan transaksi untuk melihat analisis cashflow.";

        } else if (totalIncome === 0 && totalExpense > 0) {
            noteElement.textContent =
                "Pada periode ini terdapat pengeluaran tanpa pemasukan tercatat. Periksa kembali pencatatan keuanganmu.";

        } else if (netBalance > 0) {
            noteElement.textContent =
                `Cashflow positif. Pemasukan lebih besar ${formatRupiah(netBalance)} dibandingkan pengeluaran pada periode ini.`;

        } else if (netBalance < 0) {
            noteElement.textContent =
                `Cashflow negatif. Pengeluaran lebih besar ${formatRupiah(Math.abs(netBalance))} dibandingkan pemasukan pada periode ini.`;

        } else {
            noteElement.textContent =
                "Cashflow seimbang. Total pemasukan sama dengan total pengeluaran pada periode ini.";
        }
    }


    // ==========================================
    // 21.6. MENGELOMPOKKAN DATA TRANSAKSI
    // ==========================================

    const grouped = new Map();

    selectedTransactions.forEach(item => {

        const key = getStatisticsGroupKey(
            item.parsedDate,
            groupBy
        );

        if (!grouped.has(key)) {
            grouped.set(key, {
                income: 0,
                expense: 0
            });
        }

        const group = grouped.get(key);

        if (item.type === "income") {
            group.income += item.numericAmount;
        } else {
            group.expense += item.numericAmount;
        }
    });


    // ==========================================
    // MEMBUAT LABEL TANGGAL / BULAN
    // ==========================================

    const keys = [];

    if (groupBy === "month") {

        let cursor = new Date(
            startDate.getFullYear(),
            startDate.getMonth(),
            1
        );

        const lastMonth = new Date(
            endDate.getFullYear(),
            endDate.getMonth(),
            1
        );

        while (cursor <= lastMonth) {

            keys.push(
                getStatisticsGroupKey(cursor, "month")
            );

            cursor = addMonths(cursor, 1);
        }

    } else {

        let cursor = new Date(startDate);

        while (cursor <= endDate) {

            keys.push(getLocalDate(cursor));

            cursor = addDays(cursor, 1);
        }
    }


    // ==========================================
    // 21.7. MENGHITUNG SALDO BERJALAN
    // ==========================================

    let openingBalance = validTransactions
        .filter(item => item.parsedDate < startDate)
        .reduce((total, item) => {

            return total + (
                item.type === "income"
                    ? item.numericAmount
                    : -item.numericAmount
            );

        }, 0);


    const labels = [];
    const incomeData = [];
    const expenseData = [];
    const balanceData = [];


    keys.forEach(key => {

        const group = grouped.get(key) || {
            income: 0,
            expense: 0
        };

        openingBalance += (
            group.income - group.expense
        );

        labels.push(
            getStatisticsLabel(key, groupBy)
        );

        incomeData.push(group.income);
        expenseData.push(group.expense);
        balanceData.push(openingBalance);
    });


    // ==========================================
    // 21.8. PERSIAPAN TEMA GRAFIK
    // ==========================================

    destroyStatisticsCharts();

    const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";

    const textColor = isDark
        ? "#d6e2da"
        : "#52635a";

    const gridColor = isDark
        ? "rgba(255,255,255,.10)"
        : "rgba(0,0,0,.08)";


    // ==========================================
    // KONFIGURASI UMUM GRAFIK
    // ==========================================

    const commonOptions = {

        responsive: true,

        maintainAspectRatio: false,

        interaction: {
            intersect: false,
            mode: "index"
        },

        plugins: {

            legend: {
                display: true,

                labels: {
                    color: textColor,
                    usePointStyle: true,
                    padding: 18
                }
            },

            tooltip: {
                callbacks: {

                    label(context) {
                        return `${context.dataset.label}: ${formatRupiah(context.raw)}`;
                    }

                }
            }

        },

        scales: {

            x: {

                ticks: {
                    color: textColor,
                    maxRotation: 45,
                    minRotation: 0,
                    autoSkip: true
                },

                grid: {
                    color: gridColor
                }

            },

            y: {

                beginAtZero: true,

                ticks: {

                    color: textColor,

                    callback(value) {
                        return new Intl.NumberFormat("id-ID", {
                            notation: "compact",
                            maximumFractionDigits: 1
                        }).format(value);
                    }

                },

                grid: {
                    color: gridColor
                }

            }

        }

    };

    // ==========================================
    // 21.9. GRAFIK PERKEMBANGAN KEUANGAN
    // HARIAN = HARI INI SAJA
    // MINGGUAN = 7 HARI TERAKHIR
    // ==========================================

    cashflowTrendChart = new Chart(trendCanvas, {

        type: "line",

        data: {

            // Gunakan langsung data hasil Section 21.7.
            // Tidak membuat rentang tanggal tambahan.
            labels: labels,

            datasets: [

                {
                    label: "Pemasukan",

                    data: incomeData,

                    borderColor: "#16865e",
                    backgroundColor: "#16865e",

                    borderWidth: 3,
                    tension: 0.35,
                    fill: false,

                    pointRadius: 7,
                    pointHoverRadius: 11,
                    pointHitRadius: 15,

                    pointBackgroundColor: "#16865e",
                    pointBorderColor: "#ffffff",
                    pointBorderWidth: 2,

                    spanGaps: true
                },

                {
                    label: "Pengeluaran",

                    data: expenseData,

                    borderColor: "#d94d4d",
                    backgroundColor: "#d94d4d",

                    borderWidth: 3,
                    tension: 0.35,
                    fill: false,

                    pointRadius: 7,
                    pointHoverRadius: 11,
                    pointHitRadius: 15,

                    pointBackgroundColor: "#d94d4d",
                    pointBorderColor: "#ffffff",
                    pointBorderWidth: 2,

                    spanGaps: true
                },

                {
                    label: "Saldo Berjalan",

                    data: balanceData,

                    borderColor: "#3987d6",
                    backgroundColor: "#3987d6",

                    borderWidth: 3,
                    tension: 0.35,
                    fill: false,

                    pointRadius: 7,
                    pointHoverRadius: 11,
                    pointHitRadius: 15,

                    pointBackgroundColor: "#3987d6",
                    pointBorderColor: "#ffffff",
                    pointBorderWidth: 2,

                    spanGaps: true
                }

            ]

        },

        options: {

            ...commonOptions,

            interaction: {
                intersect: false,
                mode: "index"
            },

            elements: {

                line: {
                    capBezierPoints: true
                },

                point: {
                    radius: 7,
                    hoverRadius: 11,
                    hitRadius: 15
                }

            }

        }

    });

    // ==========================================
    // 21.10. GRAFIK PERBANDINGAN PEMASUKAN
    // DAN PENGELUARAN
    // ==========================================

    incomeExpenseChart = new Chart(comparisonCanvas, {

        type: "bar",

        data: {

            labels,

            datasets: [

                {
                    label: "Pemasukan",

                    data: incomeData,

                    backgroundColor: "rgba(22,134,94,.88)",
                    borderColor: "#16865e",

                    borderWidth: 1,

                    borderRadius: 6,

                    maxBarThickness: 42,

                    minBarLength: 4,

                    categoryPercentage: 0.72,
                    barPercentage: 0.85
                },

                {
                    label: "Pengeluaran",

                    data: expenseData,

                    backgroundColor: "rgba(217,77,77,.88)",
                    borderColor: "#d94d4d",

                    borderWidth: 1,

                    borderRadius: 6,

                    maxBarThickness: 42,

                    minBarLength: 4,

                    categoryPercentage: 0.72,
                    barPercentage: 0.85
                }

            ]

        },

        options: {

            ...commonOptions,

            scales: {

                ...commonOptions.scales,

                x: {

                    ...commonOptions.scales.x,

                    stacked: false

                },

                y: {

                    ...commonOptions.scales.y,

                    beginAtZero: true,

                    grace: "5%"

                }

            }

        }

    });

}


// ==========================================
// 21.11. EVENT PERUBAHAN PERIODE
// ==========================================

if (statisticsPeriod) {

    statisticsPeriod.addEventListener(
        "change",
        renderStatistics
    );

}

// ==========================================
// 22. NAVIGASI MENU WEBSITE
// HOME + DASHBOARD + TRANSAKSI + KALENDER
// + STATISTIK + FAQ
// ==========================================

function showPage(page) {
    const homePage = document.getElementById("home");
    const faqPage = document.getElementById("faq");

    const dashboardHeader = document.getElementById("dashboard");
    const welcomeBanner = document.getElementById("welcomeBanner");

    const cards = document.querySelector(".cards");
    const contentSection = document.querySelector(".content");
    const reportSection = document.getElementById("monthlyReport");
    const calendarSection = document.getElementById("kalender");
    const statisticsSection = document.getElementById("statistik");

    const formPanel = document.getElementById("form-transaksi");
    const historyPanel = document.getElementById("riwayat");

    const validPages = [
        "home",
        "dashboard",
        "form-transaksi",
        "riwayat",
        "kalender",
        "statistik",
        "faq"
    ];

    if (!validPages.includes(page)) {
        page = "home";
    }

    [
        homePage,
        faqPage,
        dashboardHeader,
        welcomeBanner,
        cards,
        contentSection,
        reportSection,
        calendarSection,
        statisticsSection
    ].forEach(element => {
        if (element) element.classList.add("hidden");
    });

    if (formPanel) formPanel.classList.add("hidden");
    if (historyPanel) historyPanel.classList.add("hidden");

    if (contentSection) {
        contentSection.style.gridTemplateColumns = "1fr";
    }

    switch (page) {
        case "home":
            if (homePage) homePage.classList.remove("hidden");
            break;

        case "dashboard":
            if (dashboardHeader) dashboardHeader.classList.remove("hidden");
            if (welcomeBanner) welcomeBanner.classList.remove("hidden");
            if (cards) cards.classList.remove("hidden");
            if (reportSection) reportSection.classList.remove("hidden");
            break;

        case "form-transaksi":
            if (contentSection) contentSection.classList.remove("hidden");
            if (formPanel) formPanel.classList.remove("hidden");
            break;

        case "riwayat":
            if (contentSection) contentSection.classList.remove("hidden");
            if (historyPanel) historyPanel.classList.remove("hidden");
            break;

        case "kalender":
            if (calendarSection) calendarSection.classList.remove("hidden");
            break;

        case "statistik":
            if (statisticsSection) statisticsSection.classList.remove("hidden");
            renderStatistics();
            break;

        case "faq":
            if (faqPage) faqPage.classList.remove("hidden");
            break;
    }

    document.querySelectorAll(".menu a").forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${page}`
        );
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

document.querySelectorAll(".menu a").forEach(link => {
    link.addEventListener("click", function(event) {
        const href = this.getAttribute("href");

        if (!href || !href.startsWith("#")) return;

        event.preventDefault();
        showPage(href.slice(1));
    });
});


// ==========================================
// 23. PENCARIAN FAQ
// ==========================================

function initializeFAQSearch() {
    const searchInput = document.getElementById("faqSearch");
    const noResult = document.getElementById("faqNoResult");

    if (!searchInput) return;

    const faqItems = Array.from(document.querySelectorAll(".faq-item"));
    const faqCategories = Array.from(document.querySelectorAll(".faq-category"));

    function filterFAQ() {
        const keyword = searchInput.value.trim().toLowerCase();
        let totalVisible = 0;

        faqItems.forEach(item => {
            const content = item.textContent.toLowerCase();
            const isMatch = content.includes(keyword);

            item.classList.toggle("hidden", !isMatch);

            if (isMatch) totalVisible++;
        });

        faqCategories.forEach(category => {
            const categoryItems = category.querySelectorAll(".faq-item");

            const hasVisibleItem = Array.from(categoryItems).some(item =>
                !item.classList.contains("hidden")
            );

            category.classList.toggle(
                "hidden",
                keyword !== "" && !hasVisibleItem
            );
        });

        if (noResult) {
            noResult.classList.toggle(
                "hidden",
                keyword === "" || totalVisible > 0
            );
        }
    }

    searchInput.addEventListener("input", filterFAQ);
    filterFAQ();
}


// ==========================================
// 24. THEME MODE - STYLE
// ==========================================

function installThemeStyles() {
    if (document.getElementById("myMoneyThemeStyles")) return;

    const style = document.createElement("style");
    style.id = "myMoneyThemeStyles";

    style.textContent = `
        :root {
            color-scheme: light;
            --mm-bg: #f5f7f6;
            --mm-surface: #ffffff;
            --mm-secondary: #f0f3f2;
            --mm-text: #26332e;
            --mm-muted: #737d78;
            --mm-border: #e0e6e2;
            --mm-input: #ffffff;
            --mm-hover: #edf3ef;
        }

        html[data-theme="dark"] {
            color-scheme: dark;
            --mm-bg: #111714;
            --mm-surface: #1b2420;
            --mm-secondary: #25312b;
            --mm-text: #edf5ef;
            --mm-muted: #a3b1a8;
            --mm-border: #35443b;
            --mm-input: #202c25;
            --mm-hover: #2c3a32;
        }

        html[data-theme="dark"],
        html[data-theme="dark"] body {
            background: var(--mm-bg) !important;
            color: var(--mm-text) !important;
        }

        html[data-theme="dark"] .container,
        html[data-theme="dark"] main,
        html[data-theme="dark"] .content,
        html[data-theme="dark"] .cards,
        html[data-theme="dark"] .card,
        html[data-theme="dark"] .stat-card,
        html[data-theme="dark"] .summary-card,
        html[data-theme="dark"] .report-card,
        html[data-theme="dark"] .calendar-container,
        html[data-theme="dark"] .planning-item,
        html[data-theme="dark"] .table-container,
        html[data-theme="dark"] .sidebar,
        html[data-theme="dark"] nav,
        html[data-theme="dark"] .menu {
            background-color: var(--mm-surface);
            color: var(--mm-text);
            border-color: var(--mm-border);
        }

        html[data-theme="dark"] h1,
        html[data-theme="dark"] h2,
        html[data-theme="dark"] h3,
        html[data-theme="dark"] h4,
        html[data-theme="dark"] p,
        html[data-theme="dark"] label,
        html[data-theme="dark"] td,
        html[data-theme="dark"] th {
            color: var(--mm-text);
        }

        html[data-theme="dark"] small {
            color: var(--mm-muted);
        }

        html[data-theme="dark"] .menu a {
            color: var(--mm-muted);
        }

        html[data-theme="dark"] .menu a:hover,
        html[data-theme="dark"] .menu a.active {
            background: var(--mm-hover);
            color: #43c58b;
        }

        html[data-theme="dark"] table,
        html[data-theme="dark"] thead,
        html[data-theme="dark"] th {
            background-color: var(--mm-secondary);
            color: var(--mm-text);
            border-color: var(--mm-border);
        }

        html[data-theme="dark"] td {
            border-color: var(--mm-border);
        }

        html[data-theme="dark"] tbody tr:hover {
            background-color: var(--mm-hover);
        }

        html[data-theme="dark"] input,
        html[data-theme="dark"] select,
        html[data-theme="dark"] textarea {
            background-color: var(--mm-input);
            color: var(--mm-text);
            border-color: var(--mm-border);
        }

        html[data-theme="dark"] input::placeholder,
        html[data-theme="dark"] textarea::placeholder {
            color: var(--mm-muted);
        }

        html[data-theme="dark"] .calendar-day {
            background-color: var(--mm-surface);
            color: var(--mm-text);
            border-color: var(--mm-border);
        }

        html[data-theme="dark"] .calendar-day:hover {
            background-color: var(--mm-hover);
        }

        html[data-theme="dark"] .calendar-day.selected {
            background-color: #174d37;
            border-color: #43c58b;
        }

        html[data-theme="dark"] .calendar-day.today {
            border-color: #43c58b;
        }

        html[data-theme="dark"] .mymoney-modal,
        html[data-theme="dark"] .myMoney-toast {
            background-color: var(--mm-surface);
            color: var(--mm-text);
        }

        html[data-theme="dark"] .mymoney-modal-title {
            color: var(--mm-text);
        }

        html[data-theme="dark"] .mymoney-modal-message {
            color: var(--mm-muted);
        }

        html[data-theme="dark"] .mymoney-modal-cancel {
            background-color: var(--mm-secondary);
            color: var(--mm-text);
        }

        .welcome-banner {
            background: linear-gradient(120deg, #123f36, #16865e) !important;
        }

        .mymoney-theme-control {
            position: fixed;
            right: 22px;
            bottom: 22px;
            z-index: 99990;
            display: flex;
            align-items: center;
            gap: 9px;
            padding: 10px 13px;
            border: 1px solid var(--mm-border);
            border-radius: 14px;
            background: var(--mm-surface);
            color: var(--mm-text);
            box-shadow: 0 4px 18px rgba(0,0,0,.12);
        }

        .mymoney-theme-control label {
            font-size: 12px;
            font-weight: 650;
            color: var(--mm-text);
        }

        .mymoney-theme-control select {
            max-width: 125px;
            padding: 7px 9px;
            border: 1px solid var(--mm-border);
            border-radius: 8px;
            background: var(--mm-input);
            color: var(--mm-text);
            font-size: 12px;
            cursor: pointer;
        }

        @media (max-width: 600px) {
            .mymoney-theme-control {
                right: 12px;
                bottom: 12px;
            }

            .mymoney-theme-control label {
                display: none;
            }
        }
    `;

    document.head.appendChild(style);
}


// ==========================================
// 25. MENGAMBIL PENGATURAN TEMA
// ==========================================

function getSavedTheme() {
    try {
        const theme = localStorage.getItem(THEME_KEY);

        return ["light", "dark", "system"].includes(theme)
            ? theme
            : "light";
    } catch (error) {
        return "light";
    }
}


// ==========================================
// 26. MENERAPKAN TEMA
// ==========================================

function applyTheme(theme) {
    if (!["light", "dark", "system"].includes(theme)) {
        theme = "light";
    }

    let activeTheme = theme;

    if (theme === "system") {
        activeTheme = window.matchMedia &&
            window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    }

    document.documentElement.setAttribute("data-theme", activeTheme);

    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
        console.error("Gagal menyimpan tema:", error);
    }

    const selector = document.getElementById("myMoneyThemeSelect");

    if (selector) selector.value = theme;

    // Perbarui warna grafik ketika tema berubah.
    if (typeof Chart !== "undefined") {
        renderStatistics();
    }
}


// ==========================================
// 27. MEMBUAT PILIHAN TEMA
// ==========================================

function createThemeSelector() {
    if (document.getElementById("myMoneyThemeControl")) return;

    const container = document.createElement("div");
    container.id = "myMoneyThemeControl";
    container.className = "mymoney-theme-control";

    const label = document.createElement("label");
    label.htmlFor = "myMoneyThemeSelect";
    label.textContent = "Tampilan";

    const select = document.createElement("select");
    select.id = "myMoneyThemeSelect";
    select.setAttribute("aria-label", "Pilih tema website");

    const options = [
        { value: "light", text: "☀️ Terang" },
        { value: "dark", text: "🌙 Malam" },
        { value: "system", text: "🖥️ Sistem" }
    ];

    options.forEach(option => {
        const item = document.createElement("option");
        item.value = option.value;
        item.textContent = option.text;
        select.appendChild(item);
    });

    select.value = getSavedTheme();

    select.addEventListener("change", function() {
        applyTheme(this.value);

        const messages = {
            light: "Tema terang berhasil diaktifkan.",
            dark: "Tema malam berhasil diaktifkan.",
            system: "Tema mengikuti pengaturan sistem."
        };

        showToast(messages[this.value], "success");
    });

    container.append(label, select);
    document.body.appendChild(container);
}


// ==========================================
// 28. MENGIKUTI TEMA WINDOWS / SISTEM
// ==========================================

function listenToSystemTheme() {
    if (!window.matchMedia) return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    function updateTheme() {
        if (getSavedTheme() === "system") {
            applyTheme("system");
        }
    }

    if (media.addEventListener) {
        media.addEventListener("change", updateTheme);
    } else if (media.addListener) {
        media.addListener(updateTheme);
    }
}


// ==========================================
// 29. INISIALISASI WEBSITE
// ==========================================

installMyMoneyStyles();
installThemeStyles();

applyTheme(getSavedTheme());

createWelcomeBanner();
createToastContainer();
createThemeSelector();
listenToSystemTheme();

updateDashboard();
initializeFAQSearch();

showPage("home");

console.log("MyMoney berhasil dijalankan!");
console.log("MyMoney Navigation berhasil dijalankan!");
console.log("MyMoney FAQ Search berhasil dijalankan!");
console.log("MyMoney Theme Mode berhasil dijalankan!");
console.log("MyMoney Statistics berhasil dijalankan!");
