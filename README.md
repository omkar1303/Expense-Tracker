# 💸 Smart Expense Tracker

A modern, professional expense tracking web application built with **Firebase** and beautiful **glassmorphism UI**. Track your income, expenses, set budgets, and gain insights into your spending habits.

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![Firebase](https://img.shields.io/badge/Firebase-10.7.1-orange)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features

### 💰 Core Functionality
- **Real-time Sync** — Data syncs instantly across devices using Firebase Firestore
- **User Authentication** — Secure login/register with Firebase Auth
- **Add Transactions** — Record income and expenses with categories
- **Category Tracking** — 9 predefined categories with custom icons

### 📊 Analytics & Insights
- **Balance Overview** — See total balance, income, and expenses at a glance
- **Doughnut Chart** — Visual breakdown of spending by category
- **Monthly Budget** — Set spending limits and track progress
- **Budget Alerts** — Visual indicators when approaching/exceeding budget

### 🛠️ Utilities
- **Export to CSV** — Download transaction history for external analysis
- **Filter Transactions** — View all, income only, or expenses only
- **Delete Transactions** — Remove individual items
- **Reset All** — Clear monthly data with one click

### 🎨 Premium Design
- **Glassmorphism UI** — Modern frosted-glass aesthetic
- **Dark/Light Mode** — Toggle between themes (persists across sessions)
- **Smooth Animations** — Animated counters, hover effects, transitions
- **Fully Responsive** — Works on desktop, tablet, and mobile

---

## 🚀 Tech Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Structure |
| CSS3 | Styling (Glassmorphism, Gradients, Animations) |
| JavaScript (ES6+) | Logic & Interactivity |
| Firebase Auth | User Authentication |
| Firebase Firestore | Real-time Database |
| Chart.js | Data Visualization |
| Google Fonts (Inter) | Typography |

---

## 📦 Project Structure

```
expense-tracker/
├── index.html      # Main HTML file
├── style.css       # Premium styling with CSS variables
├── script.js       # Firebase integration & app logic
├── README.md       # Project documentation
└── requirements.md # Technical requirements
```

---

## 🔧 Setup Instructions

### 1. Clone or Download
```bash
git clone https://github.com/yourusername/expense-tracker.git
cd expense-tracker
```

### 2. Firebase Configuration
The app is pre-configured with a Firebase project. To use your own:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** (Email/Password)
4. Enable **Firestore Database**
5. Replace the config in `index.html`:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 3. Run Locally
Open `index.html` in a browser, or use a local server:

```bash
# Using Python
python -m http.server 8080

# Using Node.js
npx serve .

# Using VS Code
# Install "Live Server" extension and click "Go Live"
```

---

## 📱 Categories

| Icon | Category | Use Case |
|------|----------|----------|
| 🍔 | Food & Dining | Restaurants, groceries, takeout |
| 🚗 | Transport | Fuel, taxi, public transit |
| 🛍️ | Shopping | Clothes, electronics, online orders |
| 🎬 | Entertainment | Movies, games, subscriptions |
| 💡 | Bills & Utilities | Electricity, internet, rent |
| 🏥 | Health | Medical, pharmacy, gym |
| 💼 | Salary | Monthly income, bonuses |
| 📊 | Investment | Dividends, returns |
| 📦 | Other | Miscellaneous |

---

## 🌙 Dark Mode

Toggle dark mode using the moon/sun icon in the navbar. Your preference is saved automatically.

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Omkar Pawar**

---

## 🙏 Acknowledgments

- [Firebase](https://firebase.google.com/) for backend services
- [Chart.js](https://www.chartjs.org/) for beautiful charts
- [Google Fonts](https://fonts.google.com/) for Inter typeface
