import React from 'react';

const RfOverlay = ({ signals, floorPlanWidth, floorPlanHeight }) => {
    if (!signals || signals.length === 0) return null;

    // Helper to determine color based on signal strength (dBm)
    // Typical range: -30 (excellent) to -90 (poor)
    const getSignalColor = (strength) => {
        if (strength >= -50) return '#51cf66'; // Green
        if (strength >= -70) return '#fcc419'; // Yellow/Orange
        return '#ff6b6b'; // Red
    };

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {signals
                .filter(s => s.x !== null && s.y !== null && s.x !== undefined && s.y !== undefined)
                .map((signal, index) => {
                    const left = signal.x * 100 + '%';
                    const top = signal.y * 100 + '%';

                return (
                    <div 
                        key={index}
                        style={{
                            position: 'absolute',
                            left: left,
                            top: top,
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            backgroundColor: getSignalColor(signal.signalStrength),
                            border: '2px solid white',
                            boxShadow: '0 0 10px rgba(0,0,0,0.5)',
                            transform: 'translate(-50%, -50%)',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            fontSize: '8px',
                            color: 'white',
                            fontWeight: 'bold',
                            pointerEvents: 'auto'
                        }}
                        title={`${signal.ssid} (${signal.signalStrength} dBm)`}
                    >
                        {Math.round(signal.signalStrength)}
                    </div>
                );
            })}
        </div>
    );
};

export default RfOverlay;
