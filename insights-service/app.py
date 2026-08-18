"""Python spending-intelligence service for BudgetBasket."""
import os
from collections import defaultdict
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

@app.get('/health')
def health():
    """Health check endpoint for platform monitoring."""
    return jsonify({"status": "UP", "service": "budgetbasket-insights"})

@app.post('/analyse')
def analyse():
    """Accept purchase records and return understandable budget alerts."""
    try:
        data = request.get_json(force=True) or {}
    except Exception:
        data = {}

    transactions = data.get('transactions', [])
    budgets = data.get('budgets', {})

    category_total = defaultdict(float)
    for item in transactions:
        # Match purchase transactions
        tx_type = str(item.get('type', '')).upper()
        if tx_type == 'PURCHASE':
            category = item.get('category') or item.get('reference') or 'Other'
            amount = float(item.get('amount', 0))
            category_total[category] += amount

    alerts = []
    for category, spent in category_total.items():
        budget = float(budgets.get(category, 0))
        if budget > 0:
            if spent >= budget:
                alerts.append(f'You exceeded your {category} budget of ₹{budget:.0f} (Spent ₹{spent:.2f}).')
            elif spent >= budget * 0.8:
                alerts.append(f'You have used {spent / budget:.0%} of your {category} budget.')

    top = max(category_total, key=category_total.get) if category_total else None
    insight = f'Your highest spending category is {top} (₹{category_total[top]:.2f}).' if top else 'Make a purchase to receive spending insights.'

    return jsonify({
        'categoryTotals': dict(category_total),
        'alerts': alerts,
        'insight': insight
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
