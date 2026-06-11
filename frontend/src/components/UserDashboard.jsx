import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthService from '../services/auth.service';

const UserDashboard = () => {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(undefined);

    useEffect(() => {
        const user = AuthService.getCurrentUser();
        if (user) {
            setCurrentUser(user);
        } else {
            navigate('/');
        }
    }, [navigate]);

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <header style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>User Dashboard</h1>
                <p style={{ color: 'var(--text-muted)' }}>Welcome back, {currentUser?.username}. Control your site surveys and submissions.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                {/* Submit New Site Card */}
                <div className="content-card" style={{ borderTop: '4px solid var(--primary-color)' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>📍</div>
                    <h3 style={{ marginBottom: '0.75rem' }}>New Site Submission</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem', lineHeight: '1.6' }}>
                        Create a complete site hierarchy: Campus, Building, and Floor with floor plan visualization in one unified workflow.
                    </p>
                    <button
                        onClick={() => navigate('/unified-submit')}
                        className="btn-primary"
                    >
                        Start New Submission
                    </button>
                </div>

                {/* Manage My Sites Card */}
                <div className="content-card">
                    <div style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>📂</div>
                    <h3 style={{ marginBottom: '0.75rem' }}>My Survey Portfolio</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem', lineHeight: '1.6' }}>
                        Review your existing submissions, manage floor plans, and perform bulk imports for large-scale data sets.
                    </p>
                    <button
                        onClick={() => navigate('/management')}
                        className="btn-primary"
                        style={{ background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid var(--border-color)' }}
                    >
                        Browse Site Porfolio
                    </button>
                </div>
            </div>

            {/* Quick Tips / Info Section */}
            <div className="content-card" style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'rgba(0, 102, 204, 0.05)', borderColor: 'rgba(0, 102, 204, 0.2)' }}>
                <div style={{ fontSize: '1.5rem' }}>💡</div>
                <div>
                    <h4 style={{ marginBottom: '0.25rem', color: 'var(--accent-color)' }}>Efficiency Tip</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Use the <strong>Bulk Import</strong> feature to upload hundreds of data points simultaneously via CSV/Excel after creating your floors.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
