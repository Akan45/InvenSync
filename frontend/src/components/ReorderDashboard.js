import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8000';

function ReorderDashboard() {
  const [priorityList, setPriorityList] = useState([]);

  useEffect(() => {
    axios.get(`${API_BASE}/reorder/priority`)
      .then(res => {
        setPriorityList(res.data.reorder_priority);
      })
      .catch(err => console.error('Error fetching reorder priority:', err));
  }, []);

  return (
    <div style={{ marginTop: '40px' }}>
      <h3 style={{
        background: '#455a64',
        color: 'white',
        padding: '10px 20px',
        borderRadius: '8px',
        width: 'fit-content'
      }}>
        🚨 Reorder Priority Dashboard
      </h3>

      {priorityList.length === 0 ? (
        <p style={{ padding: '10px', background: '#e7f4e4', borderRadius: '6px', color: '#2e7d32' }}>
          ✅ No products need reorder right now.
        </p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginTop: '20px',
            fontFamily: 'Arial, sans-serif',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
          }}>
            <thead style={{ background: '#f0f0f0', fontWeight: 'bold' }}>
              <tr>
                <th style={th}>Product</th>
                <th style={th}>Stock</th>
                <th style={th}>Reorder Point</th>
                <th style={th}>Forecast Avg</th>
                <th style={th}>Score</th>
                <th style={th}>Ordered</th>
                <th style={th}>Delivered</th>
                <th style={th}>ETA</th>
              </tr>
            </thead>
            <tbody>
              {priorityList.map(product => (
                <tr key={product.product_id} style={{ background: '#fff', transition: '0.3s' }}
                    onMouseOver={e => e.currentTarget.style.background = '#f9f9f9'}
                    onMouseOut={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={td}>{product.name}</td>
                  <td style={td}>{product.stock}</td>
                  <td style={td}>{product.reorder_point}</td>
                  <td style={td}>{product.avg_forecast}</td>
                  <td style={{ ...td, color: 'crimson', fontWeight: 'bold' }}>{product.reorder_score}</td>
                  <td style={td}>
                    {product.ordered
                      ? <span style={{ color: 'green' }}>✅ Yes</span>
                      : <span style={{ color: 'red' }}>❌ No</span>}
                  </td>
                  <td style={td}>
                    {product.delivered
                      ? <span style={{ color: 'green' }}>📦 Yes</span>
                      : <span style={{ color: '#999' }}>🕒 No</span>}
                  </td>
                  <td style={td}>{product.delivery_eta || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const th = {
  padding: '12px 16px',
  textAlign: 'left',
  borderBottom: '2px solid #ddd'
};

const td = {
  padding: '10px 16px',
  borderBottom: '1px solid #eee'
};

export default ReorderDashboard;
