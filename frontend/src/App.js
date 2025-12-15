import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ProductCard from './components/ProductCard';
import AddProductForm from './components/AddProductForm';
import ReorderDashboard from './components/ReorderDashboard';
import OrderHistory from './components/OrderHistory';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';

const API_BASE = 'http://127.0.0.1:8000';

function App() {
  const [trending, setTrending] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [showRegister, setShowRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchProducts = () => {
    setLoading(true);
    axios.get(`${API_BASE}/inventory`)
      .then(res => {
        setProducts(res.data.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching products:', err);
        setLoading(false);
      });
  };

  const checkDeliveries = () => {
    setLoading(true);
    axios.get(`${API_BASE}/reorder/check-deliveries`)
      .then(res => {
        const delivered = res.data.delivered_products || [];
        if (delivered.length > 0) {
          alert(`✅ Deliveries completed for: ${delivered.join(', ')}`);
          fetchProducts();
        } else {
          alert("ℹ️ No deliveries due yet.");
        }
        setLoading(false);
      })
      .catch(err => {
        alert("❌ Error checking deliveries");
        console.error(err);
        setLoading(false);
      });
  };

  const fetchTrending = () => {
    axios.get(`${API_BASE}/trending`)
      .then(res => setTrending(res.data.trending))
      .catch(err => console.error("Error fetching trending", err));
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchProducts();
      fetchTrending();
    }
  }, [isLoggedIn]);

  const role = localStorage.getItem("role");

  const buttonStyle = {
    padding: '8px 12px',
    borderRadius: '6px',
    border: 'none',
    background: '#1976d2',
    color: '#fff',
    cursor: 'pointer',
    marginRight: '10px'
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        background: '#f5f5f5',
        padding: '15px 30px',
        borderRadius: '10px',
        marginBottom: '20px'
      }}>
        <h2>📦 InvenSync Dashboard</h2>
        {isLoggedIn && (
          <div>
            <p>Logged in as: <strong>{role}</strong></p>
          </div>
        )}
      </div>

      {!isLoggedIn ? (
        <>
          {showRegister ? (
            <>
              <RegisterForm onRegister={() => setShowRegister(false)} />
              <p>
                Already have an account?{" "}
                <button style={buttonStyle} onClick={() => setShowRegister(false)}>Login</button>
              </p>
            </>
          ) : (
            <>
              <LoginForm onLogin={() => setIsLoggedIn(true)} />
              <p>
                Don't have an account?{" "}
                <button style={buttonStyle} onClick={() => setShowRegister(true)}>Register</button>
              </p>
            </>
          )}
        </>
      ) : (
        <>
          <button
            onClick={() => {
              localStorage.clear();
              setIsLoggedIn(false);
            }}
            style={buttonStyle}
          >
            🔓 Logout
          </button>

          {role === "admin" && (
            <>
              <button onClick={checkDeliveries} style={buttonStyle}>
                🚚 Simulate Deliveries
              </button>
              <AddProductForm onAdded={fetchProducts} />
              <ReorderDashboard />
              <OrderHistory />
            </>
          )}

          {/* 🔥 Trending Products */}
          {trending.length > 0 && (
            <div style={{ marginTop: '30px', marginBottom: '30px' }}>
              <h3 style={{
                color: '#d84315',
                borderBottom: '2px solid #ccc',
                paddingBottom: '6px',
                marginBottom: '12px'
              }}>
                🔥 Trending Products
              </h3>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {trending.map(item => (
                  <div key={item.product_id} style={{
                    background: '#fff8f6',
                    border: '1px solid #ffccbc',
                    borderRadius: '10px',
                    padding: '12px',
                    minWidth: '200px',
                    textAlign: 'center'
                  }}>
                    <h4 style={{ margin: '0 0 5px 0' }}>{item.name}</h4>
                    <p>❤️ {item.likes} | 🤔 {item.wants} | ❌ {item.dislikes}</p>
                    <p><strong>Score:</strong> {item.intent_score}</p>
                    <p><strong>Stock:</strong> {item.stock}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <h3 style={{
            marginTop: '40px',
            marginBottom: '15px',
            color: '#333',
            fontSize: '22px',
            borderBottom: '2px solid #ccc',
            paddingBottom: '5px',
            width: 'fit-content'
          }}>
            🛒 Products
          </h3>

          {loading ? (
            <p style={{ fontWeight: 'bold', color: '#555' }}>⏳ Loading...</p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center' }}>
              {products.length === 0 ? (
                <p>No products found.</p>
              ) : (
                products.map(product => (
                  <ProductCard
                    key={product.product_id}
                    product={product}
                    onRefresh={fetchProducts}
                    onRefreshTrending={fetchTrending}
                    role={role}
                  />
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
