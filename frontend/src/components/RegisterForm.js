import React, { useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://127.0.0.1:8000';

function RegisterForm({ onRegister }) {
  const [form, setForm] = useState({
    username: '',
    password: '',
    role: 'viewer',
  });

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/auth/register`, form);
      alert('Registration successful! Now log in.');
      onRegister(); // go back to login
    } catch (err) {
      alert('Registration failed. Try a different username.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '30px' }}>
      <h3>📝 Register</h3>
      <input name="username" placeholder="Username" onChange={handleChange} required /><br />
      <input name="password" type="password" placeholder="Password" onChange={handleChange} required /><br />
      <select name="role" onChange={handleChange}>
        <option value="viewer">Viewer</option>
        <option value="admin">Admin</option>
      </select><br />
      <button type="submit">Register</button>
    </form>
  );
}

export default RegisterForm;
