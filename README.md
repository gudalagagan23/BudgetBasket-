# BudgetBasket

BudgetBasket is a smart retail wallet application. Users top up a demo wallet, buy products, receive digital receipt emails, and see spending insights and budget warnings.

## Architecture

- `backend/` — Java 21 + Spring Boot API. Models wallet, products, orders, budgets and email notifications using OOP services.
- `frontend/` — JavaScript + React/Vite user interface.
- `insights-service/` — Python/Flask spending-analysis service.

## Main flow

1. A user tops up a wallet (demo credits / payment-gateway test mode).
2. A purchase deducts the wallet balance and reduces product inventory atomically.
3. The backend records the transaction and triggers a receipt email.
4. Python evaluates category budgets and unusual spending, returning user-friendly alerts.

## Run locally

Start MongoDB, then set `MONGODB_URI` and `INSIGHTS_SERVICE_URL` in `backend/.env` (see `.env.example`).

```bash
cd backend && mvn spring-boot:run
cd frontend && npm install && npm run dev
cd insights-service && pip install -r requirements.txt && flask --app app run --port 8000
```

This project intentionally models wallet funds as demo credits. A production real-money wallet requires regulated payment and KYC/compliance workflows.
