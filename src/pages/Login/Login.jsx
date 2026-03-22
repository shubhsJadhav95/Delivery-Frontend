import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isRegisterMode 
        ? 'http://localhost:8081/api/pharmacy/register' 
        : 'http://localhost:8081/api/pharmacy/login';

      const payload = isRegisterMode 
        ? { ...formData, role: 'admin' }
        : formData;

      const res = await axios.post(endpoint, payload);

      if (!isRegisterMode) {
        // Login successful - store token
        localStorage.setItem('token', res.data.token);
        toast.success('Login successful!');
        navigate('/');
      } else {
        // Registration successful
        toast.success('Registration successful! Please login.');
        setIsRegisterMode(false);
        setFormData({ email: '', password: '' });
      }

    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data?.message || err.message;
      toast.error(isRegisterMode ? 'Registration failed' : 'Login failed');
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegisterMode(!isRegisterMode);
    setFormData({ email: '', password: '' });
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-icon">🔐</div>
            <h1 className="login-title">
              {isRegisterMode ? 'Admin Registration' : 'Admin Login'}
            </h1>
            <p className="login-subtitle">
              {isRegisterMode 
                ? 'Create a new admin account' 
                : 'Access the admin dashboard'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-input"
                placeholder="admin@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                className="form-input"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>

            {isRegisterMode && (
              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirm Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  className="form-input"
                  placeholder="Confirm your password"
                  required
                  minLength={6}
                />
              </div>
            )}

            <button
              type="submit"
              className="login-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  {isRegisterMode ? 'Registering...' : 'Logging in...'}
                </>
              ) : (
                isRegisterMode ? 'Register Admin' : 'Login to Dashboard'
              )}
            </button>
          </form>

          <div className="login-footer">
            <p className="toggle-text">
              {isRegisterMode ? 'Already have an admin account?' : "Don't have an admin account?"}
              <button
                type="button"
                className="toggle-btn"
                onClick={toggleMode}
              >
                {isRegisterMode ? 'Login here' : 'Register here'}
              </button>
            </p>
          </div>

          <div className="admin-info">
            <div className="info-card">
              <h3>🔒 Admin Access Required</h3>
              <p>This portal is restricted to administrators only. You need admin privileges to access the dashboard and manage orders.</p>
              <div className="info-features">
                <div className="feature">
                  <span className="feature-icon">📦</span>
                  <span>Order Management</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">💊</span>
                  <span>Medicine Inventory</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">📊</span>
                  <span>Analytics & Reports</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
