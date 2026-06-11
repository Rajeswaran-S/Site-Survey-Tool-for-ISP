import React, { useEffect, useState } from 'react';
import ChecklistService from '../services/checklist.service';

const DashboardSummary = () => {
    const [stats, setStats] = useState({
        totalTemplates: 0,
        totalResponses: 0,
        completed: 0,
        draft: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await ChecklistService.getChecklistStats();
                setStats(res.data);
            } catch (err) {
                console.error('Error fetching checklist stats', err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return <div style={{ color: 'white', textAlign: 'center', padding: '20px' }}>Loading Stats...</div>;
    }

    const statCards = [
        { label: 'Checklist Templates', value: stats.totalTemplates, icon: '📝', color: '#4dabf7' },
        { label: 'Total Responses', value: stats.totalResponses, icon: '📋', color: '#ff922b' },
        { label: 'Completed Surveys', value: stats.completed, icon: '✅', color: '#51cf66' },
        { label: 'Drafts Pending', value: stats.draft, icon: '⏳', color: '#ff6b6b' },
    ];

    return (
        <div style={{ marginBottom: '30px' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.4rem' }}>Summary Dashboards</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                {statCards.map((stat, index) => (
                    <div 
                        key={index} 
                        className="auth-card" 
                        style={{ 
                            padding: '20px', 
                            textAlign: 'center', 
                            margin: 0, 
                            borderTop: `4px solid ${stat.color}`,
                            transition: 'transform 0.3s' 
                        }} 
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'} 
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        <div style={{ fontSize: '2rem', marginBottom: '10px' }}>{stat.icon}</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{stat.value}</div>
                        <div style={{ opacity: 0.8, fontSize: '0.9rem', marginTop: '5px' }}>{stat.label}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DashboardSummary;
