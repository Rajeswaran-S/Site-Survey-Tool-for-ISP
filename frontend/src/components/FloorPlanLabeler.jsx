import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import SiteService from '../services/site.service';
import AuthService from '../services/auth.service';

const FloorPlanLabeler = () => {
    const { floorId } = useParams();
    const navigate = useNavigate();
    const mapContainer = useRef(null);
    const map = useRef(null);
    const [spaces, setSpaces] = useState([]);
    const [signals, setSignals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTool, setCurrentTool] = useState('select'); // select, point, polygon
    const [selectedSpace, setSelectedSpace] = useState(null);
    const [newSpaceName, setNewSpaceName] = useState('');
    const [newSpaceType, setNewSpaceType] = useState('Meeting Room');

    // Refs to avoid stale closures in map events
    const toolRef = useRef(currentTool);
    const spacesRef = useRef(spaces);

    useEffect(() => {
        toolRef.current = currentTool;
        if (map.current) {
            mapContainer.current.style.cursor = currentTool === 'point' ? 'crosshair' : 'grab';
        }
    }, [currentTool]);

    useEffect(() => {
        spacesRef.current = spaces;
    }, [spaces]);

    const user = AuthService.getCurrentUser();
    const backPath = user?.role === 'ROLE_ADMIN' ? '/admin' : (user?.role === 'ROLE_MANAGER' ? '/manager' : '/user');

    useEffect(() => {
        const initializeMap = async () => {
            setLoading(true);
            try {
                // In a real app, we'd fetch the image dimensions to set the coordinate system
                // For now, we'll use a fixed arbitrary coordinate system for the floor plan
                const imageUrl = `http://localhost:8081/api/upload/floor-plan/view/${floorId}`;
                
                // Create a dummy image to get dimensions
                const img = new Image();
                img.src = imageUrl;
                await new Promise((resolve) => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });

                const width = img.width || 1000;
                const height = img.height || 1000;
                const aspectRatio = width / height;

                // Use a safe coordinate range for MapLibre (0 to 50 instead of pixels)
                const canvasHeight = 50;
                const canvasWidth = canvasHeight * aspectRatio;

                if (!map.current) {
                    map.current = new maplibregl.Map({
                        container: mapContainer.current,
                        style: {
                            version: 8,
                            sources: {
                                'floor-plan': {
                                    type: 'image',
                                    url: imageUrl,
                                    coordinates: [
                                        [0, canvasHeight],
                                        [canvasWidth, canvasHeight],
                                        [canvasWidth, 0],
                                        [0, 0]
                                    ]
                                },
                                'spaces': {
                                    type: 'geojson',
                                    data: {
                                        type: 'FeatureCollection',
                                        features: []
                                    }
                                },
                                'rf-signals': {
                                    type: 'geojson',
                                    data: {
                                        type: 'FeatureCollection',
                                        features: []
                                    }
                                }
                            },
                            layers: [
                                {
                                    id: 'floor-plan-layer',
                                    type: 'raster',
                                    source: 'floor-plan',
                                    paint: { 'raster-fade-duration': 0 }
                                },
                                {
                                    id: 'spaces-layer',
                                    type: 'fill',
                                    source: 'spaces',
                                    paint: {
                                        'fill-color': '#4dabf7',
                                        'fill-opacity': 0.3,
                                        'fill-outline-color': '#4dabf7'
                                    }
                                },
                                {
                                    id: 'spaces-label-layer',
                                    type: 'symbol',
                                    source: 'spaces',
                                    layout: {
                                        'text-field': ['get', 'name'],
                                        'text-size': 12
                                    },
                                    paint: {
                                        'text-color': '#ffffff'
                                    }
                                },
                                {
                                    id: 'rf-signals-layer',
                                    type: 'circle',
                                    source: 'rf-signals',
                                    paint: {
                                        'circle-radius': 10,
                                        'circle-color': [
                                            'step',
                                            ['get', 'strength'],
                                            '#ff6b6b', // Default/Poor (< -70)
                                            -70, '#fcc419', // Yellow (-70 to -50)
                                            -50, '#51cf66'  // Green (>= -50)
                                        ],
                                        'circle-stroke-width': 2,
                                        'circle-stroke-color': '#ffffff',
                                        'circle-opacity': 0.8
                                    }
                                },
                                {
                                    id: 'rf-signals-label-layer',
                                    type: 'symbol',
                                    source: 'rf-signals',
                                    layout: {
                                        'text-field': ['to-string', ['round', ['get', 'strength']]],
                                        'text-size': 10,
                                        'text-font': ['Open Sans Bold'],
                                        'text-allow-overlap': true,
                                        'text-ignore-placement': true
                                    },
                                    paint: {
                                        'text-color': '#ffffff'
                                    }
                                }
                            ]
                        },
                        center: [canvasWidth / 2, canvasHeight / 2],
                        zoom: 1,
                        maxBounds: [[-10, -10], [canvasWidth + 10, canvasHeight + 10]]
                    });

                    // Handle container resize
                    const resizeObserver = new ResizeObserver(() => {
                        map.current?.resize();
                    });
                    resizeObserver.observe(mapContainer.current);

                    map.current.on('load', async () => {
                        console.log('Map loaded');
                        try {
                            const res = await SiteService.getFloor(floorId);
                            if (res.data && res.data.spaces) {
                                const existingSpaces = res.data.spaces.map(s => ({
                                    ...s,
                                    id: s.id || Date.now() + Math.random()
                                }));
                                setSpaces(existingSpaces);
                                spacesRef.current = existingSpaces;
                                updateMapSource(existingSpaces);
                            }
                        } catch (err) {
                            console.error('Error loading existing spaces:', err);
                        }

                        // Load RF Signals (independent of spaces)
                        try {
                            const user = AuthService.getCurrentUser();
                            const header = user ? { Authorization: 'Bearer ' + user.token } : {};
                            const rfRes = await axios.get(`http://localhost:8081/api/rf/signals/floor/${floorId}`, { headers: header });
                            if (rfRes.data) {
                                console.log('RF Signals Received for Floor:', floorId, rfRes.data);
                                setSignals(rfRes.data);
                                updateRfSource(rfRes.data, canvasWidth, canvasHeight);
                            }
                        } catch (rfErr) {
                            console.error('Error loading RF signals:', rfErr);
                        }
                    });

                    map.current.on('click', (e) => {
                        if (toolRef.current === 'point') {
                            const { lng, lat } = e.lngLat;
                            const newSpace = {
                                id: Date.now(),
                                name: `Space ${spacesRef.current.length + 1}`,
                                type: 'Workstation',
                                spaceGeometry: JSON.stringify({ type: 'Point', coordinates: [lng, lat] })
                            };
                            const updatedSpaces = [...spacesRef.current, newSpace];
                            setSpaces(updatedSpaces);
                            spacesRef.current = updatedSpaces;
                            updateMapSource(updatedSpaces);
                        }
                    });
                }
            } catch (err) {
                console.error('Error initializing map:', err);
            } finally {
                setLoading(false);
            }
        };

        initializeMap();

        return () => {
            if (map.current) {
                map.current.remove();
                map.current = null;
            }
        };
    }, [floorId]);

    const updateMapSource = (allSpaces) => {
        if (!map.current) return;
        const source = map.current.getSource('spaces');
        if (source) {
            const features = allSpaces.map(s => {
                try {
                    const geom = JSON.parse(s.spaceGeometry);
                    return {
                        type: 'Feature',
                        geometry: geom,
                        properties: { name: s.name, type: s.type, id: s.id }
                    };
                } catch (e) {
                    return null;
                }
            }).filter(f => f !== null);

            source.setData({
                type: 'FeatureCollection',
                features: features
            });
        }
    };

    const updateRfSource = (allSignals, cWidth, cHeight) => {
        if (!map.current) return;
        const source = map.current.getSource('rf-signals');
        if (source) {
            const features = allSignals
                .filter(s => s.x !== null && s.y !== null && s.x !== undefined && s.y !== undefined)
                .map(s => {
                    // If the signal has local X/Y (0-1), map it to the map coordinate system
                    // lng = x * canvasWidth, lat = (1 - y) * canvasHeight
                    const lng = s.x * cWidth;
                    const lat = (1 - s.y) * cHeight;

                    return {
                        type: 'Feature',
                        geometry: { type: 'Point', coordinates: [lng, lat] },
                        properties: { 
                            ssid: s.ssid, 
                            strength: s.signalStrength, 
                            channel: s.channel 
                        }
                    };
                });

            source.setData({
                type: 'FeatureCollection',
                features: features
            });
        }
    };

    const handleSave = async () => {
        try {
            await SiteService.confirmImport(floorId, spaces);
            alert('Spaces saved successfully!');
            navigate(backPath);
        } catch (err) {
            alert('Failed to save spaces');
        }
    };

    return (
        <div style={{ padding: '20px', height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                    <h2 style={{ margin: 0 }}>Floor Plan Labeler</h2>
                    <p style={{ margin: 0, opacity: 0.7 }}>Floor ID: {floorId}</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                        onClick={() => setCurrentTool('select')}
                        className="auth-btn"
                        style={{ width: 'auto', background: currentTool === 'select' ? '#4dabf7' : 'rgba(255,255,255,0.1)', padding: '8px 15px' }}
                    >
                        Select
                    </button>
                    <button 
                        onClick={() => setCurrentTool('point')}
                        className="auth-btn"
                        style={{ width: 'auto', background: currentTool === 'point' ? '#4dabf7' : 'rgba(255,255,255,0.1)', padding: '8px 15px' }}
                    >
                        Add Hub
                    </button>
                    <button 
                        onClick={handleSave}
                        className="auth-btn"
                        style={{ width: 'auto', background: '#51cf66', padding: '8px 25px' }}
                    >
                        Save All Labels
                    </button>
                    <button 
                        onClick={() => navigate(backPath)}
                        className="auth-btn"
                        style={{ width: 'auto', background: 'rgba(255,255,255,0.1)', padding: '8px 15px' }}
                    >
                        Cancel
                    </button>
                </div>
            </div>

            <div style={{ display: 'flex', flex: 1, gap: '20px', minHeight: 0 }}>
                <div 
                    ref={mapContainer} 
                    style={{ flex: 3, borderRadius: '15px', border: '1px solid rgba(255,255,255,0.1)', background: '#000', overflow: 'hidden' }}
                />
                
                <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: '15px', padding: '20px', border: '1px solid rgba(255,255,255,0.1)', overflowY: 'auto' }}>
                    <h3>Labels ({spaces.length})</h3>
                    {spaces.length === 0 ? (
                        <p style={{ opacity: 0.5 }}>No spaces tagged yet. Click "Add Hub" and pin a location on the map.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {spaces.map((space, index) => (
                                <div key={space.id} style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                    <div className="input-group" style={{ marginBottom: '10px' }}>
                                        <label>Name</label>
                                        <input 
                                            value={space.name}
                                            onChange={(e) => {
                                                const updated = [...spaces];
                                                updated[index].name = e.target.value;
                                                setSpaces(updated);
                                                updateMapSource(updated);
                                            }}
                                            style={{ padding: '8px' }}
                                        />
                                    </div>
                                    <div className="input-group" style={{ marginBottom: '0' }}>
                                        <label>Type</label>
                                        <select 
                                            value={space.type}
                                            onChange={(e) => {
                                                const updated = [...spaces];
                                                updated[index].type = e.target.value;
                                                setSpaces(updated);
                                                updateMapSource(updated);
                                            }}
                                            style={{ padding: '8px' }}
                                        >
                                            <option value="Workstation">Workstation</option>
                                            <option value="Meeting Room">Meeting Room</option>
                                            <option value="Hallway">Hallway</option>
                                            <option value="Restroom">Restroom</option>
                                        </select>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            const updated = spaces.filter((_, i) => i !== index);
                                            setSpaces(updated);
                                            updateMapSource(updated);
                                        }}
                                        style={{ background: 'none', border: 'none', color: '#ff6b6b', cursor: 'pointer', fontSize: '0.8rem', padding: '5px 0', marginTop: '10px' }}
                                    >
                                        Remove Label
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FloorPlanLabeler;
