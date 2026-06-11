import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AuthService from '../services/auth.service';

const AuditLogViewer = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const authHeader = () => {
        const user = AuthService.getCurrentUser();
        return user ? { Authorization: 'Bearer ' + user.token } : {};
    };

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await axios.get('http://localhost:8081/api/admin/audit/logs', { headers: authHeader() });
                setLogs(res.data);
            } catch (err) {
                console.error("Error fetching audit logs:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    if (loading) return <div style={{ color: 'white' }}>Loading audit logs...</div>;

    return (
        <div style={{ color: 'white', animation: 'fadeIn 0.5s' }}>
            <h3 style={{ marginBottom: '20px' }}>System Audit Logs</h3>
            <div className="auth-card" style={{ padding: '0', overflow: 'hidden', margin: 0, maxWidth: '100%' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: 'rgba(255,255,255,0.1)' }}>
                        <tr>
                            <th style={{ padding: '15px' }}>Timestamp</th>
                            <th style={{ padding: '15px' }}>User</th>
                            <th style={{ padding: '15px' }}>Action</th>
                            <th style={{ padding: '15px', whiteSpace: 'nowrap' }}>IP Address</th>
                            <th style={{ padding: '15px' }}>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map((log, index) => (
                            <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '12px 15px', fontSize: '0.85rem' }}>{new Date(log.timestamp).toLocaleString()}</td>
                                <td style={{ padding: '12px 15px' }}><strong>{log.username}</strong></td>
                                <td style={{ padding: '12px 15px' }}>
                                    <span style={{ 
                                        padding: '4px 8px', 
                                        borderRadius: '4px', 
                                        fontSize: '0.75rem', 
                                        fontWeight: 'bold',
                                        background: log.action.includes('FAILED') ? 'rgba(255,107,107,0.2)' : 'rgba(81,207,102,0.2)',
                                        color: log.action.includes('FAILED') ? '#ff6b6b' : '#51cf66'
                                    }}>
                                        {log.action}
                                    </span>
                                </td>
                                <td style={{ padding: '12px 15px', fontSize: '0.85rem', opacity: 0.7, whiteSpace: 'nowrap' }}>{log.ipAddress}</td>
                                <td style={{ padding: '12px 15px', fontSize: '0.85rem', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={log.details}>
                                    {log.details}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {logs.length === 0 && <div style={{ padding: '40px', textAlign: 'center', opacity: 0.5 }}>No logs found.</div>}
            </div>
        </div>
    );
};

export default AuditLogViewer;
