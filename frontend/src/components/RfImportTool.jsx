import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AuthService from '../services/auth.service';
import SiteService from '../services/site.service';

const RfImportTool = ({ onImportSuccess }) => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState('');
    const [campuses, setCampuses] = useState([]);
    const [selectedCampusId, setSelectedCampusId] = useState('');
    const [selectedFloorId, setSelectedFloorId] = useState('');

    useEffect(() => {
        const loadHierarchy = async () => {
            try {
                const res = await SiteService.getAllCampuses();
                setCampuses(res.data);
            } catch (err) {
                console.error("Error loading hierarchy for import:", err);
            }
        };
        loadHierarchy();
    }, []);

    const authHeader = () => {
        const user = AuthService.getCurrentUser();
        return user ? { 'Authorization': 'Bearer ' + user.token, 'Content-Type': 'multipart/form-data' } : {};
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) {
            alert("Please select a file first.");
            return;
        }

        setUploading(true);
        setStatus('Uploading and parsing signal data...');

        const formData = new FormData();
        formData.append('file', file);
        if (selectedFloorId) formData.append('floorId', selectedFloorId);
        if (selectedCampusId) formData.append('campusId', selectedCampusId);

        try {
            await axios.post('http://localhost:8081/api/rf/import/vistumbler', formData, { headers: authHeader() });
            setStatus('Import successful! Go to Site Management to view.');
            if (onImportSuccess) onImportSuccess();
        } catch (err) {
            console.error("Import failed:", err);
            setStatus('Import failed. Please check the file format.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="auth-card" style={{ padding: '25px', textAlign: 'left', margin: 0 }}>
            <h4 style={{ margin: '0 0 15px 0' }}>RF Data Import (Vistumbler)</h4>
            <p style={{ fontSize: '0.85rem', opacity: 0.7, marginBottom: '20px' }}>
                Upload a Vistumbler VS1 or CSV file to overlay signal data on your campuses.
            </p>

            <div className="input-group" style={{ marginBottom: '15px' }}>
                <label style={{ fontSize: '0.8rem', opacity: 0.8 }}>Target Campus (Optional)</label>
                <select 
                    value={selectedCampusId} 
                    onChange={(e) => {
                        setSelectedCampusId(e.target.value);
                        setSelectedFloorId(''); // Reset floor if campus changes
                    }}
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'white', padding: '10px' }}
                >
                    <option value="">-- Global / No Campus --</option>
                    {campuses.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
            </div>

            {selectedCampusId && (
                <div className="input-group" style={{ marginBottom: '15px' }}>
                    <label style={{ fontSize: '0.8rem', opacity: 0.8 }}>Target Floor (Recommended for X/Y)</label>
                    <select 
                        value={selectedFloorId} 
                        onChange={(e) => setSelectedFloorId(e.target.value)}
                        style={{ background: 'rgba(255,255,255,0.05)', color: 'white', padding: '10px' }}
                    >
                        <option value="">-- No Specific Floor --</option>
                        {campuses.find(c => c.id == selectedCampusId)?.buildings?.flatMap(b => 
                            b.floors?.map(f => (
                                <option key={f.id} value={f.id}>{b.name} - Lvl {f.number}</option>
                            ))
                        )}
                    </select>
                </div>
            )}
            
            <input 
                type="file" 
                onChange={handleFileChange} 
                accept=".csv,.vs1"
                style={{ marginBottom: '20px', width: '100%', color: 'white' }}
            />

            <button 
                onClick={handleUpload} 
                disabled={uploading || !file}
                className="auth-btn"
                style={{ width: '100%', opacity: (uploading || !file) ? 0.5 : 1 }}
            >
                {uploading ? 'Processing...' : 'Upload & Import'}
            </button>

            {status && (
                <p style={{ 
                    marginTop: '15px', 
                    fontSize: '0.85rem', 
                    color: status.includes('failed') ? '#ff6b6b' : '#51cf66',
                    textAlign: 'center'
                }}>
                    {status}
                </p>
            )}
        </div>
    );
};

export default RfImportTool;
