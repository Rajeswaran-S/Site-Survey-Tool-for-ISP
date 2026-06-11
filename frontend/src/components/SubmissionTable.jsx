import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SubmissionTable = ({ submissions, onDelete }) => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredSubmissions = submissions.filter(sub =>
        sub.campusName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.buildingName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.owner.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Active Site Submissions</h3>
                <div style={{ position: 'relative', width: '300px' }}>
                    <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
                    <input
                        type="text"
                        placeholder="Search sites or owners..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ paddingLeft: '40px', borderRadius: '0.75rem' }}
                    />
                </div>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Owner</th>
                            <th>Campus</th>
                            <th>Building</th>
                            <th>Floor Details</th>
                            <th>Plan View</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSubmissions.length > 0 ? filteredSubmissions.map((sub) => (
                            <tr key={sub.id}>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'var(--primary-color)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                            {sub.owner.charAt(0).toUpperCase()}
                                        </div>
                                        <span style={{ fontWeight: '500' }}>{sub.owner}</span>
                                    </div>
                                </td>
                                <td style={{ fontWeight: '600', color: 'var(--accent-color)' }}>{sub.campusName}</td>
                                <td>{sub.buildingName}</td>
                                <td>
                                    <div style={{ marginBottom: '8px' }}>
                                        <span style={{ padding: '4px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', fontSize: '0.8rem', fontWeight: '600' }}>
                                            Lvl {sub.floorNumber}
                                        </span>
                                        {sub.spaceCount > 0 && (
                                            <span style={{ marginLeft: '8px', color: 'var(--success)', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                • {sub.spaceCount} Nodes
                                            </span>
                                        )}
                                    </div>
                                    {sub.spaces && sub.spaces.length > 0 && (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                            {sub.spaces.slice(0, 3).map(space => (
                                                <span key={space.id} style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                                    {space.name}{sub.spaces.indexOf(space) < 2 && sub.spaces.length > 2 ? ',' : ''}
                                                </span>
                                            ))}
                                            {sub.spaces.length > 3 && <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>+{sub.spaces.length - 3} more</span>}
                                        </div>
                                    )}
                                </td>
                                <td>
                                    {sub.floorPlanUrl ? (
                                        <div 
                                            onClick={() => window.open(`http://localhost:8081/api/upload/floor-plan/view/${sub.realFloorId}`, '_blank')}
                                            style={{ cursor: 'pointer', position: 'relative', width: '48px', height: '48px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}
                                        >
                                            <img
                                                src={`http://localhost:8081/api/upload/floor-plan/view/${sub.realFloorId}`}
                                                alt="Plan Preview"
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: 0, transition: 'opacity 0.2s' }} onMouseEnter={e => e.currentTarget.style.opacity = 1} onMouseLeave={e => e.currentTarget.style.opacity = 0}>
                                                <span style={{ fontSize: '0.8rem' }}>👁️</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <span style={{ opacity: 0.3, fontSize: '0.75rem' }}>Empty</span>
                                    )}
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                        {sub.realFloorId && (
                                            <button
                                                onClick={() => navigate(`/labeler/${sub.realFloorId}`)}
                                                className="btn-primary"
                                                style={{ width: 'auto', padding: '6px 12px', fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid var(--border-color)' }}
                                            >
                                                Manage
                                            </button>
                                        )}
                                        <button
                                            onClick={() => onDelete(sub.realCampusId)}
                                            className="btn-primary"
                                            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                    No site records found Matching your search.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SubmissionTable;
