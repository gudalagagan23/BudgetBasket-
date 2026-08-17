"""Basic Python spending-intelligence service for BudgetBasket."""
from collections import defaultdict
from flask import Flask, jsonify, request
app = Flask(__name__)
@app.post('/analyse')
def analyse():
    """Accept purchase records and return understandable budget alerts."""
    data = request.get_json(force=True)
    transactions = data.get('transactions', [])
    budgets = data.get('budgets', {})
    category_total = defaultdict(float)
    for item in transactions:
        if item.get('type') == 'PURCHASE':
            category_total[item.get('category', 'Other')] += float(item.get('amount', 0))
    alerts = []
    for category, spent in category_total.items():
        budget = budgets.get(category)
        if budget and spent >= budget:
            alerts.append(f'You exceeded your {category} budget by ₹{spent - budget:.2f}.')
        elif budget and spent >= budget * .8:
            alerts.append(f'You used {spent / budget:.0%} of your {category} budget.')
    top = max(category_total, key=category_total.get) if category_total else None
    insight = f'Your highest spending category is {top}.' if top else 'Make a purchase to receive insights.'
    return jsonify({'categoryTotals': category_total, 'alerts': alerts, 'insight': insight})
