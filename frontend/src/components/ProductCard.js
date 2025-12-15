import React, { useState } from 'react';
import axios from 'axios';
import ForecastChart from './ForecastChart';

const API_BASE = 'http://127.0.0.1:8000';

function ProductCard({ product, onRefresh, role ,onRefreshTrending}) {
  const [forecast, setForecast] = useState(null);
  const [accuracy, setAccuracy] = useState(null);

  const getForecast = () => {
    axios.get(`${API_BASE}/forecast/${product.product_id}`)
      .then(res => setForecast(res.data))
      .catch(err => console.error('Error fetching forecast:', err));
  };

  const getAccuracy = () => {
    axios.get(`${API_BASE}/inventory/accuracy/${product.product_id}`)
      .then(res => {
        if (res.data.accuracy !== undefined) {
          setAccuracy(res.data.accuracy);
        } else {
          alert('⚠️ Accuracy not available');
        }
      })
      .catch(err => {
        console.error('Error fetching accuracy:', err);
        alert('❌ Failed to fetch accuracy');
      });
  };

  const handleReorder = () => {
    const token = localStorage.getItem("token");
    axios.post(`${API_BASE}/reorder/place/${product.product_id}`, {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(() => {
        alert('✅ Reorder placed!');
        onRefresh();
      })
      .catch(err => alert('❌ Error placing reorder: ' + err));
  };

  const handleBuy = () => {
    axios.post(`${API_BASE}/purchase/${product.product_id}`)
      .then(() => {
        alert('✅ Purchase successful');
        onRefresh();
      })
      .catch(err => {
        alert('❌ ' + (err.response?.data?.error || 'Error purchasing'));
      });
  };

  // ✅ New: Send intent to backend
  // const sendIntent = (intentType) => {
  //   axios.post(`${API_BASE}/intent/${product.product_id}`, intentType, {
  //     headers: { 'Content-Type': 'application/json' }
  //   })
  //   .then(() => alert(`✅ Marked as "${intentType}"`))
  //   .catch(err => alert('❌ Failed to update intent: ' + err));
  // };
  const sendIntent = (intentType) => {
  axios.post(`${API_BASE}/intent/${product.product_id}`,  intentType , {
    headers: { 'Content-Type': 'application/json' }
  })
  .then(() => {
    alert(`✅ Marked as "${intentType}"`);
    onRefresh();
    if (onRefreshTrending) onRefreshTrending(); // ✅ Safe call
  })
  .catch(err => alert('❌ Failed to update intent: ' + err));
};


  const buttonStyle = {
    padding: '8px 12px',
    borderRadius: '6px',
    border: 'none',
    background: '#1976d2',
    color: '#fff',
    cursor: 'pointer',
    marginRight: '10px',
    marginTop: '5px'
  };

  return (
    <div style={{
      background: '#fff',
      borderRadius: '12px',
      boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
      padding: '20px',
      width: '320px',
      transition: 'transform 0.3s',
    }}>
      <h3 style={{ color: '#333' }}>{product.name}</h3>
      <p><strong>🆔 Product ID:</strong> {product.product_id}</p>
      <p><strong>Stock:</strong> <span style={{
        color: product.stock <= product.reorder_point ? 'red' : '#333',
        fontWeight: product.stock <= product.reorder_point ? 'bold' : 'normal'
      }}>{product.stock}</span></p>
      <p><strong>Reorder Point:</strong> {product.reorder_point}</p>

      {/* 🧠 New: Intent Buttons */}
      <div style={{ marginTop: '10px' }}>
        <span style={{ fontWeight: 'bold' }}>🧠 Feedback:</span><br />
        <button onClick={() => sendIntent('like')} style={{ ...buttonStyle, background: '#ff4081' }}>
          ❤️ Like
        </button>
        <button onClick={() => sendIntent('want')} style={{ ...buttonStyle, background: '#815f09ff' }}>
          ✨ Want
        </button>
        <button onClick={() => sendIntent('not_interested')} style={{ ...buttonStyle, background: '#9e9e9e' }}>
          🚫 Not Interested
        </button>
      </div>

    
      {product.intent && (
  <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-evenly' }}>
    <span style={{ color: '#e91e63' }}>❤️ {product.intent.likes || 0}</span>
    <span style={{ color: '#fbc02d' }}>✨ {product.intent.wants || 0}</span>
    <span style={{ color: '#757575' }}>🚫 {product.intent.dislikes || 0}</span>
  </div>
)}


      {/* 🛒 Everyone can purchase */}
      <button onClick={handleBuy} style={buttonStyle}>🛒 Buy</button>

      {/* 🔐 Admin-only actions */}
      {role === 'admin' && (
        <>
          <div style={{ marginTop: '10px' }}>
            <button onClick={getForecast} style={buttonStyle}>🔮 Forecast</button>
            <button onClick={getAccuracy} style={buttonStyle}>📊 Accuracy</button>
          </div>

          {accuracy !== null && (
            <p style={{ marginTop: '6px' }}>
              <strong>📈 Forecast Accuracy:</strong> {accuracy}%
            </p>
          )}

          {!product.ordered ? (
            <button onClick={handleReorder} style={{ ...buttonStyle, background: '#2e7d32' }}>
              📦 Place Reorder
            </button>
          ) : (
            <p style={{ color: 'green', fontWeight: 'bold' }}>
              ✅ Reorder placed on {product.ordered_on}
            </p>
          )}
        </>
      )}

      {/* 📉 Forecast graph + alert */}
      {forecast && (
        <>
          <ForecastChart
            productId={forecast.product_id}
            past={forecast.past_sales}
            future={forecast.forecast}
          />

          {forecast?.reorder_needed && (
            <p style={{ color: 'red', fontWeight: 'bold', marginTop: '8px' }}>
              ⚠️ Reorder Needed!
            </p>
          )}

          {forecast?.stockout_in_days !== null && (
            <p style={{ color: '#e65100', fontWeight: 'bold', marginTop: '5px' }}>
              ⏳ Stock may run out in {forecast.stockout_in_days} days
            </p>
          )}

          {role === 'admin' && forecast?.model_used && (
            <p style={{ fontSize: '0.9rem', color: '#555' }}>
              🧠 Forecasted using: <strong>{forecast.model_used.toUpperCase()}</strong><br />
              {forecast.forecasted_on ? (
                <>📅 On: {new Date(forecast.forecasted_on).toLocaleDateString()}</>
              ) : (
                <>📅 Forecast date unavailable</>
              )}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default ProductCard;
