import React, { useEffect, useState, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { API_BASE_URL, INSIGHTS_BASE_URL, DEFAULT_USER } from './config';
import './styles.css';

const DEFAULT_PRODUCTS = [
  { id: 'p1', name: 'Organic Milk (1L)', category: 'Dairy', price: 65.00, stock: 50 },
  { id: 'p2', name: 'Whole Wheat Bread', category: 'Bakery', price: 45.00, stock: 40 },
  { id: 'p3', name: 'Fresh Farm Eggs (6 Pack)', category: 'Dairy', price: 55.00, stock: 35 },
  { id: 'p4', name: 'Robusta Coffee Beans (250g)', category: 'Beverages', price: 220.00, stock: 25 },
  { id: 'p5', name: 'Organic Apples (1kg)', category: 'Fruits & Vegetables', price: 180.00, stock: 30 },
  { id: 'p6', name: 'Basmati Rice (5kg)', category: 'Grains', price: 450.00, stock: 20 },
  { id: 'p7', name: 'Extra Virgin Olive Oil (500ml)', category: 'Pantry', price: 390.00, stock: 15 },
  { id: 'p8', name: 'Dark Chocolate Bar (100g)', category: 'Snacks', price: 120.00, stock: 45 }
];

const CATEGORY_COLORS = {
  'Dairy': '#3b82f6',
  'Bakery': '#f59e0b',
  'Beverages': '#8b5cf6',
  'Fruits & Vegetables': '#10b981',
  'Grains': '#ec4899',
  'Pantry': '#6366f1',
  'Snacks': '#f97316',
  'General': '#64748b'
};

function App() {
  const [apiUrl, setApiUrl] = useState(() => localStorage.getItem('budgetbasket_api_url') || API_BASE_URL);
  const [insightsUrl, setInsightsUrl] = useState(() => localStorage.getItem('budgetbasket_insights_url') || INSIGHTS_BASE_URL);
  const [showConfig, setShowConfig] = useState(false);

  const [wallet, setWallet] = useState(null);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [notice, setNotice] = useState({ message: '', type: 'info' });
  const [loading, setLoading] = useState(false);

  // Category budget targets set by user
  const [budgets, setBudgets] = useState({
    'Dairy': 300,
    'Bakery': 200,
    'Beverages': 400,
    'Fruits & Vegetables': 500,
    'Grains': 600,
    'Pantry': 500,
    'Snacks': 300
  });

  // AI insights state from Python microservice
  const [aiInsights, setAiInsights] = useState({
    insight: 'Loading spending insights...',
    alerts: [],
    categoryTotals: {}
  });

  const showNotification = (message, type = 'info') => {
    setNotice({ message, type });
    setTimeout(() => setNotice({ message: '', type: 'info' }), 5000);
  };

  // Save backend API URL changes
  const saveApiConfig = (e) => {
    e.preventDefault();
    localStorage.setItem('budgetbasket_api_url', apiUrl);
    localStorage.setItem('budgetbasket_insights_url', insightsUrl);
    setShowConfig(false);
    showNotification('API endpoints updated!', 'success');
    loadData();
  };

  // Fetch Wallet, Products, and Transaction History
  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Load wallet balance
      const walletRes = await fetch(`${apiUrl}/wallet/${DEFAULT_USER}`).catch(() => null);
      if (walletRes && walletRes.ok) {
        setWallet(await walletRes.json());
      } else {
        setWallet({ userId: DEFAULT_USER, balance: 1250.00 }); // Graceful fallback state
      }

      // 2. Load transactions
      const txRes = await fetch(`${apiUrl}/wallet/${DEFAULT_USER}/transactions`).catch(() => null);
      let txData = [];
      if (txRes && txRes.ok) {
        txData = await txRes.json();
        setTransactions(txData);
      } else {
        txData = [
          { type: 'TOP_UP', amount: 1500.00, reference: 'Initial Deposit', category: 'TopUp', createdAt: new Date(Date.now() - 86400000).toISOString() },
          { type: 'PURCHASE', amount: 180.00, reference: 'Organic Apples (1kg)', category: 'Fruits & Vegetables', createdAt: new Date(Date.now() - 43200000).toISOString() },
          { type: 'PURCHASE', amount: 65.00, reference: 'Organic Milk (1L)', category: 'Dairy', createdAt: new Date(Date.now() - 20000000).toISOString() }
        ];
        setTransactions(txData);
      }

      // 3. Load products
      const pRes = await fetch(`${apiUrl}/products`).catch(() => null);
      if (pRes && pRes.ok) {
        const prodData = await pRes.json();
        setProducts(prodData.length > 0 ? prodData : DEFAULT_PRODUCTS);
      } else {
        setProducts(DEFAULT_PRODUCTS);
      }

      // 4. Fetch Python AI Insights
      fetchAiInsights(txData, budgets);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch spending alerts & analysis from Python service
  const fetchAiInsights = async (currentTx, currentBudgets) => {
    try {
      const res = await fetch(`${insightsUrl}/analyse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions: currentTx, budgets: currentBudgets })
      }).catch(() => null);

      if (res && res.ok) {
        const data = await res.json();
        setAiInsights(data);
      } else {
        // Fallback client-side calculation if python service offline
        const totals = {};
        currentTx.filter(x => x.type === 'PURCHASE').forEach(x => {
          const cat = x.category || 'General';
          totals[cat] = (totals[cat] || 0) + Number(x.amount);
        });
        const topCat = Object.keys(totals).reduce((a, b) => totals[a] > totals[b] ? a : b, null);
        setAiInsights({
          categoryTotals: totals,
          alerts: Object.entries(totals)
            .filter(([cat, amt]) => currentBudgets[cat] && amt >= currentBudgets[cat] * 0.8)
            .map(([cat, amt]) => `Used ${(amt / currentBudgets[cat] * 100).toFixed(0)}% of ${cat} budget.`),
          insight: topCat ? `Highest spending in ${topCat} (₹${totals[topCat].toFixed(2)}).` : 'Make a purchase to get AI insights.'
        });
      }
    } catch (err) {
      console.warn('Insights error:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle Wallet Top-Up
  const handleTopUp = async (amountToAdd) => {
    const amt = Number(amountToAdd);
    if (!amt || amt <= 0) return;

    try {
      const res = await fetch(`${apiUrl}/wallet/top-up`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: DEFAULT_USER, amount: amt })
      }).catch(() => null);

      if (res && res.ok) {
        const updated = await res.json();
        setWallet(updated);
        showNotification(`Successfully added ₹${amt} to your wallet!`, 'success');
      } else {
        // Local simulation fallback
        setWallet(prev => ({ ...prev, balance: (prev?.balance || 0) + amt }));
        const newTx = { type: 'TOP_UP', amount: amt, reference: 'Wallet Top-up', category: 'TopUp', createdAt: new Date().toISOString() };
        setTransactions(prev => [newTx, ...prev]);
        showNotification(`₹${amt} added (Local mode).`, 'success');
      }
      setTopUpAmount('');
      loadData();
    } catch (err) {
      showNotification('Failed to top up wallet.', 'error');
    }
  };

  // Handle Purchasing a Product
  const handlePurchase = async (product) => {
    if ((wallet?.balance || 0) < product.price) {
      showNotification(`Insufficient wallet balance for ${product.name}! Please top up.`, 'error');
      return;
    }

    try {
      const res = await fetch(`${apiUrl}/wallet/purchase`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: DEFAULT_USER, productId: product.id, quantity: 1 })
      }).catch(() => null);

      if (res && res.ok) {
        showNotification(`Purchased ${product.name} for ₹${product.price}!`, 'success');
      } else {
        // Fallback local update
        setWallet(prev => ({ ...prev, balance: prev.balance - product.price }));
        const newTx = { type: 'PURCHASE', amount: product.price, reference: product.name, category: product.category, createdAt: new Date().toISOString() };
        setTransactions(prev => [newTx, ...prev]);
        showNotification(`Purchased ${product.name} (Local mode).`, 'success');
      }
      loadData();
    } catch (err) {
      showNotification(`Failed to complete purchase.`, 'error');
    }
  };

  // Compute category chart data
  const chartData = useMemo(() => {
    const totals = {};
    transactions.filter(x => x.type === 'PURCHASE').forEach(x => {
      const cat = x.category || 'General';
      totals[cat] = (totals[cat] || 0) + Number(x.amount);
    });
    return Object.entries(totals).map(([category, amount]) => ({
      category,
      amount: Number(amount.toFixed(2)),
      fill: CATEGORY_COLORS[category] || '#64748b'
    }));
  }, [transactions]);

  const totalSpent = useMemo(() => {
    return transactions.filter(x => x.type === 'PURCHASE').reduce((sum, x) => sum + Number(x.amount), 0);
  }, [transactions]);

  return (
    <div className="app-container">
      {/* Top Header Navigation */}
      <header className="navbar">
        <div className="brand">
          <div className="logo-icon">🛒</div>
          <div>
            <h1>BudgetBasket</h1>
            <p className="subtitle">Smart Retail Wallet & AI Spending Insights</p>
          </div>
        </div>

        <div className="header-actions">
          <div className="wallet-badge">
            <span className="wallet-label">Balance</span>
            <span className="wallet-amount">₹{Number(wallet?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>

          <button className="btn btn-outline" onClick={() => setShowConfig(!showConfig)}>
            ⚙️ Endpoints
          </button>
        </div>
      </header>

      {/* Settings Modal Bar */}
      {showConfig && (
        <section className="config-banner card">
          <h3>⚙️ Configure Backend Endpoints</h3>
          <form onSubmit={saveApiConfig} className="config-form">
            <label>
              Java API URL (Render / Local):
              <input value={apiUrl} onChange={e => setApiUrl(e.target.value)} placeholder="https://budgetbasket-api.onrender.com/api" />
            </label>
            <label>
              Python Insights URL:
              <input value={insightsUrl} onChange={e => setInsightsUrl(e.target.value)} placeholder="https://budgetbasket-insights.onrender.com" />
            </label>
            <div className="config-buttons">
              <button type="submit" className="btn btn-primary">Save Settings</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowConfig(false)}>Close</button>
            </div>
          </form>
        </section>
      )}

      {/* Alert Notices */}
      {notice.message && (
        <div className={`toast toast-${notice.type}`}>
          <span>{notice.type === 'success' ? '✅' : notice.type === 'error' ? '⚠️' : 'ℹ️'} {notice.message}</span>
        </div>
      )}

      {/* Main Grid Dashboard */}
      <div className="dashboard-grid">
        
        {/* Quick Top-Up Wallet Section */}
        <section className="card topup-card">
          <h2>💳 Add Demo Wallet Credits</h2>
          <p className="card-desc">Top up your balance instantly to test purchasing and budget tracking.</p>
          
          <div className="preset-buttons">
            {[100, 500, 1000, 2000].map(amt => (
              <button key={amt} className="btn btn-preset" onClick={() => handleTopUp(amt)}>
                +₹{amt}
              </button>
            ))}
          </div>

          <form onSubmit={e => { e.preventDefault(); handleTopUp(topUpAmount); }} className="topup-form">
            <input 
              type="number" 
              value={topUpAmount} 
              onChange={e => setTopUpAmount(e.target.value)} 
              placeholder="Enter custom amount in ₹" 
              min="1" 
              required 
            />
            <button className="btn btn-primary">Add Funds</button>
          </form>
        </section>

        {/* AI Spending Insights Section */}
        <section className="card insights-card">
          <h2>🤖 Spending Intelligence</h2>
          <div className="insight-hero">
            <div className="insight-badge">Python AI Engine</div>
            <p className="insight-text">{aiInsights.insight}</p>
          </div>

          {aiInsights.alerts.length > 0 ? (
            <div className="alerts-container">
              {aiInsights.alerts.map((alert, i) => (
                <div key={i} className="alert-item">
                  <span className="alert-icon">⚠️</span>
                  <span>{alert}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="clean-alert">✨ Spending is within configured category limits!</p>
          )}

          <div className="spend-stat">
            Total Spent this Month: <strong>₹{totalSpent.toFixed(2)}</strong>
          </div>
        </section>
      </div>

      {/* Retail Store Product Catalog */}
      <section className="card store-section">
        <div className="section-header">
          <h2>🏬 Retail Products Catalog</h2>
          <span className="catalog-count">{products.length} Items Available</span>
        </div>

        <div className="product-grid">
          {products.map(p => (
            <div key={p.id || p.name} className="product-card">
              <div className="product-category">{p.category}</div>
              <h3 className="product-title">{p.name}</h3>
              <div className="product-footer">
                <div className="product-price">₹{Number(p.price).toFixed(2)}</div>
                <button className="btn btn-buy" onClick={() => handlePurchase(p)}>
                  Buy Item
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Analytics & Budget Breakdown */}
      <div className="dashboard-grid analytics-grid">
        {/* Recharts Category Chart */}
        <section className="card chart-card">
          <h2>📊 Category Spending Breakdown</h2>
          {chartData.length > 0 ? (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip formatter={(val) => [`₹${val}`, 'Spent']} />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="empty-state">No purchases made yet. Buy items from the catalog above to view analytics.</p>
          )}
        </section>

        {/* Category Budget Manager */}
        <section className="card budget-manager-card">
          <h2>🎯 Category Budget Limits</h2>
          <div className="budget-list">
            {Object.entries(budgets).map(([cat, limit]) => {
              const spent = chartData.find(x => x.category === cat)?.amount || 0;
              const percent = Math.min(100, Math.round((spent / limit) * 100));
              const isOver = spent >= limit;

              return (
                <div key={cat} className="budget-item">
                  <div className="budget-header">
                    <span className="budget-name">{cat}</span>
                    <span className={`budget-val ${isOver ? 'text-danger' : ''}`}>
                      ₹{spent.toFixed(0)} / ₹{limit}
                    </span>
                  </div>
                  <div className="progress-bar-bg">
                    <div 
                      className={`progress-bar-fill ${isOver ? 'progress-danger' : percent > 80 ? 'progress-warn' : ''}`} 
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Transaction History Activity */}
      <section className="card activity-section">
        <h2>📜 Recent Wallet Activity</h2>
        {transactions.length > 0 ? (
          <div className="table-responsive">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Description / Product</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx, idx) => (
                  <tr key={idx}>
                    <td>
                      <span className={`badge badge-${tx.type === 'TOP_UP' ? 'topup' : 'purchase'}`}>
                        {tx.type === 'TOP_UP' ? '↗ Top Up' : '🛒 Purchase'}
                      </span>
                    </td>
                    <td className="font-medium">{tx.reference || 'Wallet Credit'}</td>
                    <td><span className="cat-chip">{tx.category || 'General'}</span></td>
                    <td className={`amount-cell ${tx.type === 'TOP_UP' ? 'amount-positive' : 'amount-negative'}`}>
                      {tx.type === 'TOP_UP' ? '+' : '-'}₹{Number(tx.amount).toFixed(2)}
                    </td>
                    <td className="text-muted">
                      {tx.createdAt ? new Date(tx.createdAt).toLocaleString() : 'Just now'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No transaction history yet.</p>
        )}
      </section>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
