import React, { useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8000';

function AddProductForm({ onAdded }) {
  const [form, setForm] = useState({
    product_id: '',
    name: '',
    stock: '',
    reorder_point: '',
    daily_sales: ''
  });

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = e => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    const data = {
      ...form,
      stock: parseInt(form.stock),
      reorder_point: parseInt(form.reorder_point),
      daily_sales: form.daily_sales.split(',').map(Number)
    };

    axios.post(`${API_BASE}/inventory`, data, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(() => {
        alert('✅ Product added!');
        onAdded();
        setForm({
          product_id: '',
          name: '',
          stock: '',
          reorder_point: '',
          daily_sales: ''
        });
      })
      .catch(err => alert('❌ Error adding product: ' + err));
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <form onSubmit={handleSubmit} style={{
        background: '#fff',
        padding: '20px',
        borderRadius: '10px',
        marginBottom: '30px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        maxWidth: '500px',
        width: '100%' // Ensure responsiveness
      }}>
        <h3 style={{ color: '#1976d2', textAlign: 'center' }}>➕ Add Product</h3>

        <input
          name="product_id"
          placeholder="Product ID"
          value={form.product_id}
          onChange={handleChange}
          required
          style={inputStyle}
        /><br />

        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
          style={inputStyle}
        /><br />

        <input
          name="stock"
          placeholder="Stock"
          type="number"
          value={form.stock}
          onChange={handleChange}
          required
          style={inputStyle}
        /><br />

        <input
          name="reorder_point"
          placeholder="Reorder Point"
          type="number"
          value={form.reorder_point}
          onChange={handleChange}
          required
          style={inputStyle}
        /><br />

        <input
          name="daily_sales"
          placeholder="Daily Sales (comma-separated)"
          value={form.daily_sales}
          onChange={handleChange}
          required
          style={inputStyle}
        /><br />

        <button type="submit" style={{
          background: '#1976d2',
          color: '#fff',
          padding: '10px 16px',
          borderRadius: '6px',
          border: 'none',
          cursor: 'pointer',
          width: '100%'
        }}>
          ➕ Add Product
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '10px',
  marginBottom: '10px',
  borderRadius: '5px',
  border: '1px solid #ccc'
};

export default AddProductForm;
