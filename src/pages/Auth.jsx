import { useState } from 'react';
import { api } from '../services/api';
import './Auth.css';

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        roleId: 3, // Default to Employee (3)
        departmentId: 1 // Default to Engineering (1)
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name.endsWith('Id') ? parseInt(value, 10) : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const response = await api.login({
                    email: formData.email,
                    password: formData.password
                });
                if (response && response.token) {
                    localStorage.setItem('authToken', response.token);
                    localStorage.setItem('userData', JSON.stringify(response.user));
                    // Force refresh to reload the whole app context with the new token
                    window.location.href = '/';
                } else {
                    throw new Error('Invalid server response');
                }
            } else {
                const response = await api.register({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    roleId: formData.roleId,
                    departmentId: formData.departmentId
                });
                if (response && response.token) {
                    localStorage.setItem('authToken', response.token);
                    localStorage.setItem('userData', JSON.stringify(response.user));
                    window.location.href = '/';
                } else {
                    throw new Error('Registration failed');
                }
            }
        } catch (err) {
            console.error(err);
            setError(err.message || 'An error occurred during authentication.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo">
                        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#004a90" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                            <line x1="12" y1="22.08" x2="12" y2="12" />
                        </svg>
                        <span>SAMS <strong>Portal</strong></span>
                    </div>
                    <h2 className="auth-title">{isLogin ? 'Sign In' : 'Create Account'}</h2>
                    <p className="auth-subtitle">
                        {isLogin ? 'Access your Smart Asset Management Portal' : 'Register a new employee account'}
                    </p>
                </div>

                <div className="auth-tabs">
                    <button
                        type="button"
                        className={`auth-tab-btn ${isLogin ? 'active' : ''}`}
                        onClick={() => { setIsLogin(true); setError(null); }}
                    >
                        Sign In
                    </button>
                    <button
                        type="button"
                        className={`auth-tab-btn ${!isLogin ? 'active' : ''}`}
                        onClick={() => { setIsLogin(false); setError(null); }}
                    >
                        Register
                    </button>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="auth-field">
                            <label className="auth-label">Full Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="auth-input"
                                placeholder="John Doe"
                                required
                            />
                        </div>
                    )}

                    <div className="auth-field">
                        <label className="auth-label">Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="auth-input"
                            placeholder="user@example.com"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label className="auth-label">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="auth-input"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    {!isLogin && (
                        <>
                            <div className="auth-field">
                                <label className="auth-label">Role</label>
                                <select
                                    name="roleId"
                                    value={formData.roleId}
                                    onChange={handleChange}
                                    className="auth-input"
                                >
                                    <option value={1}>Admin</option>
                                    <option value={2}>Technician</option>
                                    <option value={3}>Employee</option>
                                </select>
                            </div>

                            <div className="auth-field">
                                <label className="auth-label">Department</label>
                                <select
                                    name="departmentId"
                                    value={formData.departmentId}
                                    onChange={handleChange}
                                    className="auth-input"
                                >
                                    <option value={1}>Engineering</option>
                                    <option value={2}>Operations</option>
                                    <option value={3}>HR</option>
                                    <option value={4}>Marketing / Sales</option>
                                </select>
                            </div>
                        </>
                    )}

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? 'Authenticating...' : isLogin ? 'Sign In' : 'Register Account'}
                    </button>
                </form>
            </div>
        </div>
    );
}
