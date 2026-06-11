import React, { useState, useEffect } from 'react';
import SiteService from '../services/site.service';

const AdminUserManagement = ({ readOnly = false }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [allCampuses, setAllCampuses] = useState([]);
    const [editingUser, setEditingUser] = useState(null);
    const [showSiteModal, setShowSiteModal] = useState(false);

    useEffect(() => {
        fetchUsers();
        fetchCampuses();
    }, []);

    const fetchCampuses = async () => {
        try {
            const res = await SiteService.getAllCampuses();
            setAllCampuses(res.data);
        } catch (err) {
            console.error('Error fetching campuses:', err);
        }
    };

    const fetchUsers = async () => {
        try {
            setError(null);
            const res = await SiteService.getAllUsers();
            console.log('Fetched users:', res.data);
            setUsers(res.data);
        } catch (err) {
            console.error('Error fetching users:', err);
            const status = err.response?.status ? `(${err.response.status}) ` : '';
            setError(status + (err.response?.data?.message || err.response?.data || err.message || 'Failed to fetch users'));
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (userId) => {
        try {
            await SiteService.toggleUserStatus(userId);
            fetchUsers(); // Refresh list
        } catch (err) {
            alert('Error updating status: ' + (err.response?.data?.message || err.message));
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            return;
        }

        try {
            await SiteService.deleteUser(userId);
            fetchUsers(); // Refresh list
        } catch (err) {
            alert('Error deleting user: ' + (err.response?.data?.message || err.message));
        }
    };

    const handleToggleSite = async (campusId) => {
        if (!editingUser) return;
        
        const isAssigned = editingUser.accessibleCampuses?.some(c => c.id === campusId);
        
        try {
            if (isAssigned) {
                await SiteService.revokeCampus(editingUser.id, campusId);
            } else {
                await SiteService.assignCampus(editingUser.id, campusId);
            }
            
            // Re-fetch users to update the editingUser state in the list
            // In a real app we might just update local state for speed
            const res = await SiteService.getAllUsers();
            setUsers(res.data);
            const updatedUser = res.data.find(u => u.id === editingUser.id);
            setEditingUser(updatedUser);
        } catch (err) {
            alert('Error updating site access: ' + (err.response?.data?.message || err.message));
        }
    };

    return (
        <div className="auth-card" style={{ maxWidth: '100%', animation: 'fadeIn 0.5s ease-out', textAlign: 'left' }}>
            <h3 style={{ marginBottom: '20px' }}>User Management</h3>
            {error && <p style={{ color: '#ff6b6b', background: 'rgba(255,107,107,0.1)', padding: '10px', borderRadius: '8px' }}>{error}</p>}

            {loading ? (
                <p>Loading users...</p>
            ) : users.length === 0 ? (
                <p style={{ opacity: 0.6 }}>No users found in the system.</p>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                                <th style={{ padding: '12px 10px', textAlign: 'left' }}>ID</th>
                                <th style={{ padding: '12px 10px', textAlign: 'left' }}>Username</th>
                                <th style={{ padding: '12px 10px', textAlign: 'left' }}>Email</th>
                                <th style={{ padding: '12px 10px', textAlign: 'left' }}>Role</th>
                                <th style={{ padding: '12px 10px', textAlign: 'center' }}>Status</th>
                                {!readOnly && <th style={{ padding: '12px 10px', textAlign: 'center' }}>Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={{ padding: '12px 10px' }}>{user.id}</td>
                                    <td style={{ padding: '12px 10px', fontWeight: 'bold' }}>{user.username}</td>
                                    <td style={{ padding: '12px 10px' }}>{user.email}</td>
                                    <td style={{ padding: '12px 10px' }}>
                                        <span style={{
                                            padding: '4px 8px',
                                            borderRadius: '4px',
                                            fontSize: '0.75rem',
                                            background: user.role === 'ROLE_ADMIN' ? 'rgba(255,107,107,0.2)' : 'rgba(255,255,255,0.1)',
                                            color: user.role === 'ROLE_ADMIN' ? '#ff6b6b' : 'white'
                                        }}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                                        <span style={{
                                            color: user.enabled ? '#51cf66' : '#ff6b6b',
                                            fontWeight: '600'
                                        }}>
                                            {user.enabled ? '● Active' : '● Inactive'}
                                        </span>
                                    </td>
                                    {!readOnly && (
                                        <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                <button
                                                    onClick={() => handleToggleStatus(user.id)}
                                                    style={{
                                                        background: user.enabled ? 'rgba(255, 107, 107, 0.1)' : 'rgba(81, 207, 102, 0.1)',
                                                        color: user.enabled ? '#ff6b6b' : '#51cf66',
                                                        border: 'none',
                                                        padding: '5px 10px',
                                                        borderRadius: '6px',
                                                        fontSize: '0.75rem',
                                                        cursor: 'pointer',
                                                        fontWeight: '600'
                                                    }}
                                                >
                                                    {user.enabled ? 'Deactivate' : 'Activate'}
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setEditingUser(user);
                                                        setShowSiteModal(true);
                                                    }}
                                                    style={{
                                                        background: 'rgba(77, 171, 247, 0.1)',
                                                        color: '#4dabf7',
                                                        border: 'none',
                                                        padding: '5px 10px',
                                                        borderRadius: '6px',
                                                        fontSize: '0.75rem',
                                                        cursor: 'pointer',
                                                        fontWeight: '600'
                                                    }}
                                                >
                                                    🌐 Sites ({user.accessibleCampuses?.length || 0})
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteUser(user.id)}
                                                    style={{
                                                        background: 'rgba(255, 255, 255, 0.05)',
                                                        color: 'white',
                                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                                        padding: '5px 10px',
                                                        borderRadius: '6px',
                                                        fontSize: '0.75rem',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showSiteModal && editingUser && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center',
                    zIndex: 1000, backdropFilter: 'blur(5px)'
                }}>
                    <div className="auth-card" style={{ width: '400px', margin: 0 }}>
                        <h3>Manage Site Access</h3>
                        <p style={{ fontSize: '0.85rem', opacity: 0.7, marginBottom: '20px' }}>
                            Grant or revoke <b>{editingUser.username}</b> access to specific campuses.
                        </p>
                        
                        <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '20px' }}>
                            {allCampuses.length === 0 ? (
                                <p style={{ opacity: 0.5 }}>No campuses available to assign.</p>
                            ) : (
                                allCampuses.map(campus => {
                                    const isAssigned = editingUser.accessibleCampuses?.some(c => c.id === campus.id);
                                    return (
                                        <div key={campus.id} style={{ 
                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                                            padding: '10px', background: 'rgba(255,255,255,0.05)', 
                                            borderRadius: '8px', marginBottom: '8px' 
                                        }}>
                                            <span>{campus.name}</span>
                                            <button 
                                                onClick={() => handleToggleSite(campus.id)}
                                                style={{
                                                    background: isAssigned ? '#ff6b6b' : '#51cf66',
                                                    color: 'white', border: 'none', padding: '4px 10px',
                                                    borderRadius: '4px', fontSize: '0.7rem', cursor: 'pointer'
                                                }}
                                            >
                                                {isAssigned ? 'Revoke' : 'Grant'}
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        <button 
                            onClick={() => setShowSiteModal(false)}
                            className="auth-btn"
                            style={{ width: '100%' }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUserManagement;
