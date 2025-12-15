import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8000';

function OrderHistory() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    axios.get(`${API_BASE}/reorder/history`)
      .then(res => setOrders(res.data.orders || []))
      .catch(err => console.error('Error fetching order history:', err));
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
        📜 Order History
      </h3>

      {orders.length === 0 ? (
        <p style={{
          padding: '10px',
          background: '#fff3cd',
          color: '#856404',
          borderRadius: '6px',
          marginTop: '10px'
        }}>
          ⚠️ No orders have been placed yet.
        </p>
      ) : (
        <div style={{ overflowX: 'auto', marginTop: '20px' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: 'Arial, sans-serif',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
          }}>
            <thead style={{ background: '#e0e0e0', fontWeight: 'bold' }}>
              <tr>
                <th style={th}>Product</th>
                <th style={th}>Ordered On</th>
                <th style={th}>Delivered</th>
                <th style={th}>Delivery Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.product_id} style={{ background: '#fff' }}
                  onMouseOver={e => e.currentTarget.style.background = '#f9f9f9'}
                  onMouseOut={e => e.currentTarget.style.background = '#fff'}>
                  <td style={td}>{order.name}</td>
                  <td style={td}>{order.ordered_on || '—'}</td>
                  <td style={td}>
                    {order.delivered
                      ? <span style={{ color: 'green' }}>📦 Yes</span>
                      : <span style={{ color: 'gray' }}>🕒 Pending</span>}
                  </td>
                  <td style={td}>{order.delivery_date || '—'}</td>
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
  borderBottom: '2px solid #ccc'
};

const td = {
  padding: '10px 16px',
  borderBottom: '1px solid #eee'
};

export default OrderHistory;
