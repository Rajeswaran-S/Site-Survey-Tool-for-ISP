import React, { useState, useEffect } from 'react';
import SiteService from '../services/site.service';
import AuthService from '../services/auth.service';
import SubmissionTable from './SubmissionTable';
import HierarchyTree from './HierarchyTree';
import FloorDetails from './FloorDetails';

const HierarchyManager = () => {
    const [campuses, setCampuses] = useState([]);
    const [selectedCampus, setSelectedCampus] = useState(null);
    const [selectedBuilding, setSelectedBuilding] = useState(null);
    const [selectedFloor, setSelectedFloor] = useState(null);

    const [newCampus, setNewCampus] = useState({ name: '', description: '' });
    const [newBuilding, setNewBuilding] = useState({ name: '', address: '' });
    const [newFloor, setNewFloor] = useState({ number: '' });

    const [isAdmin, setIsAdmin] = useState(false);
    const [viewMode, setViewMode] = useState('hierarchy'); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = AuthService.getCurrentUser();
        if (user && user.role === 'ROLE_ADMIN') {
            setIsAdmin(true);
            setViewMode('list');
        }
        loadCampuses();
    }, []);

    const loadCampuses = async () => {
        setLoading(true);
        try {
            const res = await SiteService.getAllCampuses();
            setCampuses(res.data);

            if (selectedCampus) {
                const updatedCampus = res.data.find(c => c.id === selectedCampus.id);
                if (updatedCampus) {
                    setSelectedCampus(updatedCampus);
                    if (selectedBuilding) {
                        const updatedBuilding = updatedCampus.buildings?.find(b => b.id === selectedBuilding.id);
                        if (updatedBuilding) {
                            setSelectedBuilding(updatedBuilding);
                            if (selectedFloor) {
                                const updatedFloor = updatedBuilding.floors?.find(f => f.id === selectedFloor.id);
                                if (updatedFloor) setSelectedFloor(updatedFloor);
                            }
                        }
                    }
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCampus = async (e) => {
        e.preventDefault();
        try {
            await SiteService.createCampus(newCampus);
            setNewCampus({ name: '', description: '' });
            loadCampuses();
        } catch (err) {
            alert('Error creating campus');
        }
    };

    const handleAddBuilding = async (e) => {
        e.preventDefault();
        try {
            await SiteService.addBuilding(selectedCampus.id, newBuilding);
            setNewBuilding({ name: '', address: '' });
            loadCampuses();
        } catch (err) {
            alert('Error adding building');
        }
    };

    const handleAddFloor = async (e) => {
        e.preventDefault();
        try {
            await SiteService.addFloor(selectedBuilding.id, newFloor);
            setNewFloor({ number: '' });
            loadCampuses();
        } catch (err) {
            alert('Error adding floor');
        }
    };

    const handleDelete = async (campusId) => {
        if (window.confirm('Are you sure you want to delete this submission? This will remove all associated buildings, floors, and images.')) {
            try {
                await SiteService.deleteCampus(campusId);
                if (selectedCampus?.id === campusId) {
                    setSelectedCampus(null);
                    setSelectedBuilding(null);
                    setSelectedFloor(null);
                }
                loadCampuses();
            } catch (err) {
                alert('Error deleting submission: ' + (err.response?.data?.message || err.message));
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
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <div style={{ color: 'var(--accent-color)', fontWeight: '600' }}>Loading environment data...</div>
            </div>
        );
    }

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Site Infrastructure Management</h1>
                    <p style={{ color: 'var(--text-muted)' }}>{isAdmin ? 'System-wide Hierarchy Controls' : 'Survey Portfolio Management'}</p>
                </div>

                <div style={{ display: 'flex', gap: '1rem', background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '0.75rem', border: '1px solid var(--border-color)' }}>
                    <button
                        onClick={() => setViewMode('list')}
                        style={{
                            padding: '0.5rem 1.25rem',
                            border: 'none',
                            borderRadius: '0.5rem',
                            background: viewMode === 'list' ? 'var(--primary-color)' : 'transparent',
                            color: '#fff',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'var(--transition)'
                        }}
                    >
                        List View
                    </button>
                    <button
                        onClick={() => setViewMode('hierarchy')}
                        style={{
                            padding: '0.5rem 1.25rem',
                            border: 'none',
                            borderRadius: '0.5rem',
                            background: viewMode === 'hierarchy' ? 'var(--primary-color)' : 'transparent',
                            color: '#fff',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'var(--transition)'
                        }}
                    >
                        Hierarchy View
                    </button>
                </div>
            </header>

            {viewMode === 'list' ? (
                <div className="content-card">
                    <SubmissionTable
                        submissions={getFlattenedSubmissions()}
                        onDelete={handleDelete}
                    />
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <div className="content-card" style={{ padding: '0' }}>
                            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                                <h3 style={{ fontSize: '1.1rem' }}>Navigation Tree</h3>
                            </div>
                            <div style={{ padding: '1.5rem' }}>
                                <HierarchyTree
                                    campuses={campuses}
                                    selectedCampus={selectedCampus}
                                    selectedBuilding={selectedBuilding}
                                    selectedFloor={selectedFloor}
                                    onSelectCampus={(c) => { setSelectedCampus(c); setSelectedBuilding(null); setSelectedFloor(null); }}
                                    onSelectBuilding={(b) => { setSelectedBuilding(b); setSelectedFloor(null); }}
                                    onSelectFloor={(f) => setSelectedFloor(f)}
                                    isAdmin={isAdmin}
                                />
                            </div>
                        </div>

                        {!isAdmin && (
                            <div className="content-card">
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>Hierarchy Expansion</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label">New Campus Entity</label>
                                        <form onSubmit={handleCreateCampus} style={{ display: 'flex', gap: '0.5rem' }}>
                                            <input type="text" placeholder="Campus Name" value={newCampus.name} onChange={e => setNewCampus({ ...newCampus, name: e.target.value })} required />
                                            <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '0 1rem' }}>+</button>
                                        </form>
                                    </div>

                                    {selectedCampus && (
                                        <div className="input-group">
                                            <label className="input-label">Add Building to {selectedCampus.name}</label>
                                            <form onSubmit={handleAddBuilding} style={{ display: 'flex', gap: '0.5rem' }}>
                                                <input type="text" placeholder="Building Name" value={newBuilding.name} onChange={e => setNewBuilding({ ...newBuilding, name: e.target.value })} required />
                                                <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '0 1rem' }}>+</button>
                                            </form>
                                        </div>
                                    )}

                                    {selectedBuilding && (
                                        <div className="input-group">
                                            <label className="input-label">Add Level to {selectedBuilding.name}</label>
                                            <form onSubmit={handleAddFloor} style={{ display: 'flex', gap: '0.5rem' }}>
                                                <input type="text" placeholder="e.g. L3" value={newFloor.number} onChange={e => setNewFloor({ ...newFloor, number: e.target.value })} required />
                                                <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '0 1rem' }}>+</button>
                                            </form>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <FloorDetails
                            selectedFloor={selectedFloor}
                            isAdmin={isAdmin}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default HierarchyManager;
