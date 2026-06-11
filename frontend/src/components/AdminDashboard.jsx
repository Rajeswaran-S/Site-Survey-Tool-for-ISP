import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthService from '../services/auth.service';
import SiteService from '../services/site.service';
import AdminUserManagement from './AdminUserManagement';
import SystemSettings from './SystemSettings';
import TrafficAnalytics from './TrafficAnalytics';
import ChecklistTemplateBuilder from './ChecklistTemplateBuilder';
import ChecklistResponseViewer from './ChecklistResponseViewer';
import DashboardSummary from './DashboardSummary';
import AuditLogViewer from './AuditLogViewer';
import RfImportTool from './RfImportTool';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(undefined);
    const [activeView, setActiveView] = useState('overview');
    const [statsData, setStatsData] = useState({
        totalUsers: 0,
        totalCampuses: 0,
        totalBuildings: 0,
        totalFloors: 0
    });

    useEffect(() => {
        const user = AuthService.getCurrentUser();
        if (user && user.role === 'ROLE_ADMIN') {
            setCurrentUser(user);
            fetchStats();
        } else {
            navigate('/');
        }
    }, [navigate]);

    const fetchStats = async () => {
        try {
            const res = await SiteService.getStats();
            setStatsData(res.data);
        } catch (err) {
            console.error('Error fetching stats:', err);
        }
    };

    const stats = [
        { label: 'Submissions', value: statsData.totalCampuses, icon: '📊' },
        { label: 'Total Users', value: statsData.totalUsers, icon: '👥' },
        { label: 'Buildings', value: statsData.totalBuildings, icon: '🏢' },
        { label: 'Floors', value: statsData.totalFloors, icon: '📶' }
    ];

    const renderActiveView = () => {
        switch (activeView) {
            case 'users':
                return <div className="content-card"><h3>User Management</h3><AdminUserManagement /></div>;
            case 'settings':
                return <div className="content-card"><h3>System Settings</h3><SystemSettings /></div>;
            case 'analytics':
                return <div className="content-card"><h3>Traffic Analytics</h3><TrafficAnalytics /></div>;
            case 'templates':
                return <div className="content-card"><h3>Checklist Templates</h3><ChecklistTemplateBuilder /></div>;
            case 'responses':
                return <div className="content-card"><h3>Checklist Responses</h3><ChecklistResponseViewer /></div>;
            case 'audit':
                return <div className="content-card"><h3>Audit Logs</h3><AuditLogViewer /></div>;
            default:
                return (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <div className="content-card">
                            <h3 style={{ marginBottom: '1rem' }}>Operations Command</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Manage system-wide site hierarchies, user access, and compliance checklists.</p>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <button
                                    onClick={() => navigate('/management')}
                                    className="btn-primary"
                                    style={{ height: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                >
                                    <span style={{ fontSize: '1.25rem' }}>📁</span>
                                    <span>Browse Submissions</span>
                                </button>
                                <button
                                    onClick={() => setActiveView('settings')}
                                    className="btn-primary"
                                    style={{ height: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid var(--border-color)' }}
                                >
                                    <span style={{ fontSize: '1.25rem' }}>⚙️</span>
                                    <span>Settings</span>
                                </button>
                                <button
                                    onClick={() => setActiveView('users')}
                                    className="btn-primary"
                                    style={{ height: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid var(--border-color)' }}
                                >
                                    <span style={{ fontSize: '1.25rem' }}>👥</span>
                                    <span>Users</span>
                                </button>
                                <button
                                    onClick={() => setActiveView('analytics')}
                                    className="btn-primary"
                                    style={{ height: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid var(--border-color)' }}
                                >
                                    <span style={{ fontSize: '1.25rem' }}>📈</span>
                                    <span>Analytics</span>
                                </button>
                                <button
                                    onClick={() => setActiveView('templates')}
                                    className="btn-primary"
                                    style={{ height: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid var(--border-color)' }}
                                >
                                    <span style={{ fontSize: '1.25rem' }}>✅</span>
                                    <span>Templates</span>
                                </button>
                                <button
                                    onClick={() => setActiveView('audit')}
                                    className="btn-primary"
                                    style={{ height: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                                >
                                    <span style={{ fontSize: '1.25rem' }}>📜</span>
                                    <span>Audit Logs</span>
                                </button>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <DashboardSummary />
                            <RfImportTool onImportSuccess={fetchStats} />
                        </div>
                    </div>
                );
        }
    };

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <header style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Administrator Console</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {activeView === 'overview' ? (
                        <span style={{ color: 'var(--text-muted)' }}>Welcome back, {currentUser?.username}</span>
                    ) : (
                        <button 
                            onClick={() => setActiveView('overview')} 
                            className="btn-primary"
                            style={{ width: 'auto', padding: '0.5rem 1rem', background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--accent-color)' }}
                        >
                            ← Back to Dashboard
                        </button>
                    )}
                </div>
            </header>

            <div className="stats-grid">
                {stats.map((stat, index) => (
                    <div key={index} className="stat-card">
                        <div style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{stat.icon}</div>
                        <div className="stat-label">{stat.label}</div>
                        <div className="stat-value">{stat.value}</div>
                    </div>
                ))}
            </div>

            {renderActiveView()}
        </div>
    );
};

export default AdminDashboard;
