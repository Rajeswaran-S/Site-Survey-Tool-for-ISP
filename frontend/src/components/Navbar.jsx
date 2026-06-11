import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthService from '../services/auth.service';

const Navbar = () => {
    const [currentUser, setCurrentUser] = useState(undefined);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const user = AuthService.getCurrentUser();
        setCurrentUser(user || undefined);
    }, [location]);

    const logout = () => {
        AuthService.logout();
        setCurrentUser(undefined);
        navigate('/');
    };

    if (!currentUser) return null;

    const isAdmin = currentUser.role === 'ROLE_ADMIN';
    const isManager = currentUser.role === 'ROLE_MANAGER';
    const isUser = currentUser.role === 'ROLE_USER';

    const isActive = (path) => location.pathname === path;

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                SITE SURVEY TOOL
            </div>

            <nav style={{ flex: 1 }}>
                {isAdmin && (
                    <>
                        <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`}>
                            <span>📊</span> Dashboard
                        </Link>
                        <Link to="/management" className={`nav-link ${isActive('/management') ? 'active' : ''}`}>
                            <span>📁</span> Submissions
                        </Link>
                    </>
                )}
                {isManager && (
                    <>
                        <Link to="/manager" className={`nav-link ${isActive('/manager') ? 'active' : ''}`}>
                            <span>📊</span> Manager Dash
                        </Link>
                        <Link to="/management" className={`nav-link ${isActive('/management') ? 'active' : ''}`}>
                            <span>📁</span> Management
                        </Link>
                    </>
                )}
                {isUser && (
                    <>
                        <Link to="/user" className={`nav-link ${isActive('/user') ? 'active' : ''}`}>
                            <span>🏠</span> Home
                        </Link>
                        <Link to="/unified-submit" className={`nav-link ${isActive('/unified-submit') ? 'active' : ''}`}>
                            <span>➕</span> New Submission
                        </Link>
                        <Link to="/management" className={`nav-link ${isActive('/management') ? 'active' : ''}`}>
                            <span>📁</span> My Sites
                        </Link>
                    </>
                )}
            </nav>

            <div style={{ marginTop: 'auto', padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <div style={{ marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: '600' }}>{currentUser.username}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{currentUser.role.replace('ROLE_', '')}</div>
                </div>
                <button
                    onClick={logout}
                    className="btn-primary"
                    style={{ padding: '0.5rem', fontSize: '0.85rem' }}
                >
                    Logout
                </button>
            </div>
        </aside>
    );
};

export default Navbar;
