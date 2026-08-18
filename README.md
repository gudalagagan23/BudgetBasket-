# BudgetBasket 🛒
> **Smart Retail Wallet & AI Spending Analytics**

BudgetBasket is a full-stack smart retail wallet application. Users can manage demo wallet balances, purchase retail items from a live catalog, visualize spending analytics, and receive real-time budget warnings powered by a Python AI microservice.

---

## 🌐 Live Deployment Links

Access the deployed services directly on Render:

| Service Component | Environment | Direct Link |
| :--- | :--- | :--- |
| 💻 **React Frontend Web App** | Static Site | [https://budgetbasket-web.onrender.com](https://budgetbasket-web.onrender.com) |
| ☕ **Java Spring Boot API** | Web Service (Docker) | [https://budgetbasket-api.onrender.com](https://budgetbasket-api.onrender.com) |
| 🐍 **Python AI Insights Service** | Web Service (Docker) | [https://budgetbasket-insights.onrender.com](https://budgetbasket-insights.onrender.com) |

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[React + Vite Frontend\nbudgetbasket-web] -->|REST API| B[Java Spring Boot API\nbudgetbasket-api]
    A -->|POST /analyse| C[Python Flask Insights\nbudgetbasket-insights]
    B -->|Persist Wallets & Transactions| D[(MongoDB Atlas)]
```

### Components

1. **`frontend/` — React + Vite User Interface**:
   - Modern retail store grid, wallet top-up, category budget limit bars, and Recharts category spending chart.
2. **`backend/` — Java 21 + Spring Boot REST API**:
   - Manages wallet balances, atomic product stock reduction, transaction history, and catalog auto-seeding.
3. **`insights-service/` — Python Flask Intelligence Service**:
   - Evaluates category budgets, budget threshold breaches (80%/100%), and top spending insights.
4. **`render.yaml` — Infrastructure Blueprint**:
   - One-click Render Blueprint for full multi-service deployment.

---

## 🚀 Running Locally

### Prerequisites
- JDK 21+
- Node.js & npm
- Python 3.11+
- MongoDB instance or Atlas URI

### 1. Java Backend
```bash
cd backend
mvn spring-boot:run
```

### 2. Python Insights Microservice
```bash
cd insights-service
pip install -r requirements.txt
python app.py
```

### 3. React Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
