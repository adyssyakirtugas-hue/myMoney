// ==========================================
// MYMONEY - FINANCIAL MANAGEMENT
// FINAL V13.2 (PROJECTION TRANSPARENCY + CONSERVATIVE ASSUMPTIONS + BURN RATE SYNC)
// HOME + DASHBOARD + TRANSAKSI + KALENDER
// STATISTIK + FLOATING AI + FAQ SEARCH
// TOAST + CONFIRMATION + LIGHT/DARK/SYSTEM
// NAVIGATION DRAWER
// ==========================================


// ==========================================
// 1. KONFIGURASI DAN PENYIMPANAN DATA
// ==========================================

const TRANSACTION_KEY = "myMoneyTransactions";
const PLANNING_KEY = "myMoneyPlans";
const THEME_KEY = "myMoneyTheme";

function loadStorage(key) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return [];
        const data = JSON.parse(raw);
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

function toSafeNumber(value) {
    const num = Number(value);
    return Number.isFinite(num) ? num : 0;
}

function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(Math.round(toSafeNumber(amount)));
}

function formatCompactDate(dateString) {
    if (!dateString) return "-";
    const parsed = parseLocalDate(dateString);
    if (!parsed) return String(dateString);

    return parsed.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function formatCompactRupiah(amount) {
    const formatted = new Intl.NumberFormat("id-ID", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(Math.abs(Math.round(toSafeNumber(amount))));

    return `Rp${formatted}`;
}

function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getMonthKey(date) {
    return typeof date === "string" ? date.slice(0, 7) : "";
}

function formatDate(dateString) {
    if (!dateString) return "-";
    const parsed = parseLocalDate(dateString);
    if (!parsed) return String(dateString);

    return parsed.toLocaleDateString("id-ID", {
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
    if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(String(dateString))) {
        return null;
    }

    const [year, month, day] = String(dateString).split("-").map(Number);
    const date = new Date(year, month - 1, day);

    if (
        Number.isNaN(date.getTime()) ||
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return date;
}

function addDays(date, amount) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

function addMonths(date, amount) {
    return new Date(date.getFullYear(), date.getMonth() + amount, 1);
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

        .toast-icon { flex-shrink: 0; font-size: 21px; }
        .toast-message { flex: 1; font-weight: 550; }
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

        .mymoney-modal-cancel { background: #edf0ef; color: #444444; }
        .mymoney-modal-cancel:hover { background: #dfe4e2; }
        .mymoney-modal-confirm { background: #d94d4d; color: #ffffff; }
        .mymoney-modal-confirm:hover { background: #bd3838; }
        .mymoney-modal-confirm.success { background: #16865e; }
        .mymoney-modal-confirm.success:hover { background: #116d4b; }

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
            .welcome-banner { padding: 22px 19px; border-radius: 16px; }
            .welcome-icon { width: 55px; height: 55px; font-size: 28px; border-radius: 16px; }
            .welcome-description { font-size: 12px; }
            .toast-container { top: 12px; right: 12px; width: calc(100vw - 24px); }
            .mymoney-modal { padding: 23px 19px; }
            .mymoney-modal-actions { flex-direction: column-reverse; }
            .mymoney-modal-actions button { width: 100%; }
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
    const icons = { success: "✓", error: "✕", warning: "⚠", info: "ⓘ" };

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
            const currentContainer = document.getElementById("toastContainer");
            if (currentContainer && currentContainer.children.length === 0) {
                currentContainer.remove();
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

        const icon = createElement("div", "mymoney-modal-icon", type === "success" ? "💰" : "🗑️");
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
    if (!dashboardHeader || !dashboardHeader.parentElement) return;

    const hour = new Date().getHours();
    let greeting = "Selamat datang";
    let emoji = "👋";

    if (hour >= 5 && hour < 11) { greeting = "Selamat pagi"; emoji = "🌤️"; }
    else if (hour >= 11 && hour < 15) { greeting = "Selamat siang"; emoji = "☀️"; }
    else if (hour >= 15 && hour < 18) { greeting = "Selamat sore"; emoji = "🌇"; }
    else { greeting = "Selamat malam"; emoji = "🌙"; }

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
        item.date && String(item.date).startsWith(selectedMonth)
    );

    const income = monthlyTransactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + toSafeNumber(item.amount), 0);

    const expense = monthlyTransactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + toSafeNumber(item.amount), 0);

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

    if (incomePercentage) incomePercentage.textContent = `${total ? Math.round((income / total) * 100) : 0}%`;
    if (expensePercentage) expensePercentage.textContent = `${total ? Math.round((expense / total) * 100) : 0}%`;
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
        .reduce((total, item) => total + toSafeNumber(item.amount), 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + toSafeNumber(item.amount), 0);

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
    renderAiProjection();
}

function renderTransactionHistory() {
    const transactionList = document.getElementById("transactionList");
    if (!transactionList) return;

    transactionList.replaceChildren();

    const headerRow = transactionList.closest("table")?.querySelector("thead tr");
    const columnCount = headerRow ? headerRow.querySelectorAll("th").length : 4;

    const sortedTransactions = [...transactions].sort((a, b) =>
        String(b.date || "").localeCompare(String(a.date || "")) ||
        toSafeNumber(b.id) - toSafeNumber(a.id)
    );

    if (sortedTransactions.length === 0) {
        const row = document.createElement("tr");
        const cell = createElement("td", "empty", "Belum ada transaksi.");
        cell.colSpan = Math.max(columnCount, 1);
        row.appendChild(cell);
        transactionList.appendChild(row);
        return;
    }

    sortedTransactions.forEach(item => {
        const row = document.createElement("tr");
        const isIncome = item.type === "income";

        const dateCell = createElement("td", "tx-date", formatCompactDate(item.date));
        const informationCell = createElement("td", "tx-info");
        informationCell.appendChild(
            createElement("strong", "tx-title", item.description || item.category || "Transaksi")
        );
        informationCell.appendChild(
            createElement("small", "tx-meta", item.category || (isIncome ? "Pemasukan" : "Pengeluaran"))
        );

        const amountCell = createElement(
            "td",
            `tx-amount ${isIncome ? "text-income" : "text-expense"}`,
            `${isIncome ? "+" : "-"}${formatCompactRupiah(item.amount)}`
        );

        const deleteButton = createElement("button", "delete-btn", "Hapus");
        deleteButton.type = "button";
        deleteButton.addEventListener("click", () => deleteTransaction(item.id));

        const actionCell = createElement("td", "tx-action");
        actionCell.appendChild(deleteButton);

        row.append(dateCell, informationCell, amountCell, actionCell);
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
            !parseLocalDate(date) ||
            !category ||
            !description ||
            !Number.isFinite(amount) ||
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
                id: Date.now() + Math.floor(Math.random() * 1000),
                type,
                date,
                category,
                amount: Math.round(amount),
                description
            };

            transactions.push(newTransaction);
            if (!saveTransactions()) {
                transactions.pop();
                return;
            }

            clearAiSimulationOffset();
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

    const relatedPlan = plans.find(plan => String(plan.transactionId) === String(id));
    transactions = transactions.filter(item => String(item.id) !== String(id));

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

    clearAiSimulationOffset();
    updateDashboard();
    showToast("Transaksi berhasil dihapus!", "success");
}


// ==========================================
// 12. EXPORT LAPORAN EXCEL (.XLS XML RAPI)
// ==========================================

function escapeXmlValue(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function sanitizeFileSegment(value) {
    return String(value || "Semua_Periode")
        .replace(/[^a-zA-Z0-9_-]+/g, "_")
        .replace(/^_+|_+$/g, "") || "Semua_Periode";
}

function getExportTransactions() {
    const selectedMonth = document.getElementById("reportMonth")?.value || "";
    const filtered = selectedMonth
        ? transactions.filter(item => item.date && String(item.date).startsWith(selectedMonth))
        : [...transactions];

    const source = filtered.length > 0 ? filtered : [...transactions];
    const sorted = source.sort((a, b) =>
        String(b.date || "").localeCompare(String(a.date || "")) ||
        toSafeNumber(b.id) - toSafeNumber(a.id)
    );

    return {
        rows: sorted,
        periodLabel: filtered.length > 0 && selectedMonth ? selectedMonth : "Semua Periode"
    };
}

function buildExcelReportXml(rows, periodLabel) {
    const totalIncome = rows
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + Math.abs(toSafeNumber(item.amount)), 0);

    const totalExpense = rows
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + Math.abs(toSafeNumber(item.amount)), 0);

    const netBalance = totalIncome - totalExpense;

    const txRowsXml = rows.length
        ? rows.map((item, idx) => {
            const isIncome = item.type === "income";
            const jenisLabel = isIncome ? "Pemasukan" : "Pengeluaran";
            const signedAmount = isIncome
                ? Math.abs(toSafeNumber(item.amount))
                : -Math.abs(toSafeNumber(item.amount));
            const zebra = idx % 2 === 1 ? "Zebra" : "";

            return `
      <Row ss:Height="22">
        <Cell ss:StyleID="sDate${zebra}"><Data ss:Type="String">${escapeXmlValue(item.date || "-")}</Data></Cell>
        <Cell ss:StyleID="${isIncome ? "sIncome" : "sExpense"}${zebra}"><Data ss:Type="String">${jenisLabel}</Data></Cell>
        <Cell ss:StyleID="sCell${zebra}"><Data ss:Type="String">${escapeXmlValue(item.category || "-")}</Data></Cell>
        <Cell ss:StyleID="${isIncome ? "sAmtIncome" : "sAmtExpense"}${zebra}"><Data ss:Type="Number">${signedAmount}</Data></Cell>
        <Cell ss:StyleID="sDesc${zebra}"><Data ss:Type="String">${escapeXmlValue(item.description || "-")}</Data></Cell>
      </Row>`;
        }).join("")
        : `
      <Row ss:Height="26">
        <Cell ss:StyleID="sEmpty" ss:MergeAcross="4"><Data ss:Type="String">Belum ada transaksi untuk diekspor.</Data></Cell>
      </Row>`;

    const summaryRowsXml = rows.length
        ? `
      <Row ss:Height="22">
        <Cell ss:StyleID="sSubLabel" ss:MergeAcross="2"><Data ss:Type="String">TOTAL PEMASUKAN</Data></Cell>
        <Cell ss:StyleID="sSubIncome"><Data ss:Type="Number">${totalIncome}</Data></Cell>
        <Cell ss:StyleID="sSubLabel"><Data ss:Type="String"></Data></Cell>
      </Row>
      <Row ss:Height="22">
        <Cell ss:StyleID="sSubLabel" ss:MergeAcross="2"><Data ss:Type="String">TOTAL PENGELUARAN (TERCATAT)</Data></Cell>
        <Cell ss:StyleID="sSubExpense"><Data ss:Type="Number">${-totalExpense}</Data></Cell>
        <Cell ss:StyleID="sSubLabel"><Data ss:Type="String"></Data></Cell>
      </Row>
      <Row ss:Height="25">
        <Cell ss:StyleID="sTotalLabel" ss:MergeAcross="2"><Data ss:Type="String">SALDO BERSIH (NET)</Data></Cell>
        <Cell ss:StyleID="sTotalNum"><Data ss:Type="Number">${netBalance}</Data></Cell>
        <Cell ss:StyleID="sTotalLabel"><Data ss:Type="String"></Data></Cell>
      </Row>`
        : "";

    return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Alignment ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#1E293B"/>
    </Style>
    <Style ss:ID="sTitle">
      <Font ss:FontName="Calibri" ss:Size="15" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#0F3546" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Left" ss:Vertical="Center" ss:Indent="1"/>
    </Style>
    <Style ss:ID="sMetaLbl">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#334155"/>
      <Interior ss:Color="#E2E8F0" ss:Pattern="Solid"/>
      <Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders>
    </Style>
    <Style ss:ID="sMetaVal">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#0F172A"/>
      <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
      <Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders>
    </Style>
    <Style ss:ID="sMetaPos">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#0F766E"/>
      <Interior ss:Color="#F0FDF4" ss:Pattern="Solid"/>
      <NumberFormat ss:Format="&quot;Rp&quot;#,##0;&quot;Rp&quot;-#,##0;&quot;Rp&quot;0"/>
      <Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders>
    </Style>
    <Style ss:ID="sMetaNeg">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#B91C1C"/>
      <Interior ss:Color="#FEF2F2" ss:Pattern="Solid"/>
      <NumberFormat ss:Format="&quot;Rp&quot;#,##0;&quot;Rp&quot;-#,##0;&quot;Rp&quot;0"/>
      <Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders>
    </Style>
    <Style ss:ID="sHeader">
      <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#134E4A" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#0F3546"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#2DD4BF"/>
      </Borders>
    </Style>
    <Style ss:ID="sDate"><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sDateZebra"><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sCell"><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sCellZebra"><Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sDesc"><Alignment ss:Vertical="Center" ss:WrapText="1"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sDescZebra"><Alignment ss:Vertical="Center" ss:WrapText="1"/><Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sIncome"><Font ss:FontName="Calibri" ss:Size="10.5" ss:Bold="1" ss:Color="#0F766E"/><Interior ss:Color="#ECFDF5" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sIncomeZebra"><Font ss:FontName="Calibri" ss:Size="10.5" ss:Bold="1" ss:Color="#0F766E"/><Interior ss:Color="#D1FAE5" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sExpense"><Font ss:FontName="Calibri" ss:Size="10.5" ss:Bold="1" ss:Color="#B91C1C"/><Interior ss:Color="#FEF2F2" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sExpenseZebra"><Font ss:FontName="Calibri" ss:Size="10.5" ss:Bold="1" ss:Color="#B91C1C"/><Interior ss:Color="#FEE2E2" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sAmtIncome"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#0F766E"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="&quot;Rp&quot;#,##0;&quot;Rp&quot;-#,##0;&quot;Rp&quot;0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sAmtIncomeZebra"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#0F766E"/><Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="&quot;Rp&quot;#,##0;&quot;Rp&quot;-#,##0;&quot;Rp&quot;0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sAmtExpense"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#B91C1C"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="&quot;Rp&quot;#,##0;&quot;Rp&quot;-#,##0;&quot;Rp&quot;0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sAmtExpenseZebra"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#B91C1C"/><Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="&quot;Rp&quot;#,##0;&quot;Rp&quot;-#,##0;&quot;Rp&quot;0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="sSubLabel"><Font ss:FontName="Calibri" ss:Size="10.5" ss:Bold="1" ss:Color="#334155"/><Interior ss:Color="#F1F5F9" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
    <Style ss:ID="sSubIncome"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#0F766E"/><Interior ss:Color="#ECFDF5" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="&quot;Rp&quot;#,##0;&quot;Rp&quot;-#,##0;&quot;Rp&quot;0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
    <Style ss:ID="sSubExpense"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#B91C1C"/><Interior ss:Color="#FEF2F2" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="&quot;Rp&quot;#,##0;&quot;Rp&quot;-#,##0;&quot;Rp&quot;0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
    <Style ss:ID="sTotalLabel"><Font ss:FontName="Calibri" ss:Size="11.5" ss:Bold="1" ss:Color="#0F2438"/><Interior ss:Color="#CBD5E1" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><Borders><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#0F3546"/></Borders></Style>
    <Style ss:ID="sTotalNum"><Font ss:FontName="Calibri" ss:Size="11.5" ss:Bold="1" ss:Color="#0F2438"/><Interior ss:Color="#CBD5E1" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="&quot;Rp&quot;#,##0;&quot;Rp&quot;-#,##0;&quot;Rp&quot;0"/><Borders><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#0F3546"/></Borders></Style>
    <Style ss:ID="sEmpty"><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Font ss:FontName="Calibri" ss:Size="11" ss:Italic="1" ss:Color="#64748B"/></Style>
  </Styles>
  <Worksheet ss:Name="Laporan MyMoney">
    <Table>
      <Column ss:Width="105"/><Column ss:Width="120"/><Column ss:Width="185"/><Column ss:Width="145"/><Column ss:Width="275"/>
      <Row ss:Height="32"><Cell ss:StyleID="sTitle" ss:MergeAcross="4"><Data ss:Type="String">LAPORAN KEUANGAN MYMONEY</Data></Cell></Row>
      <Row ss:Height="22">
        <Cell ss:StyleID="sMetaLbl"><Data ss:Type="String">Periode</Data></Cell>
        <Cell ss:StyleID="sMetaVal" ss:MergeAcross="1"><Data ss:Type="String">${escapeXmlValue(periodLabel)}</Data></Cell>
        <Cell ss:StyleID="sMetaLbl"><Data ss:Type="String">Jumlah Data</Data></Cell>
        <Cell ss:StyleID="sMetaVal"><Data ss:Type="Number">${rows.length}</Data></Cell>
      </Row>
      <Row ss:Height="22">
        <Cell ss:StyleID="sMetaLbl"><Data ss:Type="String">Pemasukan</Data></Cell>
        <Cell ss:StyleID="sMetaPos"><Data ss:Type="Number">${totalIncome}</Data></Cell>
        <Cell ss:StyleID="sMetaLbl"><Data ss:Type="String">Pengeluaran</Data></Cell>
        <Cell ss:StyleID="sMetaNeg" ss:MergeAcross="1"><Data ss:Type="Number">${-totalExpense}</Data></Cell>
      </Row>
      <Row ss:Height="22">
        <Cell ss:StyleID="sMetaLbl"><Data ss:Type="String">Saldo Bersih</Data></Cell>
        <Cell ss:StyleID="${netBalance >= 0 ? "sMetaPos" : "sMetaNeg"}" ss:MergeAcross="3"><Data ss:Type="Number">${netBalance}</Data></Cell>
      </Row>
      <Row ss:Height="12"/>
      <Row ss:Height="26">
        <Cell ss:StyleID="sHeader"><Data ss:Type="String">Tanggal</Data></Cell>
        <Cell ss:StyleID="sHeader"><Data ss:Type="String">Jenis</Data></Cell>
        <Cell ss:StyleID="sHeader"><Data ss:Type="String">Kategori</Data></Cell>
        <Cell ss:StyleID="sHeader"><Data ss:Type="String">Nominal</Data></Cell>
        <Cell ss:StyleID="sHeader"><Data ss:Type="String">Keterangan</Data></Cell>
      </Row>
      ${txRowsXml}
      ${summaryRowsXml}
    </Table>
  </Worksheet>
</Workbook>`;
}

const exportButton = document.getElementById("exportCSV");
if (exportButton) {
    exportButton.addEventListener("click", function() {
        if (transactions.length === 0) {
            showToast("Belum ada transaksi untuk diekspor.", "warning");
            return;
        }

        const { rows, periodLabel } = getExportTransactions();
        const xmlContent = buildExcelReportXml(rows, periodLabel);
        const blob = new Blob(["\uFEFF" + xmlContent], { type: "application/vnd.ms-excel;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const safePeriod = sanitizeFileSegment(periodLabel);

        link.href = url;
        link.download = `Laporan_MyMoney_${safePeriod}.xls`;
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast(`Laporan Excel (${periodLabel}) berhasil diekspor.`, "success");
    });
}


// ==========================================
// 13–20. KALENDER & RENCANA KEUANGAN
// ==========================================

let calendarDate = new Date();
let selectedDate = getLocalDate();

const calendarDays = document.getElementById("calendarDays");
const calendarMonth = document.getElementById("calendarMonth");
const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");
const planningForm = document.getElementById("planningForm");
const planningList = document.getElementById("planningList");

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
        const dailyPlans = plans.filter(plan => plan.date === cellDate && plan.status !== "paid");
        const dailyTransactions = transactions.filter(tx => tx.date === cellDate);

        const dailyEvents = [
            ...dailyPlans.map(plan => ({ name: plan.name, type: plan.type, source: "plan" })),
            ...dailyTransactions.map(tx => ({ name: tx.description || tx.category, type: tx.type, source: "transaction" }))
        ];

        dailyEvents.slice(0, 2).forEach(event => {
            const eventText = event.source === "plan" ? `Rencana: ${event.name}` : `Aktual: ${event.name}`;
            eventsContainer.appendChild(createElement("span", `event-dot ${event.type}`, eventText));
        });

        if (dailyEvents.length > 2) {
            eventsContainer.appendChild(createElement("span", "event-dot", `+${dailyEvents.length - 2} lainnya`));
        }

        dayButton.appendChild(eventsContainer);
        dayButton.addEventListener("click", () => {
            selectedDate = cellDate;
            calendarDate = new Date(Number(cellDate.slice(0, 4)), Number(cellDate.slice(5, 7)) - 1, 1);
            renderCalendar();
            renderSelectedDate();
        });

        calendarDays.appendChild(dayButton);
    }

    renderCalendarSummary();
}

function renderCalendarSummary() {
    const monthKey = `${calendarDate.getFullYear()}-${String(calendarDate.getMonth() + 1).padStart(2, "0")}`;
    const monthlyPlans = plans.filter(plan => plan.date && plan.date.startsWith(monthKey) && plan.status !== "paid");

    const income = monthlyPlans.filter(p => p.type === "income").reduce((t, p) => t + toSafeNumber(p.amount), 0);
    const expense = monthlyPlans.filter(p => p.type === "expense").reduce((t, p) => t + toSafeNumber(p.amount), 0);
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

    const dailyPlans = plans.filter(plan => plan.date === selectedDate && plan.status !== "paid");
    const dailyTransactions = transactions.filter(tx => tx.date === selectedDate);

    const dailyIncome = dailyTransactions.filter(i => i.type === "income").reduce((t, i) => t + toSafeNumber(i.amount), 0);
    const dailyExpense = dailyTransactions.filter(i => i.type === "expense").reduce((t, i) => t + toSafeNumber(i.amount), 0);

    const dailyIncomeElement = document.getElementById("dailyIncome");
    const dailyExpenseElement = document.getElementById("dailyExpense");
    const dailyBalanceElement = document.getElementById("dailyBalance");

    if (dailyIncomeElement) dailyIncomeElement.textContent = formatRupiah(dailyIncome);
    if (dailyExpenseElement) dailyExpenseElement.textContent = formatRupiah(dailyExpense);
    if (dailyBalanceElement) dailyBalanceElement.textContent = formatRupiah(dailyIncome - dailyExpense);

    if (dailyPlans.length === 0 && dailyTransactions.length === 0) {
        planningList.appendChild(createElement("p", "", "Belum ada rencana atau transaksi pada tanggal ini."));
        return;
    }

    dailyPlans.forEach(plan => {
        const item = createElement("div", "planning-item");
        const information = createElement("div");

        information.appendChild(createElement("h4", "", plan.name));
        information.appendChild(
            createElement("p", "", `Rencana ${plan.type === "income" ? "Pemasukan" : "Pengeluaran"} • ${plan.category || "-"}`)
        );
        if (plan.note) information.appendChild(createElement("p", "", plan.note));
        information.appendChild(createElement("span", "planning-status", "Belum direalisasikan"));

        const actionArea = createElement("div");
        actionArea.appendChild(createElement("div", `planning-amount ${plan.type}`, formatRupiah(plan.amount)));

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

    dailyTransactions.forEach(tx => {
        const item = createElement("div", "planning-item");
        const information = createElement("div");

        information.appendChild(createElement("h4", "", tx.description || tx.category || "Transaksi"));
        information.appendChild(
            createElement("p", "", `Transaksi Aktual • ${tx.type === "income" ? "Pemasukan" : "Pengeluaran"} • ${tx.category || "-"}`)
        );
        information.appendChild(createElement("span", "planning-status paid", "Sudah terjadi"));

        const amountArea = createElement("div");
        amountArea.appendChild(createElement("div", `planning-amount ${tx.type}`, formatRupiah(tx.amount)));

        item.append(information, amountArea);
        planningList.appendChild(item);
    });
}

if (planningForm) {
    planningForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const type = document.getElementById("planningType")?.value;
        const name = document.getElementById("planningName")?.value.trim();
        const category = document.getElementById("planningCategory")?.value.trim();
        const amount = Number(document.getElementById("planningAmount")?.value);
        const note = document.getElementById("planningNote")?.value.trim();

        if (
            !parseLocalDate(selectedDate) ||
            !name ||
            !category ||
            !Number.isFinite(amount) ||
            amount <= 0 ||
            !["income", "expense"].includes(type)
        ) {
            showToast("Mohon isi data rencana dengan benar.", "warning");
            return;
        }

        const newPlan = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            type,
            date: selectedDate,
            name,
            category,
            amount: Math.round(amount),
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
        renderAiProjection();
        showToast("Rencana keuangan berhasil disimpan!", "success");
    });
}

async function realizePlan(id) {
    const plan = plans.find(item => String(item.id) === String(id));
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
        id: Date.now() + Math.floor(Math.random() * 1000),
        type: plan.type,
        date: plan.date,
        category: plan.category,
        amount: toSafeNumber(plan.amount),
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

    clearAiSimulationOffset();
    updateDashboard();
    showToast("Rencana berhasil direalisasikan dan masuk ke riwayat transaksi!", "success");
}

async function deletePlan(id) {
    const plan = plans.find(item => String(item.id) === String(id));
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
    plans = plans.filter(item => String(item.id) !== String(id));

    if (!savePlans()) {
        plans = previousPlans;
        return;
    }

    renderCalendar();
    renderSelectedDate();
    renderAiProjection();
    showToast("Rencana berhasil dihapus!", "success");
}

if (prevMonthButton) {
    prevMonthButton.addEventListener("click", () => {
        calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
        renderCalendar();
    });
}

if (nextMonthButton) {
    nextMonthButton.addEventListener("click", () => {
        calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
        renderCalendar();
    });
}


// ==========================================
// 21. STATISTIK KEUANGAN
// ==========================================

let cashflowTrendChart = null;
let incomeExpenseChart = null;
const statisticsPeriod = document.getElementById("statisticsPeriod");

function getStatisticsRange(period) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let startDate;
    const endDate = startOfToday;
    let groupBy = "day";

    switch (period) {
        case "daily":
            startDate = new Date(startOfToday);
            groupBy = "day";
            break;
        case "weekly":
            startDate = addDays(startOfToday, -6);
            groupBy = "day";
            break;
        case "monthly":
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            groupBy = "day";
            break;
        case "3months":
            startDate = new Date(now.getFullYear(), now.getMonth() - 2, 1);
            groupBy = "month";
            break;
        case "6months":
            startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1);
            groupBy = "month";
            break;
        case "yearly":
            startDate = new Date(now.getFullYear(), 0, 1);
            groupBy = "month";
            break;
        case "all": {
            const validDates = transactions
                .map(item => parseLocalDate(item.date))
                .filter(Boolean)
                .sort((a, b) => a - b);

            startDate = validDates.length
                ? new Date(validDates[0].getFullYear(), validDates[0].getMonth(), 1)
                : new Date(now.getFullYear(), now.getMonth(), 1);
            groupBy = "month";
            break;
        }
        default:
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            groupBy = "day";
    }

    return { startDate, endDate, groupBy };
}

function getStatisticsGroupKey(date, groupBy) {
    if (groupBy === "month") {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    }
    return getLocalDate(date);
}

function getStatisticsLabel(key, groupBy) {
    if (groupBy === "month") {
        const [year, month] = key.split("-").map(Number);
        return new Date(year, month - 1, 1).toLocaleDateString("id-ID", { month: "short", year: "numeric" });
    }
    const date = parseLocalDate(key);
    if (!date) return key;
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

function destroyStatisticsCharts() {
    if (cashflowTrendChart) { cashflowTrendChart.destroy(); cashflowTrendChart = null; }
    if (incomeExpenseChart) { incomeExpenseChart.destroy(); incomeExpenseChart = null; }
}

function setStatisticsText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function renderStatistics() {
    const trendCanvas = document.getElementById("cashflowTrendChart");
    const comparisonCanvas = document.getElementById("incomeExpenseChart");
    if (!trendCanvas || !comparisonCanvas) return;

    if (typeof Chart === "undefined") {
        destroyStatisticsCharts();
        setStatisticsText("statisticsCashflowDescription", "Library grafik belum dimuat. Pastikan Chart.js sudah ditambahkan di HTML.");
        return;
    }

    const period = statisticsPeriod?.value || "monthly";
    const { startDate, endDate, groupBy } = getStatisticsRange(period);

    const validTransactions = transactions
        .map(item => ({
            ...item,
            parsedDate: parseLocalDate(item.date),
            numericAmount: toSafeNumber(item.amount)
        }))
        .filter(item => item.parsedDate && item.numericAmount > 0 && ["income", "expense"].includes(item.type));

    const selectedTransactions = validTransactions.filter(item => item.parsedDate >= startDate && item.parsedDate <= endDate);

    const totalIncome = selectedTransactions.filter(i => i.type === "income").reduce((t, i) => t + i.numericAmount, 0);
    const totalExpense = selectedTransactions.filter(i => i.type === "expense").reduce((t, i) => t + i.numericAmount, 0);
    const netBalance = totalIncome - totalExpense;
    const expensePercentage = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;
    const savingPercentage = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;

    setStatisticsText("statisticsIncome", formatRupiah(totalIncome));
    setStatisticsText("statisticsExpense", formatRupiah(totalExpense));
    setStatisticsText("statisticsBalance", formatRupiah(netBalance));
    setStatisticsText("statisticsExpensePercentage", `${expensePercentage.toFixed(1)}%`);
    setStatisticsText("statisticsSavingPercentage", `${savingPercentage.toFixed(1)}%`);

    const emptyState = document.getElementById("statisticsEmpty");
    const hasData = selectedTransactions.length > 0;
    if (emptyState) emptyState.classList.toggle("hidden", hasData);

    const noteElement = document.getElementById("statisticsCashflowDescription");
    if (noteElement) {
        if (!hasData) noteElement.textContent = "Belum ada transaksi pada periode ini. Tambahkan transaksi untuk melihat analisis cashflow.";
        else if (totalIncome === 0 && totalExpense > 0) noteElement.textContent = "Pada periode ini terdapat pengeluaran tanpa pemasukan tercatat.";
        else if (netBalance > 0) noteElement.textContent = `Cashflow positif. Pemasukan lebih besar ${formatRupiah(netBalance)} dibandingkan pengeluaran.`;
        else if (netBalance < 0) noteElement.textContent = `Cashflow negatif. Pengeluaran lebih besar ${formatRupiah(Math.abs(netBalance))} dibandingkan pemasukan.`;
        else noteElement.textContent = "Cashflow seimbang. Total pemasukan sama dengan total pengeluaran.";
    }

    const grouped = new Map();
    selectedTransactions.forEach(item => {
        const key = getStatisticsGroupKey(item.parsedDate, groupBy);
        if (!grouped.has(key)) grouped.set(key, { income: 0, expense: 0 });
        const group = grouped.get(key);
        if (item.type === "income") group.income += item.numericAmount;
        else group.expense += item.numericAmount;
    });

    const keys = [];
    if (groupBy === "month") {
        let cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
        const lastMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
        while (cursor <= lastMonth) {
            keys.push(getStatisticsGroupKey(cursor, "month"));
            cursor = addMonths(cursor, 1);
        }
    } else {
        let cursor = new Date(startDate);
        while (cursor <= endDate) {
            keys.push(getLocalDate(cursor));
            cursor = addDays(cursor, 1);
        }
    }

    let openingBalance = validTransactions
        .filter(item => item.parsedDate < startDate)
        .reduce((total, item) => total + (item.type === "income" ? item.numericAmount : -item.numericAmount), 0);

    const labels = [];
    const incomeData = [];
    const expenseData = [];
    const balanceData = [];

    keys.forEach(key => {
        const group = grouped.get(key) || { income: 0, expense: 0 };
        openingBalance += (group.income - group.expense);
        labels.push(getStatisticsLabel(key, groupBy));
        incomeData.push(group.income);
        expenseData.push(group.expense);
        balanceData.push(openingBalance);
    });

    destroyStatisticsCharts();

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const textColor = isDark ? "#d6e2da" : "#52635a";
    const gridColor = isDark ? "rgba(255,255,255,.10)" : "rgba(0,0,0,.08)";

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: "index" },
        plugins: {
            legend: { display: true, labels: { color: textColor, usePointStyle: true, padding: 18 } },
            tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${formatRupiah(ctx.raw)}` } }
        },
        scales: {
            x: { ticks: { color: textColor, maxRotation: 45, minRotation: 0, autoSkip: true }, grid: { color: gridColor } },
            y: {
                beginAtZero: true,
                ticks: {
                    color: textColor,
                    callback: value => new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(value)
                },
                grid: { color: gridColor }
            }
        }
    };

    cashflowTrendChart = new Chart(trendCanvas, {
        type: "line",
        data: {
            labels,
            datasets: [
                { label: "Pemasukan", data: incomeData, borderColor: "#16865e", backgroundColor: "#16865e", borderWidth: 3, tension: 0.35, fill: false, pointRadius: 6, pointHoverRadius: 10, spanGaps: true },
                { label: "Pengeluaran", data: expenseData, borderColor: "#d94d4d", backgroundColor: "#d94d4d", borderWidth: 3, tension: 0.35, fill: false, pointRadius: 6, pointHoverRadius: 10, spanGaps: true },
                { label: "Saldo Berjalan", data: balanceData, borderColor: "#3987d6", backgroundColor: "#3987d6", borderWidth: 3, tension: 0.35, fill: false, pointRadius: 6, pointHoverRadius: 10, spanGaps: true }
            ]
        },
        options: commonOptions
    });

    incomeExpenseChart = new Chart(comparisonCanvas, {
        type: "bar",
        data: {
            labels,
            datasets: [
                { label: "Pemasukan", data: incomeData, backgroundColor: "rgba(22,134,94,.88)", borderColor: "#16865e", borderWidth: 1, borderRadius: 6, maxBarThickness: 42 },
                { label: "Pengeluaran", data: expenseData, backgroundColor: "rgba(217,77,77,.88)", borderColor: "#d94d4d", borderWidth: 1, borderRadius: 6, maxBarThickness: 42 }
            ]
        },
        options: {
            ...commonOptions,
            scales: {
                ...commonOptions.scales,
                x: { ...commonOptions.scales.x, stacked: false },
                y: { ...commonOptions.scales.y, beginAtZero: true, grace: "5%" }
            }
        }
    });
}

if (statisticsPeriod) {
    statisticsPeriod.addEventListener("change", renderStatistics);
}


// ==========================================
// 22. NAVIGASI MENU WEBSITE & DRAWER
// ==========================================

function setDrawerOpen(open) {
    const sidebar = document.getElementById("mainSidebar") || document.querySelector(".sidebar");
    const backdrop = document.getElementById("drawerBackdrop");
    const toggleBtn = document.getElementById("drawerToggle");
    if (!sidebar) return;

    const isMobile = window.matchMedia("(max-width: 600px)").matches;
    const shouldOpen = Boolean(open && isMobile);

    sidebar.classList.toggle("is-open", shouldOpen);
    document.body.classList.toggle("drawer-open", shouldOpen);

    if (backdrop) {
        backdrop.classList.toggle("is-open", shouldOpen);
        backdrop.setAttribute("aria-hidden", String(!shouldOpen));
    }
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", String(shouldOpen));
}

function syncThemeControlPlacement() {
    const control = document.getElementById("myMoneyThemeControl");
    const mobileSlot = document.getElementById("mobileThemeSlot");
    if (!control) return;

    const isMobile = window.matchMedia("(max-width: 600px)").matches;
    if (isMobile && mobileSlot) {
        if (control.parentElement !== mobileSlot) mobileSlot.appendChild(control);
    } else if (control.parentElement !== document.body) {
        document.body.appendChild(control);
    }
}

function initializeNavigationDrawer() {
    const toggleBtn = document.getElementById("drawerToggle");
    const closeBtn = document.getElementById("drawerClose");
    const backdrop = document.getElementById("drawerBackdrop");

    toggleBtn?.addEventListener("click", () => {
        const sidebar = document.getElementById("mainSidebar") || document.querySelector(".sidebar");
        setDrawerOpen(!sidebar?.classList.contains("is-open"));
    });

    closeBtn?.addEventListener("click", () => setDrawerOpen(false));
    backdrop?.addEventListener("click", () => setDrawerOpen(false));
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") setDrawerOpen(false);
    });

    window.addEventListener("resize", () => {
        syncThemeControlPlacement();
        if (!window.matchMedia("(max-width: 600px)").matches) setDrawerOpen(false);
    });
}

function showPage(page) {
    const validPages = ["home", "dashboard", "form-transaksi", "riwayat", "kalender", "statistik", "faq"];
    if (!validPages.includes(page)) page = "home";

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

    [
        homePage, faqPage, dashboardHeader, welcomeBanner, cards,
        contentSection, reportSection, calendarSection, statisticsSection,
        formPanel, historyPanel
    ].forEach(el => { if (el) el.classList.add("hidden"); });

    if (contentSection) contentSection.style.gridTemplateColumns = "1fr";

    switch (page) {
        case "home":
            homePage?.classList.remove("hidden");
            break;
        case "dashboard":
            dashboardHeader?.classList.remove("hidden");
            welcomeBanner?.classList.remove("hidden");
            cards?.classList.remove("hidden");
            reportSection?.classList.remove("hidden");
            break;
        case "form-transaksi":
            contentSection?.classList.remove("hidden");
            formPanel?.classList.remove("hidden");
            break;
        case "riwayat":
            contentSection?.classList.remove("hidden");
            historyPanel?.classList.remove("hidden");
            break;
        case "kalender":
            calendarSection?.classList.remove("hidden");
            break;
        case "statistik":
            statisticsSection?.classList.remove("hidden");
            renderStatistics();
            break;
        case "faq":
            faqPage?.classList.remove("hidden");
            break;
    }

    document.querySelectorAll(".menu a").forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === `#${page}`);
    });

    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
            const isMatch = item.textContent.toLowerCase().includes(keyword);
            item.classList.toggle("hidden", !isMatch);
            if (isMatch) totalVisible++;
        });

        faqCategories.forEach(category => {
            const hasVisibleItem = Array.from(category.querySelectorAll(".faq-item"))
                .some(item => !item.classList.contains("hidden"));
            category.classList.toggle("hidden", keyword !== "" && !hasVisibleItem);
        });

        if (noResult) noResult.classList.toggle("hidden", keyword === "" || totalVisible > 0);
    }

    searchInput.addEventListener("input", filterFAQ);
    filterFAQ();
}


// ==========================================
// 24–28. THEME MODE (LIGHT / DARK / SYSTEM)
// ==========================================

let isAppInitialized = false;

function installThemeStyles() {
    if (document.getElementById("myMoneyThemeStyles")) return;

    const style = document.createElement("style");
    style.id = "myMoneyThemeStyles";
    style.textContent = `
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
            margin-bottom: 0;
            color: var(--mm-text);
        }

        .mymoney-theme-control select {
            max-width: 125px;
            padding: 7px 9px;
            margin-bottom: 0;
            border: 1px solid var(--mm-border);
            border-radius: 8px;
            background: var(--mm-input-bg);
            color: var(--mm-text);
            font-size: 12px;
            cursor: pointer;
        }

        @media (max-width: 600px) {
            .mymoney-theme-control {
                position: static;
                margin: 8px 12px 8px 0;
                padding: 6px 10px;
                border-radius: 10px;
                box-shadow: none;
            }

            .mymoney-theme-control select { max-width: 112px; padding: 5px 8px; }
            .mymoney-theme-control label { display: none; }
        }
    `;
    document.head.appendChild(style);
}

function getSavedTheme() {
    try {
        const theme = localStorage.getItem(THEME_KEY);
        return ["light", "dark", "system"].includes(theme) ? theme : "light";
    } catch {
        return "light";
    }
}

function applyTheme(theme) {
    if (!["light", "dark", "system"].includes(theme)) theme = "light";

    const activeTheme = theme === "system"
        ? (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light")
        : theme;

    document.documentElement.setAttribute("data-theme", activeTheme);

    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
        console.error("Gagal menyimpan tema:", error);
    }

    const selector = document.getElementById("myMoneyThemeSelect");
    if (selector) selector.value = theme;

    if (isAppInitialized && typeof Chart !== "undefined") {
        renderStatistics();
    }
}

function createThemeSelector() {
    if (document.getElementById("myMoneyThemeControl")) {
        syncThemeControlPlacement();
        return;
    }

    const container = document.createElement("div");
    container.id = "myMoneyThemeControl";
    container.className = "mymoney-theme-control";

    const label = document.createElement("label");
    label.htmlFor = "myMoneyThemeSelect";
    label.textContent = "Tampilan";

    const select = document.createElement("select");
    select.id = "myMoneyThemeSelect";
    select.setAttribute("aria-label", "Pilih tema website");

    [
        { value: "light", text: "☀️ Terang" },
        { value: "dark", text: "🌙 Malam" },
        { value: "system", text: "🖥️ Sistem" }
    ].forEach(opt => {
        const item = document.createElement("option");
        item.value = opt.value;
        item.textContent = opt.text;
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
    syncThemeControlPlacement();
}

function listenToSystemTheme() {
    if (!window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateTheme = () => {
        if (getSavedTheme() === "system") applyTheme("system");
    };
    if (media.addEventListener) media.addEventListener("change", updateTheme);
    else if (media.addListener) media.addListener(updateTheme);
}


// ==========================================
// 29. FLOATING AI ASSISTANT (FULL-CHAT + BUDGET NLU)
// ==========================================

const AI_ASSUMPTIONS_KEY = "myMoneyAiAssumptionsV1";
const AI_CHAT_KEY = "myMoneyAiChatV1";
const AI_LOW_BALANCE_THRESHOLD = 25000;

const aiChatState = {
    messages: [],
    lastReference: null,
    simulationOffset: 0
};

function getSafeTransactions() {
    return Array.isArray(transactions) ? transactions : loadStorage(TRANSACTION_KEY);
}

function getSafePlans() {
    return Array.isArray(plans) ? plans : loadStorage(PLANNING_KEY);
}

function getActualBalance(txList = getSafeTransactions()) {
    return txList.reduce((acc, tx) => {
        const amt = toSafeNumber(tx.amount);
        return tx.type === "income" ? acc + amt : acc - amt;
    }, 0);
}

function estimateCategoryDefaults(txList) {
    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);

    let essential = 0;
    let bills = 0;
    let lifestyle = 0;
    let income30d = 0;

    txList.forEach(tx => {
        const dt = parseLocalDate(tx.date) || new Date(tx.date);
        if (Number.isNaN(dt.getTime()) || dt < cutoff) return;

        const amt = Math.abs(toSafeNumber(tx.amount));
        if (tx.type === "income") {
            income30d += amt;
            return;
        }

        const cat = String(tx.category || "").toLowerCase();
        if (cat.includes("makan") || cat.includes("pokok") || cat.includes("sembako")) essential += amt;
        else if (cat.includes("tagihan") || cat.includes("listrik") || cat.includes("transport") || cat.includes("internet")) bills += amt;
        else lifestyle += amt;
    });

    return {
        balanceOverride: 0,
        expectedIncome: Math.round(income30d),
        essentialSpend: Math.round(essential),
        billsSpend: Math.round(bills),
        lifestyleSpend: Math.round(lifestyle),
        bufferTarget: 0
    };
}

function getUpcomingPlannedNet(nowDate) {
    const endHorizon = new Date(nowDate.getFullYear(), nowDate.getMonth() + 2, 0, 23, 59, 59);
    const startHorizon = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate());
    let net = 0;

    getSafePlans().forEach(plan => {
        if (plan.status === "paid" || plan.realized) return;
        const dt = parseLocalDate(plan.date) || new Date(plan.date);
        if (Number.isNaN(dt.getTime())) return;

        if (dt >= startHorizon && dt <= endHorizon) {
            const amt = Math.abs(toSafeNumber(plan.amount));
            net += plan.type === "income" ? amt : -amt;
        }
    });

    return net;
}

function loadSavedAiAssumptionsRaw() {
    try {
        const raw = localStorage.getItem(AI_ASSUMPTIONS_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
        return null;
    }
}

function loadAiAssumptions() {
    const defaults = estimateCategoryDefaults(getSafeTransactions());
    const saved = loadSavedAiAssumptionsRaw();
    return { ...defaults, ...(saved || {}) };
}

function saveAiAssumptions(data) {
    try {
        localStorage.setItem(AI_ASSUMPTIONS_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Gagal menyimpan asumsi AI:", error);
        showToast("Gagal menyimpan parameter proyeksi AI.", "error");
        return false;
    }
}

function evaluateProjectionStatus(projectedBalance, bufferTarget) {
    if (projectedBalance < 0) {
        return {
            statusKey: "deficit",
            statusLabel: "Defisit",
            narrative: "Perhatian: proyeksi saldo akhir bulan depan minus. Kurangi gaya hidup/belanja atau sesuaikan rencana kalender."
        };
    }
    if (bufferTarget > 0 && projectedBalance < bufferTarget) {
        return {
            statusKey: "tight",
            statusLabel: "Ketat",
            narrative: "Saldo masih positif, tetapi berada di bawah target dana cadangan yang kamu tetapkan."
        };
    }
    if (bufferTarget === 0 && projectedBalance < AI_LOW_BALANCE_THRESHOLD) {
        return {
            statusKey: "low",
            statusLabel: "Tipis",
            narrative: `Saldo masih positif tetapi tipis (di bawah ${formatRupiah(AI_LOW_BALANCE_THRESHOLD)}). Pertimbangkan menambah buffer.`
        };
    }
    return {
        statusKey: "safe",
        statusLabel: "Aman",
        narrative: "Saldo diproyeksikan tetap positif hingga akhir bulan depan dengan aspek pengeluaran saat ini."
    };
}

function computeAiProjectionSnapshot(overrideAssumptions = null, extraOffset = null) {
    const txList = getSafeTransactions();
    const actualBalance = getActualBalance(txList);

    const savedRaw = loadSavedAiAssumptionsRaw();
    const defaults = estimateCategoryDefaults(txList);
    const assumptions = {
        ...defaults,
        ...(savedRaw || {}),
        ...(overrideAssumptions || {})
    };

    const balanceOverride = Math.max(0, toSafeNumber(assumptions.balanceOverride));
    const referenceBalance = balanceOverride > 0 ? balanceOverride : actualBalance;
    const balanceSourceLabel = balanceOverride > 0 ? "override sisa lalu" : "saldo aktual";

    const now = new Date();
    const endOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    const daysRemaining = Math.max(1, Math.round((endOfNextMonth - now) / 86400000));

    // Konservatif: proyeksi otomatis tidak menggandakan asumsi kecuali ada parameter tersimpan/diisi manual
    const hasCustomAssumptions = Boolean(savedRaw || overrideAssumptions);
    const remainingDaysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
    const aspectFactor = hasCustomAssumptions ? (1 + Math.min(0.5, remainingDaysInMonth / 60)) : 0;

    const essentialProjected = Math.max(0, toSafeNumber(assumptions.essentialSpend)) * aspectFactor;
    const billsProjected = Math.max(0, toSafeNumber(assumptions.billsSpend)) * aspectFactor;
    const lifestyleProjected = Math.max(0, toSafeNumber(assumptions.lifestyleSpend)) * aspectFactor;
    const monthlyAspectsSpend = essentialProjected + billsProjected + lifestyleProjected;

    const projectedIncome = Math.max(0, toSafeNumber(assumptions.expectedIncome)) * aspectFactor;
    const plannedNet = getUpcomingPlannedNet(now);
    const bufferTarget = Math.max(0, toSafeNumber(assumptions.bufferTarget));

    const simulationOffset = extraOffset !== null ? toSafeNumber(extraOffset) : toSafeNumber(aiChatState.simulationOffset);
    const baseProjectedBalance = referenceBalance + projectedIncome - monthlyAspectsSpend + plannedNet;
    const projectedBalance = baseProjectedBalance + simulationOffset;

    const burnRateDaily = (monthlyAspectsSpend + Math.max(0, -plannedNet)) / daysRemaining;
    const safeDailyAllowance = Math.max(0, (projectedBalance - bufferTarget) / daysRemaining);

    const { statusKey, statusLabel, narrative } = evaluateProjectionStatus(projectedBalance, bufferTarget);

    const actions = [];
    if (projectedBalance < 0) {
        const deficitGap = Math.abs(projectedBalance) + bufferTarget;
        actions.push(`Tutupi selisih sekitar ${formatRupiah(deficitGap)} lewat pemasukan tambahan atau penundaan rencana.`);
    } else if (statusKey === "tight") {
        actions.push(`Tambah dana cadangan sekitar ${formatRupiah(bufferTarget - projectedBalance)} agar menyentuh target aman.`);
    } else if (statusKey === "low") {
        actions.push(`Sisa proyeksi tipis; jaga batas belanja harian di bawah ${formatRupiah(safeDailyAllowance)}/hari.`);
    } else {
        actions.push(`Pertahankan batas belanja harian di bawah ${formatRupiah(safeDailyAllowance)}/hari.`);
    }

    return {
        actualBalance,
        referenceBalance,
        balanceOverride,
        balanceSourceLabel,
        baseProjectedBalance,
        simulationOffset,
        projectedBalance,
        burnRateDaily,
        safeDailyAllowance,
        daysRemaining,
        aspectFactor,
        projectedIncome,
        monthlyAspectsSpend,
        essentialProjected,
        billsProjected,
        lifestyleProjected,
        plannedNet,
        bufferTarget,
        statusKey,
        statusLabel,
        narrative,
        actions,
        assumptions,
        horizonLabel: endOfNextMonth.toLocaleDateString("id-ID", { month: "long", year: "numeric" })
    };
}

function clearAiSimulationOffset() {
    aiChatState.simulationOffset = 0;
    aiChatState.lastReference = null;
    renderAiReferenceBox(null);
}

function renderAiProjection() {
    const section = document.getElementById("ai-proyeksi");
    if (!section) return;

    const snap = computeAiProjectionSnapshot();
    setStatisticsText("aiCurrentBalance", formatRupiah(snap.referenceBalance));
    setStatisticsText("aiProjectedBalance", formatRupiah(snap.projectedBalance));
    setStatisticsText("aiBurnRate", `${formatRupiah(snap.burnRateDaily)}/hr`);
    setStatisticsText("aiHorizonInfo", `Target akhir ${snap.horizonLabel} (${snap.daysRemaining} hari)`);

    const badge = document.getElementById("aiStatusBadge");
    if (badge) {
        badge.textContent = snap.statusLabel;
        badge.classList.remove("is-safe", "is-low", "is-tight", "is-deficit");
        badge.classList.add(`is-${snap.statusKey}`);
    }

    setStatisticsText("aiSummaryText", snap.narrative);
    setStatisticsText("aiDailyAllowanceText", `${formatRupiah(snap.safeDailyAllowance)} / hari (sisa ${snap.daysRemaining} hari)`);

    const actionsEl = document.getElementById("aiActionList");
    if (actionsEl) {
        const frag = document.createDocumentFragment();
        snap.actions.forEach(act => frag.appendChild(createElement("li", "", act)));
        actionsEl.replaceChildren(frag);
    }

    const breakdownEl = document.getElementById("aiBreakdownList");
    if (breakdownEl) {
        const rows = [
            [`Saldo Acuan (${snap.balanceSourceLabel})`, formatRupiah(snap.referenceBalance)],
            ["Estimasi Pemasukan (asumsi)", `+${formatRupiah(snap.projectedIncome)}`],
            ["Kebutuhan Pokok (proyeksi)", `-${formatRupiah(snap.essentialProjected)}`],
            ["Tagihan & Transportasi (proyeksi)", `-${formatRupiah(snap.billsProjected)}`],
            ["Gaya Hidup / Belanja (proyeksi)", `-${formatRupiah(snap.lifestyleProjected)}`],
            ["Dampak Rencana Kalender (belum terealisasi)", `${snap.plannedNet >= 0 ? "+" : "-"}${formatRupiah(Math.abs(snap.plannedNet))}`],
            ["Target Dana Cadangan", formatRupiah(snap.bufferTarget)]
        ];
        if (snap.simulationOffset !== 0) {
            rows.push(["Simulasi Chat Aktif", `${snap.simulationOffset >= 0 ? "+" : "-"}${formatRupiah(Math.abs(snap.simulationOffset))}`]);
        }

        const frag = document.createDocumentFragment();
        rows.forEach(([label, val]) => {
            const row = createElement("div", "ai-breakdown-item");
            row.append(createElement("span", "", label), createElement("strong", "", val));
            frag.appendChild(row);
        });
        breakdownEl.replaceChildren(frag);
    }
}

function parseIndonesianAmountToken(rawNum, unit) {
    const raw = String(rawNum || "").trim();
    const u = String(unit || "").toLowerCase();
    let normalized = raw;

    if (u === "jt" || u === "juta" || u === "rb" || u === "ribu" || u === "k") {
        normalized = raw.replace(",", ".");
    } else if (/^\d{1,3}(?:\.\d{3})+$/.test(raw)) {
        normalized = raw.replace(/\./g, "");
    } else if (/^\d{1,3}(?:,\d{3})+$/.test(raw)) {
        normalized = raw.replace(/,/g, "");
    } else {
        normalized = raw.replace(",", ".");
    }

    const base = Number(normalized);
    if (!Number.isFinite(base)) return 0;

    if (u === "jt" || u === "juta") return Math.round(base * 1_000_000);
    if (u === "rb" || u === "ribu" || u === "k") return Math.round(base * 1_000);
    return Math.round(base);
}

function extractMoneyAmounts(text) {
    const matches = [];
    const regex = /(?:rp\s*)?(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)\b|(?:rp\s*)(\d{1,3}(?:[.,]\d{3})+|\d{4,})\b/gi;
    let match;
    while ((match = regex.exec(String(text || ""))) !== null) {
        const val = match[1]
            ? parseIndonesianAmountToken(match[1], match[2])
            : parseIndonesianAmountToken(match[3], "");
        if (val >= 1000) matches.push(val);
    }
    return matches;
}

function extractReserveRatio(lowerText) {
    if (/\b(tanpa sisa|habiskan|pas habis|0%)\b/.test(lowerText)) return 0;
    const pctMatch = lowerText.match(/(?:sisa|sisain|buffer|tabung|nabung|cadangan)\s*(\d{1,2})\s*%/);
    if (pctMatch) {
        const pct = Math.min(80, Math.max(5, Number(pctMatch[1])));
        return pct / 100;
    }
    if (/\b(ada sisa|sisain|sisa|nabung|tabung|buffer|cadangan)\b/.test(lowerText)) return 0.2;
    return 0.15;
}

function loadAiChatMessages() {
    try {
        const saved = JSON.parse(localStorage.getItem(AI_CHAT_KEY) || "[]");
        return Array.isArray(saved) ? saved.slice(-30) : [];
    } catch {
        return [];
    }
}

function saveAiChatMessages() {
    try {
        localStorage.setItem(AI_CHAT_KEY, JSON.stringify(aiChatState.messages.slice(-30)));
    } catch {
        // abaikan jika storage penuh
    }
}

function renderAiChatMessages() {
    const box = document.getElementById("aiChatMessages");
    if (!box) return;

    if (!aiChatState.messages.length) {
        const snap = computeAiProjectionSnapshot();
        aiChatState.messages.push({
            role: "bot",
            text: `Halo! Saya asisten proyeksi MyMoney. Saldo aktual ${formatRupiah(snap.referenceBalance)} (${snap.statusLabel}). Coba ketik seperti "punya 500rb cukup sebulan dan ada sisa?" atau "kalau belanja 200rb gimana?".`
        });
    }

    const fragment = document.createDocumentFragment();
    aiChatState.messages.forEach(m => {
        const msgEl = createElement("div", `ai-msg ai-msg-${m.role === "user" ? "user" : "bot"}`);
        String(m.text || "").split("\n").forEach((line, idx) => {
            if (idx > 0) msgEl.appendChild(document.createElement("br"));
            msgEl.appendChild(document.createTextNode(line));
        });
        fragment.appendChild(msgEl);
    });

    box.replaceChildren(fragment);
    box.scrollTop = box.scrollHeight;
}

function renderAiReferenceBox(ref) {
    const box = document.getElementById("aiReferenceBox");
    if (!box) return;

    const labelEl = createElement("span", "", ref ? ref.label : "Referensi Simulasi");
    const valueEl = createElement(
        "strong",
        "",
        ref
            ? `${ref.delta >= 0 ? "+" : "-"}${formatRupiah(Math.abs(ref.delta))} → ${formatRupiah(ref.afterBalance)}`
            : "Belum ada simulasi"
    );

    box.replaceChildren(labelEl, valueEl);
}

function formatOffsetLabel(offset, isReplace = false) {
    const val = toSafeNumber(offset);
    const prefix = isReplace ? "Override" : "Simulasi";
    if (val === 0) return `${prefix} netral`;
    return val > 0
        ? `${prefix} masuk net ${formatRupiah(val)}`
        : `${prefix} keluar net ${formatRupiah(Math.abs(val))}`;
}

function protectDecimalCommasForSplit(text) {
    return String(text || "").replace(/(\d+),(\d+)(?=\s*(?:jt|juta|rb|ribu|k)\b)/gi, "$1__DOT__$2");
}

function restoreDecimalCommas(text) {
    return String(text || "").replace(/__DOT__/g, ",");
}

function parseCurhatItems(text) {
    const protectedText = protectDecimalCommasForSplit(String(text || "").toLowerCase());
    const clauses = protectedText
        .split(/(?:,|;|\n|\b(?:dan|terus|trus|lalu|kemudian|abis itu|habis itu|ditambah|plus)\b)/i)
        .map(s => restoreDecimalCommas(s).trim())
        .filter(Boolean);

    const incomeRe = /\b(gaji\w*|bonus\w*|thr\w*|freelance\w*|honor\w*|cair\w*|masuk\w*|pemasukan\w*|dapat\w*|dapet\w*|rejeki\w*|transfer\w*|kirim\w*|bayaran\w*)/;
    const expenseRe = /\b(kos\w*|kost\w*|kontrakan\w*|makan\w*|jajan\w*|nongkrong\w*|ngopi\w*|bensin\w*|transport\w*|listrik\w*|pln\w*|air\w*|pdam\w*|wifi\w*|internet\w*|pulsa\w*|kuota\w*|cicil\w*|bayar\w*|tagih\w*|belanja\w*|beli\w*|keluar\w*|pengeluaran\w*|obat\w*|dokter\w*|skincare\w*|skin\s*care\w*)/;
    const balanceHintRe = /\b(saldo(?:\s+(?:gue|aku|saya|sekarang|awal|akhir))?|sisa\s+(?:uang|saldo|di\s+(?:rekening|dompet|atm|bank))|uang\s+(?:gue|aku|saya|pegangan|tersisa)|punya(?:\s+(?:uang|saldo))?)\b/;

    const items = [];
    let statedBalance = null;

    clauses.forEach(clause => {
        const amounts = extractMoneyAmounts(clause);
        if (!amounts.length) return;

        const amount = amounts[0];
        const hasIncome = incomeRe.test(clause);
        const hasExpense = expenseRe.test(clause);
        const hasBalanceHint = balanceHintRe.test(clause);

        if (statedBalance === null && hasBalanceHint && !hasIncome && !hasExpense) {
            statedBalance = amount;
            return;
        }

        let type = "expense";
        if (hasIncome && !hasExpense) type = "income";
        else if (hasExpense && !hasIncome) type = "expense";
        else if (hasIncome && hasExpense) {
            const incIdx = clause.search(incomeRe);
            const expIdx = clause.search(expenseRe);
            type = incIdx !== -1 && (expIdx === -1 || incIdx < expIdx) ? "income" : "expense";
        }

        const cleanLabel = clause
            .replace(/(?:rp\s*)?\d+(?:[.,]\d+)?\s*(jt|juta|rb|ribu|k)?\b/gi, "")
            .replace(/\b(kalau|kalo|jika|buat|untuk|bayar|beli|dapat|dapet|ada|mau|rencana|kira-kira|sekitar)\b/gi, "")
            .replace(/\s+/g, " ")
            .trim();

        items.push({
            type,
            amount,
            label: cleanLabel || (type === "income" ? "Pemasukan" : "Pengeluaran")
        });
    });

    return { statedBalance, items };
}

function buildCurhatFinancialReply(promptText, snap) {
    const lower = String(promptText || "").toLowerCase();
    const { statedBalance, items } = parseCurhatItems(promptText);
    const asksBreakdown = /\b(curhat|rincian|detail|sekaligus|bulan depan|per hari|sisa berapa)\b/.test(lower);

    if (items.length < 2 && !(asksBreakdown && items.length >= 1)) return null;

    const isReplace = /\b(saja|aja|ganti|bukan|total|sekaligus)\b/.test(lower);
    const totalIncome = items.filter(i => i.type === "income").reduce((s, i) => s + i.amount, 0);
    const totalExpense = items.filter(i => i.type === "expense").reduce((s, i) => s + i.amount, 0);
    const netDelta = totalIncome - totalExpense;

    const baseBalance = statedBalance !== null ? statedBalance : snap.referenceBalance;
    const days = Math.max(1, snap.daysRemaining || 30);
    const bufferTarget = Math.max(0, snap.bufferTarget || 0);

    const projectedBalance = statedBalance !== null
        ? (baseBalance + netDelta)
        : (snap.baseProjectedBalance + (isReplace ? netDelta : toSafeNumber(aiChatState.simulationOffset) + netDelta));

    const nextOffset = statedBalance !== null
        ? (projectedBalance - snap.baseProjectedBalance)
        : (isReplace ? netDelta : toSafeNumber(aiChatState.simulationOffset) + netDelta);

    aiChatState.simulationOffset = nextOffset;

    const remainingForDaily = Math.max(0, projectedBalance - bufferTarget);
    const dailyAllowance = Math.floor(remainingForDaily / days);
    const status = evaluateProjectionStatus(projectedBalance, bufferTarget);

    aiChatState.lastReference = {
        label: statedBalance !== null ? "Saldo curhat + simulasi" : formatOffsetLabel(nextOffset, isReplace),
        delta: statedBalance !== null ? netDelta : nextOffset,
        afterBalance: projectedBalance
    };
    renderAiReferenceBox(aiChatState.lastReference);

    setStatisticsText("aiCurrentBalance", formatRupiah(baseBalance));
    setStatisticsText("aiProjectedBalance", formatRupiah(projectedBalance));
    setStatisticsText("aiBurnRate", `${formatRupiah(Math.max(0, totalExpense / days))}/hr`);
    const badge = document.getElementById("aiStatusBadge");
    if (badge) {
        badge.textContent = status.statusLabel;
        badge.classList.remove("is-safe", "is-low", "is-tight", "is-deficit");
        badge.classList.add(`is-${status.statusKey}`);
    }

    const lines = [
        `Rincian curhat keuangan (${items.length} item):`,
        ...items.map(it => `- ${it.type === "income" ? "+" : "-"} ${formatRupiah(it.amount)} (${it.label})`),
        `- Total pemasukan item: ${formatRupiah(totalIncome)}`,
        `- Total pengeluaran item: ${formatRupiah(totalExpense)}`,
        `- Selisih bersih item: ${netDelta >= 0 ? "+" : "-"}${formatRupiah(Math.abs(netDelta))}`,
        `- Saldo acuan: ${formatRupiah(baseBalance)}`,
        `- Estimasi sisa akhir ${snap.horizonLabel}: ${formatRupiah(projectedBalance)} (${status.statusLabel})`,
        `- Batas aman per hari (~${days} hari): ${formatRupiah(dailyAllowance)}/hari`
    ];

    if (statedBalance !== null) {
        lines.push("Catatan: saldo acuan memakai angka dari curhat kamu (tidak mengubah transaksi aktual).");
    }

    return lines.join("\n");
}

function buildAiAssistantReply(promptText) {
    const q = String(promptText || "").trim();
    const lower = q.toLowerCase();
    const snap = computeAiProjectionSnapshot();
    const amounts = extractMoneyAmounts(lower);

    if (/\b(reset|normal|awal|batal simulasi|data asli)\b/.test(lower)) {
        const current = loadAiAssumptions();
        saveAiAssumptions({ ...current, balanceOverride: 0 });
        syncAiFormInputs();
        clearAiSimulationOffset();
        renderAiProjection();
        const fresh = computeAiProjectionSnapshot();
        return `Simulasi & override direset ke saldo aktual (${formatRupiah(fresh.actualBalance)}). Proyeksi akhir ${fresh.horizonLabel}: ${formatRupiah(fresh.projectedBalance)} (${fresh.statusLabel}).`;
    }

    const curhatReply = buildCurhatFinancialReply(q, snap);
    if (curhatReply) return curhatReply;

    const hasIncomeKeyword = /\b(gaji\w*|bonus\w*|masuk\w*|pemasukan\w*|freelance\w*|thr\w*|dapat\w*)\b/.test(lower);
    const hasExpenseKeyword = /\b(belanja\w*|beli\w*|keluar\w*|pengeluaran\w*|cicil\w*|bayar\w*|tagih\w*|nongkrong\w*|jajan\w*|transport\w*)\b/.test(lower);
    const isReplace = /\b(saja|aja|ganti|bukan|total)\b/.test(lower);

    if (/\b(bagi|budget|anggaran|alokasi|cukup|bertahan|sebulan|30 hari|minggu|7 hari|sisa|sisain)\b/.test(lower) &&
        !hasIncomeKeyword && !hasExpenseKeyword) {
        const budget = amounts.length > 0 ? amounts[0] : snap.referenceBalance;
        const days = /\b(minggu|7 hari)\b/.test(lower) ? 7 : 30;
        const reserveRatio = extractReserveRatio(lower);

        const targetReserve = Math.round(budget * reserveRatio);
        const usable = Math.max(0, budget - targetReserve);
        const perDay = Math.floor(usable / days);
        const pokok = Math.round(usable * 0.5);
        const tagihan = Math.round(usable * 0.3);
        const bebas = Math.max(0, usable - pokok - tagihan);

        const vsActual = budget - snap.actualBalance;
        const actualNote = vsActual === 0
            ? "Sama persis dengan saldo aktualmu."
            : vsActual > 0
                ? `Lebih besar ${formatRupiah(vsActual)} dari saldo aktual (${formatRupiah(snap.actualBalance)}).`
                : `Lebih kecil ${formatRupiah(Math.abs(vsActual))} dari saldo aktual (${formatRupiah(snap.actualBalance)}).`;

        return [
            `Pembagian dana ${formatRupiah(budget)} untuk ${days} hari (${Math.round(reserveRatio * 100)}% target sisa):`,
            `- Kebutuhan Pokok (50%): ${formatRupiah(pokok)}`,
            `- Tagihan & Transport (30%): ${formatRupiah(tagihan)}`,
            `- Gaya Hidup / Bebas (20%): ${formatRupiah(bebas)}`,
            `- Target Sisa / Tabungan: ${formatRupiah(targetReserve)}`,
            `- Batas aman harian: ~${formatRupiah(perDay)}/hari`,
            `- Catatan: ${actualNote}`
        ].join("\n");
    }

    if (/\b(sisa bulan lalu|saldo awal|override)\b/.test(lower) && amounts.length > 0) {
        const overrideVal = amounts[0];
        const current = loadAiAssumptions();
        saveAiAssumptions({ ...current, balanceOverride: overrideVal });
        syncAiFormInputs();
        aiChatState.simulationOffset = 0;
        const updated = computeAiProjectionSnapshot();
        aiChatState.lastReference = {
            label: "Override saldo acuan",
            delta: overrideVal - snap.referenceBalance,
            afterBalance: updated.projectedBalance
        };
        renderAiReferenceBox(aiChatState.lastReference);
        renderAiProjection();
        return `Saldo acuan diubah menjadi ${formatRupiah(overrideVal)}. Proyeksi akhir ${updated.horizonLabel} kini ${formatRupiah(updated.projectedBalance)} (${updated.statusLabel}).`;
    }

    if (hasIncomeKeyword && hasExpenseKeyword && amounts.length >= 2) {
        const income = amounts[0];
        const spend = amounts[1];
        const netDelta = income - spend;
        const prevProjected = snap.projectedBalance;

        aiChatState.simulationOffset = isReplace
            ? netDelta
            : toSafeNumber(aiChatState.simulationOffset) + netDelta;

        const updated = computeAiProjectionSnapshot();
        aiChatState.lastReference = {
            label: formatOffsetLabel(aiChatState.simulationOffset, isReplace),
            delta: aiChatState.simulationOffset,
            afterBalance: updated.projectedBalance
        };
        renderAiReferenceBox(aiChatState.lastReference);
        renderAiProjection();

        return [
            `Simulasi campuran (masuk ${formatRupiah(income)}, keluar ${formatRupiah(spend)}, net ${netDelta >= 0 ? "+" : "-"}${formatRupiah(Math.abs(netDelta))}):`,
            `- Proyeksi saldo berubah dari ${formatRupiah(prevProjected)} menjadi ${formatRupiah(updated.projectedBalance)} (${updated.statusLabel}).`,
            `- Batas aman harian baru: ~${formatRupiah(updated.safeDailyAllowance)}/hari.`
        ].join("\n");
    }

    if (hasIncomeKeyword && amounts.length > 0) {
        const income = amounts[0];
        const prevProjected = snap.projectedBalance;

        aiChatState.simulationOffset = isReplace
            ? income
            : toSafeNumber(aiChatState.simulationOffset) + income;

        const updated = computeAiProjectionSnapshot();

        aiChatState.lastReference = {
            label: formatOffsetLabel(aiChatState.simulationOffset, isReplace),
            delta: aiChatState.simulationOffset,
            afterBalance: updated.projectedBalance
        };
        renderAiReferenceBox(aiChatState.lastReference);
        renderAiProjection();

        const modeLabel = isReplace ? "override offset" : "akumulasi offset";
        return [
            `Simulasi pemasukan ${formatRupiah(income)} (${modeLabel}: ${aiChatState.simulationOffset >= 0 ? "+" : "-"}${formatRupiah(Math.abs(aiChatState.simulationOffset))}):`,
            `- Proyeksi saldo berubah dari ${formatRupiah(prevProjected)} menjadi ${formatRupiah(updated.projectedBalance)} (${updated.statusLabel}).`,
            `- Batas aman harian baru: ~${formatRupiah(updated.safeDailyAllowance)}/hari.`
        ].join("\n");
    }

    if ((hasExpenseKeyword || /\b(gimana|kalau|jika)\b/.test(lower)) && amounts.length > 0) {
        const spend = amounts[0];
        const prevProjected = snap.projectedBalance;

        aiChatState.simulationOffset = isReplace
            ? -spend
            : toSafeNumber(aiChatState.simulationOffset) - spend;

        const updated = computeAiProjectionSnapshot();

        aiChatState.lastReference = {
            label: formatOffsetLabel(aiChatState.simulationOffset, isReplace),
            delta: aiChatState.simulationOffset,
            afterBalance: updated.projectedBalance
        };
        renderAiReferenceBox(aiChatState.lastReference);
        renderAiProjection();

        const modeLabel = isReplace ? "override offset" : "akumulasi offset";
        return [
            `Simulasi pengeluaran ${formatRupiah(spend)} (${modeLabel}: ${aiChatState.simulationOffset >= 0 ? "+" : "-"}${formatRupiah(Math.abs(aiChatState.simulationOffset))}):`,
            `- Proyeksi saldo berubah dari ${formatRupiah(prevProjected)} menjadi ${formatRupiah(updated.projectedBalance)} (${updated.statusLabel}).`,
            `- Selisih terhadap target buffer (${formatRupiah(updated.bufferTarget)}): ${formatRupiah(updated.projectedBalance - updated.bufferTarget)}.`
        ].join("\n");
    }

    if (/\b(batas|aman|harian|per hari|burn|habis)\b/.test(lower)) {
        return `Batas aman harian saat ini sekitar ${formatRupiah(snap.safeDailyAllowance)}/hari untuk sisa ${snap.daysRemaining} hari (burn rate estimasi ${formatRupiah(snap.burnRateDaily)}/hari).`;
    }

    return [
        `Ringkasan proyeksi hingga akhir ${snap.horizonLabel}:`,
        `- Saldo acuan (${snap.balanceSourceLabel}): ${formatRupiah(snap.referenceBalance)}`,
        `- Estimasi pemasukan asumsi: +${formatRupiah(snap.projectedIncome)}`,
        `- Estimasi pengeluaran asumsi: -${formatRupiah(snap.monthlyAspectsSpend)}`,
        `- Rencana kalender belum terealisasi: ${snap.plannedNet >= 0 ? "+" : "-"}${formatRupiah(Math.abs(snap.plannedNet))}`,
        `- Proyeksi saldo: ${formatRupiah(snap.projectedBalance)} (${snap.statusLabel})`,
        `- Saran utama: ${snap.actions[0] || snap.narrative}`
    ].join("\n");
}

function submitAiChatPrompt(text) {
    const clean = String(text || "").trim();
    if (!clean) return;

    aiChatState.messages.push({ role: "user", text: clean });
    const reply = buildAiAssistantReply(clean);
    aiChatState.messages.push({ role: "bot", text: reply });

    saveAiChatMessages();
    renderAiChatMessages();
}

function syncAiFormInputs() {
    const data = loadAiAssumptions();
    const map = {
        aiBalanceOverride: data.balanceOverride,
        aiExpectedIncome: data.expectedIncome,
        aiEssentialSpend: data.essentialSpend,
        aiBillsSpend: data.billsSpend,
        aiLifestyleSpend: data.lifestyleSpend,
        aiBufferTarget: data.bufferTarget
    };

    Object.entries(map).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.value = Math.max(0, Math.round(toSafeNumber(val)));
    });
}

function initializeAiProjectionModule() {
    const form = document.getElementById("aiProjectionForm");
    const autoBtn = document.getElementById("aiAutoFillBtn");
    const resetActualBtn = document.getElementById("aiResetActualBtn");
    const chatForm = document.getElementById("aiChatForm");
    const chatInput = document.getElementById("aiChatInput");
    const clearChatBtn = document.getElementById("aiClearChatBtn");

    aiChatState.messages = loadAiChatMessages();
    renderAiChatMessages();
    renderAiReferenceBox(aiChatState.lastReference);

    if (form) {
        syncAiFormInputs();
        renderAiProjection();

        form.addEventListener("submit", event => {
            event.preventDefault();
            const current = loadAiAssumptions();
            const saved = saveAiAssumptions({
                balanceOverride: toSafeNumber(document.getElementById("aiBalanceOverride")?.value ?? current.balanceOverride ?? 0),
                expectedIncome: toSafeNumber(document.getElementById("aiExpectedIncome")?.value || 0),
                essentialSpend: toSafeNumber(document.getElementById("aiEssentialSpend")?.value || 0),
                billsSpend: toSafeNumber(document.getElementById("aiBillsSpend")?.value || 0),
                lifestyleSpend: toSafeNumber(document.getElementById("aiLifestyleSpend")?.value || 0),
                bufferTarget: toSafeNumber(document.getElementById("aiBufferTarget")?.value || 0)
            });
            if (saved) {
                clearAiSimulationOffset();
                renderAiProjection();
                showToast("Proyeksi saldo AI diperbarui.", "success");
            }
        });
    }

    autoBtn?.addEventListener("click", () => {
        const defaults = estimateCategoryDefaults(getSafeTransactions());
        const current = loadAiAssumptions();
        if (saveAiAssumptions({ ...defaults, balanceOverride: current.balanceOverride || 0 })) {
            syncAiFormInputs();
            clearAiSimulationOffset();
            renderAiProjection();
            showToast("Asumsi diisi otomatis dari riwayat 30 hari.", "info");
        }
    });

    resetActualBtn?.addEventListener("click", () => {
        const current = loadAiAssumptions();
        if (saveAiAssumptions({ ...current, balanceOverride: 0 })) {
            syncAiFormInputs();
            clearAiSimulationOffset();
            renderAiProjection();
            showToast("Saldo acuan dikembalikan ke transaksi aktual.", "info");
        }
    });

    document.querySelectorAll(".ai-chip[data-prompt]").forEach(chip => {
        chip.addEventListener("click", () => {
            const prompt = chip.getAttribute("data-prompt") || "";
            submitAiChatPrompt(prompt);
        });
    });

    chatForm?.addEventListener("submit", event => {
        event.preventDefault();
        if (!chatInput) return;
        const prompt = chatInput.value.trim();
        if (!prompt) return;
        chatInput.value = "";
        submitAiChatPrompt(prompt);
    });

    chatInput?.addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            chatForm?.requestSubmit();
        }
    });

    clearChatBtn?.addEventListener("click", () => {
        aiChatState.messages = [];
        clearAiSimulationOffset();
        saveAiChatMessages();
        renderAiChatMessages();
        renderAiProjection();
        showToast("Riwayat chat AI dibersihkan.", "info");
    });
}


// ==========================================
// 30. INISIALISASI WEBSITE
// ==========================================

installMyMoneyStyles();
installThemeStyles();
applyTheme(getSavedTheme());

createWelcomeBanner();
createToastContainer();
createThemeSelector();
listenToSystemTheme();
initializeNavigationDrawer();
syncThemeControlPlacement();
initializeAiProjectionModule();

updateDashboard();
initializeFAQSearch();

isAppInitialized = true;
showPage("home");

console.log("MyMoney FINAL V13.2 berhasil dijalankan!");