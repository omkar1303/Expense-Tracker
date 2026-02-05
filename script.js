/* ===============================
   🔥 FIREBASE AUTH IMPORTS
================================ */
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

/* ===============================
   🔥 FIRESTORE IMPORTS
================================ */
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

/* ===============================
   🔥 FIREBASE INSTANCES
================================ */
const auth = window.auth;
const db = window.db;

/* ===============================
   🔹 CATEGORY ICONS MAPPING
================================ */
const categoryIcons = {
  food: '🍔',
  transport: '🚗',
  shopping: '🛍️',
  entertainment: '🎬',
  bills: '💡',
  health: '🏥',
  salary: '💼',
  investment: '📊',
  other: '📦'
};

const categoryColors = {
  food: '#f59e0b',
  transport: '#3b82f6',
  shopping: '#ec4899',
  entertainment: '#8b5cf6',
  bills: '#06b6d4',
  health: '#10b981',
  salary: '#22c55e',
  investment: '#6366f1',
  other: '#64748b'
};

/* ===============================
   🔹 UI ELEMENTS
================================ */
const authBox = document.getElementById("authBox");
const dashboard = document.getElementById("dashboard");

const email = document.getElementById("email");
const password = document.getElementById("password");

const title = document.getElementById("title");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const transactionDate = document.getElementById("transactionDate");

const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const listEl = document.getElementById("transactionList");

const userEmailEl = document.getElementById("userEmail");
const userAvatar = document.getElementById("userAvatar");
const themeBtn = document.getElementById("themeToggle");

const budgetInput = document.getElementById("budgetInput");
const budgetBar = document.getElementById("budgetBar");
const budgetSpent = document.getElementById("budgetSpent");
const budgetTotal = document.getElementById("budgetTotal");

/* ===============================
   🔹 APP STATE
================================ */
let transactions = [];
let allTransactions = [];
let unsubscribeExpenses = null;
let monthlyBudget = 0;
let chart = null;

/* ===============================
   🔹 INITIALIZE
================================ */
// Set default date to today
if (transactionDate) {
  transactionDate.valueAsDate = new Date();
}

/* ===============================
   🔐 REGISTER
================================ */
window.register = function () {
  if (!email.value || !password.value) {
    showToast("Please enter email and password", "error");
    return;
  }

  createUserWithEmailAndPassword(auth, email.value, password.value)
    .then(() => showToast("Account created successfully! 🎉", "success"))
    .catch(err => showToast(err.message, "error"));
};

/* ===============================
   🔑 LOGIN
================================ */
window.login = function () {
  if (!email.value || !password.value) {
    showToast("Please enter email and password", "error");
    return;
  }

  signInWithEmailAndPassword(auth, email.value, password.value)
    .then(() => showToast("Welcome back! 👋", "success"))
    .catch(err => showToast(err.message, "error"));
};

/* ===============================
   🚪 LOGOUT
================================ */
window.logout = function () {
  signOut(auth)
    .then(() => {
      if (unsubscribeExpenses) unsubscribeExpenses();
      authBox.style.display = "flex";
      dashboard.style.display = "none";
      listEl.innerHTML = "";
      if (chart) chart.destroy();
    })
    .catch(err => showToast(err.message, "error"));
};

/* ===============================
   🔁 AUTH STATE LISTENER
================================ */
onAuthStateChanged(auth, user => {
  if (user) {
    authBox.style.display = "none";
    dashboard.style.display = "block";

    if (userEmailEl) {
      userEmailEl.innerText = user.email;
    }

    if (userAvatar) {
      userAvatar.innerText = user.email.charAt(0).toUpperCase();
    }

    loadTransactions(user.uid);
    loadBudget(user.uid);
  }
});

/* ===============================
   ➕ ADD TRANSACTION
================================ */
window.addTransaction = function () {
  if (!title.value || !amount.value) {
    showToast("Please fill all fields", "error");
    return;
  }

  const selectedDate = transactionDate.value ? new Date(transactionDate.value) : new Date();

  addDoc(collection(db, "users", auth.currentUser.uid, "expenses"), {
    title: title.value,
    amount: Number(amount.value),
    type: type.value,
    category: category.value,
    date: selectedDate.toISOString(),
    createdAt: new Date()
  }).then(() => {
    showToast("Transaction added! ✅", "success");
    title.value = "";
    amount.value = "";
    transactionDate.valueAsDate = new Date();
  });
};

/* ===============================
   🔄 LOAD TRANSACTIONS (REAL-TIME)
================================ */
function loadTransactions(uid) {
  if (unsubscribeExpenses) unsubscribeExpenses();

  const q = query(
    collection(db, "users", uid, "expenses"),
    orderBy("createdAt", "desc")
  );

  unsubscribeExpenses = onSnapshot(q, snapshot => {
    transactions = [];
    snapshot.forEach(docSnap => {
      transactions.push({ id: docSnap.id, ...docSnap.data() });
    });
    allTransactions = [...transactions];
    updateUI();
    updateChart();
  });
}

/* ===============================
   📊 UPDATE UI
================================ */
function updateUI() {
  let income = 0;
  let expense = 0;
  listEl.innerHTML = "";

  if (transactions.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <div class="icon">📝</div>
        <p>No transactions yet. Add your first one!</p>
      </div>
    `;
  } else {
    transactions.forEach(t => {
      const icon = categoryIcons[t.category] || '📦';
      const dateStr = t.date ? new Date(t.date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short'
      }) : '';

      const amountClass = t.type === 'income' ? 'income' : 'expense';
      const amountPrefix = t.type === 'income' ? '+' : '-';

      const div = document.createElement("div");
      div.className = "transaction-item";
      div.innerHTML = `
        <div class="transaction-info">
          <div class="transaction-icon">${icon}</div>
          <div class="transaction-details">
            <h4>${t.title}</h4>
            <p>${dateStr} • ${t.category || 'other'}</p>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <span class="transaction-amount ${amountClass}">${amountPrefix}₹${t.amount.toLocaleString('en-IN')}</span>
          <button class="delete-btn" onclick="deleteTransaction('${t.id}')" title="Delete">🗑️</button>
        </div>
      `;
      listEl.appendChild(div);

      t.type === "income"
        ? income += t.amount
        : expense += t.amount;
    });
  }

  // Animate numbers
  animateNumber(balanceEl, income - expense, 'balance');
  animateNumber(incomeEl, income, 'income');
  animateNumber(expenseEl, expense, 'expense');

  // Update budget
  updateBudgetProgress(expense);
}

/* ===============================
   💫 ANIMATE NUMBERS
================================ */
function animateNumber(element, targetValue, type = '') {
  const duration = 500;
  const startValue = parseInt(element.innerText.replace(/[^0-9-]/g, '')) || 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    const currentValue = Math.round(startValue + (targetValue - startValue) * easeProgress);

    // Format based on type
    let displayValue;
    const absValue = Math.abs(currentValue).toLocaleString('en-IN');

    if (type === 'balance') {
      // Balance: show negative properly with minus before ₹
      displayValue = currentValue < 0 ? `-₹${absValue}` : `₹${absValue}`;
    } else if (type === 'income') {
      // Income: always show with + prefix
      displayValue = `+₹${absValue}`;
    } else if (type === 'expense') {
      // Expense: just show the amount, no minus (card already says "Expense")
      displayValue = `₹${absValue}`;
    } else {
      displayValue = `₹${absValue}`;
    }

    element.innerText = displayValue;
    element.classList.add('count-animation');

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

/* ===============================
   📈 UPDATE CHART
================================ */
function updateChart() {
  const ctx = document.getElementById('chart');
  if (!ctx) return;

  // Calculate expenses by category
  const categoryData = {};
  allTransactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const cat = t.category || 'other';
      categoryData[cat] = (categoryData[cat] || 0) + t.amount;
    });

  const labels = Object.keys(categoryData).map(cat =>
    `${categoryIcons[cat] || '📦'} ${cat.charAt(0).toUpperCase() + cat.slice(1)}`
  );
  const data = Object.values(categoryData);
  const colors = Object.keys(categoryData).map(cat => categoryColors[cat] || '#64748b');

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: colors,
        borderWidth: 0,
        hoverOffset: 10
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            padding: 20,
            usePointStyle: true,
            font: {
              family: 'Inter',
              size: 13
            }
          }
        }
      },
      cutout: '65%'
    }
  });
}

/* ===============================
   🎯 BUDGET MANAGEMENT
================================ */
async function loadBudget(uid) {
  // First check localStorage (faster and more reliable)
  const localBudget = localStorage.getItem(`budget_${uid}`);
  if (localBudget) {
    monthlyBudget = Number(localBudget);
    if (budgetInput) budgetInput.value = monthlyBudget;
    if (budgetTotal) budgetTotal.innerText = `₹${monthlyBudget.toLocaleString('en-IN')}`;
    return;
  }

  // Fallback to Firestore
  try {
    const budgetDoc = await getDoc(doc(db, "users", uid, "settings", "budget"));
    if (budgetDoc.exists()) {
      monthlyBudget = budgetDoc.data().amount || 0;
      if (budgetInput) budgetInput.value = monthlyBudget;
      if (budgetTotal) budgetTotal.innerText = `₹${monthlyBudget.toLocaleString('en-IN')}`;
      // Sync to localStorage
      localStorage.setItem(`budget_${uid}`, monthlyBudget);
    }
  } catch (err) {
    console.log("Budget not found in Firestore, using default");
  }
}

window.setBudget = async function () {
  const budgetValue = Number(budgetInput.value);
  if (!budgetValue || budgetValue <= 0) {
    showToast("Please enter a valid budget amount", "error");
    return;
  }

  const uid = auth.currentUser.uid;

  // Save to localStorage (immediate and reliable)
  localStorage.setItem(`budget_${uid}`, budgetValue);
  monthlyBudget = budgetValue;
  budgetTotal.innerText = `₹${budgetValue.toLocaleString('en-IN')}`;
  showToast("Budget set successfully! 🎯", "success");

  // Recalculate progress
  const totalExpense = allTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  updateBudgetProgress(totalExpense);

  // Also try to save to Firestore (async, non-blocking)
  try {
    await setDoc(doc(db, "users", uid, "settings", "budget"), {
      amount: budgetValue,
      updatedAt: new Date()
    });
  } catch (err) {
    console.log("Could not sync budget to cloud, but saved locally");
  }
};

function updateBudgetProgress(expense) {
  budgetSpent.innerText = `₹${expense.toLocaleString('en-IN')}`;

  if (monthlyBudget > 0) {
    const percentage = Math.min((expense / monthlyBudget) * 100, 100);
    budgetBar.style.width = `${percentage}%`;

    // Update color based on usage
    budgetBar.classList.remove('warning', 'danger');
    if (percentage >= 100) {
      budgetBar.classList.add('danger');
    } else if (percentage >= 75) {
      budgetBar.classList.add('warning');
    }
  }
}

/* ===============================
   🗑️ DELETE TRANSACTION
================================ */
window.deleteTransaction = async function (id) {
  if (!confirm("Delete this transaction?")) return;

  try {
    await deleteDoc(doc(db, "users", auth.currentUser.uid, "expenses", id));
    showToast("Transaction deleted", "success");
  } catch (err) {
    showToast("Failed to delete", "error");
  }
};

/* ===============================
   🔍 FILTER TRANSACTIONS
================================ */
window.filterTransactions = function (filter) {
  if (filter === 'all') {
    transactions = [...allTransactions];
  } else {
    transactions = allTransactions.filter(t => t.type === filter);
  }
  updateUI();
};

/* ===============================
   📥 EXPORT TO CSV
================================ */
window.exportToCSV = function () {
  if (allTransactions.length === 0) {
    showToast("No transactions to export", "error");
    return;
  }

  const headers = ['Date', 'Title', 'Category', 'Type', 'Amount'];
  const rows = allTransactions.map(t => {
    const date = t.date ? new Date(t.date).toLocaleDateString('en-IN') : 'N/A';
    return [
      date,
      `"${t.title}"`,
      t.category || 'other',
      t.type,
      t.type === 'income' ? t.amount : -t.amount
    ].join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();

  URL.revokeObjectURL(url);
  showToast("CSV exported! 📥", "success");
};

/* ===============================
   🔥 RESET ALL TRANSACTIONS
================================ */
window.resetAll = async function () {
  if (!confirm("⚠️ This will delete ALL transactions. Are you sure?")) return;

  const ref = collection(db, "users", auth.currentUser.uid, "expenses");
  const snapshot = await getDocs(ref);

  const deletePromises = [];
  snapshot.forEach(docSnap => deletePromises.push(deleteDoc(docSnap.ref)));

  await Promise.all(deletePromises);
  showToast("All transactions cleared", "success");
};

/* ===============================
   🌙 DARK MODE TOGGLE
================================ */
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  if (themeBtn) themeBtn.innerText = "☀️";
}

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
      localStorage.setItem("theme", "dark");
      themeBtn.innerText = "☀️";
    } else {
      localStorage.setItem("theme", "light");
      themeBtn.innerText = "🌙";
    }

    // Recreate chart with new theme
    updateChart();
  });
}

/* ===============================
   🔔 TOAST NOTIFICATIONS
================================ */
function showToast(message, type = 'info') {
  // Remove existing toast
  const existingToast = document.querySelector('.toast');
  if (existingToast) existingToast.remove();

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerText = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100px)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
