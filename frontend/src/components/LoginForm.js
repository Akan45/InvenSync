import React, { useState } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const API_BASE = 'http://127.0.0.1:8000';

function LoginForm({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' });

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE}/auth/login`, form);
      const token = res.data.access_token;
      const decoded = jwtDecode(token);
      localStorage.setItem('token', token);
      localStorage.setItem('role', decoded.role);
      alert(`Welcome ${decoded.sub} (Role: ${decoded.role})`);
      onLogin();
    } catch (err) {
      alert('Login failed. Please check credentials.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '30px' }}>
      <h3>🔐 Login</h3>
      <input name="username" placeholder="Username" onChange={handleChange} required /><br />
      <input name="password" placeholder="Password" type="password" onChange={handleChange} required /><br />
      <button type="submit">Login</button>
    </form>
  );
}

export default LoginForm;
