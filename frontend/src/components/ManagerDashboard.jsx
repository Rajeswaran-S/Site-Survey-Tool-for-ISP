import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthService from '../services/auth.service';
import SiteService from '../services/site.service';
import SubmissionTable from './SubmissionTable';
import AdminUserManagement from './AdminUserManagement';
import ChecklistResponseForm from './ChecklistResponseForm';
import DashboardSummary from './DashboardSummary';

const ManagerDashboard = () => {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(undefined);
    const [campuses, setCampuses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('submissions');

    useEffect(() => {
        const user = AuthService.getCurrentUser();
        if (user && (user.role === 'ROLE_MANAGER' || user.role === 'ROLE_ADMIN')) {
            setCurrentUser(user);
            loadData();
        } else {
            navigate('/');
        }
    }, [navigate]);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await SiteService.getAllCampuses();
            setCampuses(res.data);
        } catch (err) {
            console.error('Error loading data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (campusId) => {
        if (window.confirm('Are you sure you want to delete this submission?')) {
            try {
                await SiteService.deleteCampus(campusId);
                loadData();
            } catch (err) {
                alert('Error deleting submission');
            }
        }
    };

    const getFlattenedSubmissions = () => {
        let submissions = [];
        campuses.forEach(campus => {
            if (!campus.buildings || campus.buildings.length === 0) {
                submissions.push({
                    id: `c-${campus.id}`,
                    realCampusId: campus.id,
                    campusName: campus.name,
                    buildingName: 'N/A',
                    floorNumber: 'N/A',
                    floorPlanUrl: null,
                    owner: campus.owner?.username || 'Unknown'
                });
            } else {
                campus.buildings.forEach(building => {
                    if (!building.floors || building.floors.length === 0) {
                        submissions.push({
                            id: `c-${campus.id}-b-${building.id}`,
                            realCampusId: campus.id,
                            campusName: campus.name,
                            buildingName: building.name,
                            floorNumber: 'N/A',
                            floorPlanUrl: null,
                            owner: campus.owner?.username || 'Unknown'
                        });
                    } else {
                        building.floors.forEach(floor => {
                            submissions.push({
                                id: `${campus.id}-${building.id}-${floor.id}`,
                                realCampusId: campus.id,
                                realFloorId: floor.id,
                                campusName: campus.name,
                                buildingName: building.name,
                                floorNumber: floor.number,
                                floorPlanUrl: floor.floorPlanUrl,
                                spaceCount: floor.spaces ? floor.spaces.length : 0,
                                spaces: floor.spaces || [],
                                owner: campus.owner?.username || 'Unknown'
                            });
                        });
                    }
                });
            }
        });
        return submissions;
    };

    if (loading && campuses.length === 0) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <div style={{ color: 'var(--accent-color)', fontWeight: '600' }}>Loading system data...</div>
            </div>
        );
    }

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Management Overview</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Project Manager Console: {currentUser?.username}</p>
                </div>
                <button
                    onClick={() => navigate('/management')}
                    className="btn-primary"
                    style={{ width: 'auto', padding: '0.75rem 1.5rem' }}
                >
                    View Hierarchy
                </button>
            </header>

            <div className="content-card" style={{ marginBottom: '2rem', padding: '0' }}>
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', padding: '0 1.5rem' }}>
                    <button
                        onClick={() => setActiveTab('submissions')}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: activeTab === 'submissions' ? 'var(--accent-color)' : 'var(--text-muted)',
                            padding: '1.25rem 1rem',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            borderBottom: activeTab === 'submissions' ? '2px solid var(--accent-color)' : '2px solid transparent',
                            transition: 'var(--transition)'
                        }}
                    >
                        Submissions
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: activeTab === 'users' ? 'var(--accent-color)' : 'var(--text-muted)',
                            padding: '1.25rem 1rem',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            borderBottom: activeTab === 'users' ? '2px solid var(--accent-color)' : '2px solid transparent',
                            transition: 'var(--transition)'
                        }}
                    >
                        Personnel
                    </button>
                </div>
                
                <div style={{ padding: '1.5rem' }}>
                    {activeTab === 'submissions' && (
                        <SubmissionTable
                            submissions={getFlattenedSubmissions()}
                            onDelete={handleDelete}
                        />
                    )}
                    {activeTab === 'users' && <AdminUserManagement readOnly={true} />}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                <div className="content-card">
                    <h3 style={{ marginBottom: '1rem' }}>Project Lead Profile</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Identifier:</span>
                            <span>{currentUser?.username}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Email/Point of Contact:</span>
                            <span>{currentUser?.email}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Access Level:</span>
                            <span style={{ color: 'var(--accent-color)', fontWeight: '600' }}>{currentUser?.role?.replace('ROLE_', '')}</span>
                        </div>
                    </div>
                </div>
                <div style={{ background: 'transparent', padding: '0' }}>
                    <DashboardSummary />
                </div>
            </div>
        </div>
    );
};

export default ManagerDashboard;
