import React from 'react';

const SystemSettings = () => {
    return (
        <div className="auth-card" style={{ maxWidth: '100%', animation: 'fadeIn 0.5s ease-out', textAlign: 'left' }}>
            <h3 style={{ marginBottom: '20px' }}>System Settings</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <h4 style={{ marginTop: 0 }}>General Configuration</h4>
                    <p style={{ opacity: 0.6, fontSize: '0.85rem' }}>Basic system operations and environment variables.</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '15px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                            <span>Maintenance Mode</span>
                            <span style={{ color: '#ff6b6b' }}>OFF</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                            <span>Public Registration</span>
                            <span style={{ color: '#51cf66' }}>ON</span>
                        </div>
                    </div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <h4 style={{ marginTop: 0 }}>Storage Settings</h4>
                    <p style={{ opacity: 0.6, fontSize: '0.85rem' }}>Management of physical file storage and disk limits.</p>
                    <div style={{ marginTop: '15px' }}>
                        <div style={{ height: '8px', width: '100%', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '10px' }}>
                            <div style={{ height: '100%', width: '45%', background: 'var(--accent-color)', borderRadius: '4px' }}></div>
                        </div>
                        <span style={{ fontSize: '0.85rem', opacity: 0.6 }}>450GB of 1TB used</span>
                    </div>
                </div>
            </div>
            <button className="auth-btn" style={{ maxWidth: '200px', marginTop: '30px' }}>Save All Changes</button>
        </div>
    );
};

export default SystemSettings;
