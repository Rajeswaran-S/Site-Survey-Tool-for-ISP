import React from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthService from '../services/auth.service';
import RfOverlay from './RfOverlay';

const FloorDetails = ({ selectedFloor, isAdmin }) => {
    const navigate = useNavigate();
    const [signals, setSignals] = React.useState([]);

    React.useEffect(() => {
        if (selectedFloor && selectedFloor.id) {
            const fetchSignals = async () => {
                try {
                    const user = AuthService.getCurrentUser();
                    const header = user ? { Authorization: 'Bearer ' + user.token } : {};
                    const res = await axios.get(`http://localhost:8081/api/rf/signals/floor/${selectedFloor.id}`, { headers: header });
                    setSignals(res.data);
                } catch (err) {
                    console.error("Error fetching RF signals:", err);
                }
            };
            fetchSignals();
        }
    }, [selectedFloor]);

    if (!selectedFloor) return null;

    return (
        <div className="auth-card" style={{ maxWidth: '100%', marginTop: '20px', textAlign: 'left', animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
                <h3 style={{ margin: 0 }}>Floor {selectedFloor.number} Details</h3>
                <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', padding: '4px 10px', borderRadius: '4px' }}>
                    {selectedFloor.floorPlanUrl ? 'Plan Uploaded' : 'No Plan'}
                </span>
            </div>

            <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '300px' }}>
                    <p style={{ opacity: 0.8, fontSize: '0.9rem' }}>File Name: <span style={{ fontFamily: 'monospace', background: 'rgba(0,0,0,0.2)', padding: '2px 6px', borderRadius: '4px' }}>{selectedFloor.floorPlanUrl || 'None'}</span></p>

                    {selectedFloor.floorPlanUrl ? (
                        <div style={{ marginTop: '15px', border: '1px solid rgba(255,255,255,0.1)', padding: '10px', borderRadius: '12px', background: 'rgba(0,0,0,0.3)' }}>
                            <div style={{ position: 'relative' }}>
                                <img
                                    src={`http://localhost:8081/api/upload/floor-plan/view/${selectedFloor.id}`}
                                    alt="Floor Plan"
                                    style={{ maxWidth: '100%', maxHeight: '500px', borderRadius: '8px', display: 'block', margin: '0 auto', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                                />
                                <RfOverlay signals={signals} />
                            </div>
                        </div>
                    ) : (
                        <div style={{ marginTop: '15px', height: '300px', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'rgba(255,255,255,0.2)', gap: '10px' }}>
                            <span style={{ fontSize: '3rem' }}>📁</span>
                            <span>No floor plan image available</span>
                        </div>
                    )}
                </div>

                {(selectedFloor.floorPlanUrl && (isAdmin || !isAdmin)) && (
                    <div style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <h4 style={{ margin: '0 0 15px 0', fontSize: '1.1rem' }}>Floor Actions</h4>
                            {!isAdmin && (
                                <button
                                    className="auth-btn"
                                    style={{ margin: '0 0 10px 0' }}
                                    onClick={() => navigate(`/upload-plan/${selectedFloor.id}`)}
                                >
                                    Upload Plan
                                </button>
                            )}
                            <button
                                className="auth-btn"
                                style={{ margin: '0 0 10px 0', background: '#4dabf7' }}
                                onClick={() => navigate(`/labeler/${selectedFloor.id}`)}
                            >
                                Manage Labels
                            </button>
                            {!isAdmin && (
                                <button
                                    className="auth-btn"
                                    style={{ margin: 0, background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.1)' }}
                                    onClick={() => navigate(`/bulk-import/${selectedFloor.id}`)}
                                >
                                    Import Spaces
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FloorDetails;
