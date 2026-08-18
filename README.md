# BudgetBasket 🛒
> **Smart Retail Wallet & AI Spending Analytics**

BudgetBasket is a full-stack smart retail wallet application. Users can manage demo wallet balances, purchase retail items from a live catalog, visualize spending analytics, and receive real-time budget warnings powered by a Python AI microservice.

---

## 🌐 Live Render Deployment Setup

This repository includes a root `render.yaml` Blueprint file to automatically build and host all 3 services on Render.

### Live Render Services:
- 💻 **React Frontend Web App**: `https://budgetbasket-web.onrender.com`
- ☕ **Java Spring Boot API**: `https://budgetbasket-api.onrender.com`
- 🐍 **Python AI Insights Service**: `https://budgetbasket-insights.onrender.com`

> [!NOTE]
> **Important for Render Web Services**:
> 1. Render assigns a unique URL to your Web Service upon initial deployment (e.g., `https://budgetbasket-api-xyz.onrender.com`).
> 2. Ensure `MONGODB_URI` environment variable is set in your Render Dashboard under `budgetbasket-api` -> **Environment**.
> 3. Spring Boot and Flask microservices dynamically bind to Render's assigned `$PORT` environment variable (`server.port=${PORT:8080}`).
> 4. In the React frontend, click the **⚙️ Endpoints** button on the top right to pair your live Render backend & insights URLs.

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
