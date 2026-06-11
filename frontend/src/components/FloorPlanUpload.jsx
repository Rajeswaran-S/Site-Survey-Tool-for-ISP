import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SiteService from '../services/site.service';

const FloorPlanUpload = () => {
    const { floorId } = useParams();
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return;
        setLoading(true);
        try {
            await SiteService.uploadFloorPlan(floorId, file);
            setMessage('Upload successful!');
            setTimeout(() => navigate('/management'), 2000);
        } catch (err) {
            setMessage('Upload failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}>
            <div className="auth-card">
                <h2>Upload Floor Plan</h2>
                <p className="subtitle">Supported: PDF, JPG, PNG</p>
                {message && <p style={{ color: message.includes('failed') ? '#ff6b6b' : '#51cf66' }}>{message}</p>}
                <form onSubmit={handleUpload}>
                    <input type="file" onChange={handleFileChange} required accept=".pdf,image/*" />
                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? 'Uploading...' : 'Upload Now'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default FloorPlanUpload;
