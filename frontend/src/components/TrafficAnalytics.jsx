import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import AuthService from '../services/auth.service';
import { 
    ResponsiveContainer, LineChart, Line, BarChart, Bar, 
    XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';

const TrafficAnalytics = () => {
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
                console.error("Error fetching traffic logs:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const { chartData, barData, metrics } = useMemo(() => {
        if (!logs || logs.length === 0) return { chartData: [], barData: [], metrics: { total: 0, failed: 0, uniqueUsers: 0 } };

        const dateMap = {};
        const actionCounts = {};
        const uniqueUsers = new Set();
        let failed = 0;

        logs.forEach(log => {
            const date = new Date(log.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            
            if (!dateMap[date]) {
                dateMap[date] = { 
                    date, 
                    timestamp: new Date(log.timestamp).setHours(0,0,0,0), 
                    TotalActivity: 0, 
                    LoginSuccess: 0, 
                    LoginFailed: 0 
                };
            }
            
            dateMap[date].TotalActivity += 1;
            
            if (log.action === 'LOGIN_SUCCESS') dateMap[date].LoginSuccess += 1;
            if (log.action === 'LOGIN_FAILED') {
                dateMap[date].LoginFailed += 1;
                failed += 1;
            }

            if (!actionCounts[log.action]) actionCounts[log.action] = 0;
            actionCounts[log.action] += 1;

            if (log.username) uniqueUsers.add(log.username);
        });

        const chartData = Object.values(dateMap).sort((a, b) => a.timestamp - b.timestamp);

        const barData = Object.keys(actionCounts).map(action => ({
            name: action,
            count: actionCounts[action]
        })).sort((a, b) => b.count - a.count).slice(0, 5); // top 5 actions

        return {
            chartData,
            barData,
            metrics: {
                total: logs.length,
                failed,
                uniqueUsers: uniqueUsers.size
            }
        };
    }, [logs]);

    return (
        <div className="auth-card" style={{ maxWidth: '100%', animation: 'fadeIn 0.5s ease-out', textAlign: 'left' }}>
            <h3 style={{ marginBottom: '20px' }}>Traffic Analytics Dashboard</h3>
            
            {loading ? (
                <div style={{ padding: '60px', textAlign: 'center', opacity: 0.6 }}>Loading analytics...</div>
            ) : (
                <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', marginBottom: '30px' }}>
                        {/* Line Chart */}
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <h4 style={{ margin: '0 0 20px 0', fontSize: '1.1rem' }}>Overall Activity (Last 7 Days)</h4>
                            <div style={{ height: '300px', width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                        <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.5)'}} />
                                        <YAxis stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.5)'}} />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#1a1a2e', borderColor: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
                                            itemStyle={{ color: 'white' }}
                                        />
                                        <Legend />
                                        <Line type="monotone" dataKey="TotalActivity" stroke="#8884d8" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} name="Total Events" />
                                        <Line type="monotone" dataKey="LoginSuccess" stroke="#51cf66" strokeWidth={3} dot={{r: 4}} name="Logins" />
                                        <Line type="monotone" dataKey="LoginFailed" stroke="#ff6b6b" strokeWidth={3} dot={{r: 4}} name="Failed Logins" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Bar Chart */}
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <h4 style={{ margin: '0 0 20px 0', fontSize: '1.1rem' }}>Top System Actions</h4>
                            <div style={{ height: '300px', width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" horizontal={false} />
                                        <XAxis type="number" stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.5)'}} />
                                        <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.8)', fontSize: 12}} width={120} />
                                        <Tooltip 
                                            cursor={{fill: 'rgba(255,255,255,0.05)'}}
                                            contentStyle={{ backgroundColor: '#1a1a2e', borderColor: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
                                        />
                                        <Bar dataKey="count" fill="#ff8e8e" radius={[0, 4, 4, 0]} name="Occurrences" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '10px' }}>
                        <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '16px' }}>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#8884d8' }}>{metrics.total}</div>
                            <div style={{ fontSize: '0.85rem', opacity: 0.6 }}>Total Logged Actions</div>
                        </div>
                        <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '16px' }}>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#51cf66' }}>{metrics.uniqueUsers}</div>
                            <div style={{ fontSize: '0.85rem', opacity: 0.6 }}>Active Unique Users</div>
                        </div>
                        <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '16px' }}>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: metrics.failed > 0 ? '#ff6b6b' : '#51cf66' }}>{metrics.failed}</div>
                            <div style={{ fontSize: '0.85rem', opacity: 0.6 }}>Failed Authentications</div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default TrafficAnalytics;
