import React from 'react';

const HierarchyTree = ({
    campuses,
    selectedCampus,
    selectedBuilding,
    selectedFloor,
    onSelectCampus,
    onSelectBuilding,
    onSelectFloor,
    isAdmin,
    onAddCampus
}) => {
    return (
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', animation: 'fadeIn 0.5s ease-out' }}>
            {/* Campus List */}
            <div className="auth-card" style={{ flex: 1, minWidth: '250px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                    <h3 style={{ margin: 0 }}>Campuses</h3>
                </div>
                {!isAdmin && onAddCampus && (
                    <div style={{ marginBottom: '15px' }}>
                        {/* The form would go here, but for brevity we'll keep it simple for now or pass down handles */}
                    </div>
                )}
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {campuses.map(c => (
                        <li key={c.id} onClick={() => onSelectCampus(c)}
                            style={{
                                cursor: 'pointer',
                                padding: '12px 15px',
                                background: selectedCampus?.id === c.id ? 'rgba(255,255,255,0.15)' : 'transparent',
                                borderRadius: '8px',
                                marginBottom: '5px',
                                border: '1px solid',
                                borderColor: selectedCampus?.id === c.id ? 'rgba(255,255,255,0.2)' : 'transparent',
                                transition: 'all 0.2s'
                            }}>
                            <div style={{ fontWeight: selectedCampus?.id === c.id ? '600' : '400' }}>{c.name}</div>
                            {c.owner && <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>Owner: {c.owner.username}</div>}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Building List */}
            {selectedCampus && (
                <div className="auth-card" style={{ flex: 1, minWidth: '250px', textAlign: 'left' }}>
                    <h3 style={{ marginBottom: '15px' }}>Buildings</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {selectedCampus.buildings?.map(b => (
                            <li key={b.id} onClick={() => onSelectBuilding(b)}
                                style={{
                                    cursor: 'pointer',
                                    padding: '12px 15px',
                                    background: selectedBuilding?.id === b.id ? 'rgba(255,255,255,0.15)' : 'transparent',
                                    borderRadius: '8px',
                                    marginBottom: '5px',
                                    border: '1px solid',
                                    borderColor: selectedBuilding?.id === b.id ? 'rgba(255,255,255,0.2)' : 'transparent',
                                    transition: 'all 0.2s'
                                }}>
                                {b.name}
                            </li>
                        ))}
                        {(!selectedCampus.buildings || selectedCampus.buildings.length === 0) && (
                            <li style={{ padding: '10px', opacity: 0.5, fontSize: '0.9rem' }}>No buildings found</li>
                        )}
                    </ul>
                </div>
            )}

            {/* Floor List */}
            {selectedBuilding && (
                <div className="auth-card" style={{ flex: 1, minWidth: '250px', textAlign: 'left' }}>
                    <h3 style={{ marginBottom: '15px' }}>Floors</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {selectedBuilding.floors?.map(f => (
                            <li key={f.id} onClick={() => onSelectFloor(f)}
                                style={{
                                    cursor: 'pointer',
                                    padding: '12px 15px',
                                    background: selectedFloor?.id === f.id ? 'rgba(255,255,255,0.15)' : 'transparent',
                                    borderRadius: '8px',
                                    marginBottom: '5px',
                                    border: '1px solid',
                                    borderColor: selectedFloor?.id === f.id ? 'rgba(255,255,255,0.2)' : 'transparent',
                                    transition: 'all 0.2s'
                                }}>
                                Floor {f.number}
                            </li>
                        ))}
                        {(!selectedBuilding.floors || selectedBuilding.floors.length === 0) && (
                            <li style={{ padding: '10px', opacity: 0.5, fontSize: '0.9rem' }}>No floors found</li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default HierarchyTree;
