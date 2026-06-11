import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SiteService from '../services/site.service';

const UnifiedSiteSubmission = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        campusName: '',
        campusDescription: '',
        buildingName: '',
        buildingAddress: '',
        floorNumber: ''
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const data = new FormData();
        data.append('campusName', formData.campusName);
        data.append('campusDescription', formData.campusDescription);
        data.append('buildingName', formData.buildingName);
        data.append('buildingAddress', formData.buildingAddress);
        data.append('floorNumber', formData.floorNumber);
        if (file) {
            data.append('file', file);
        }

        try {
            await SiteService.unifiedSubmit(data);
            setMessage('Submission successful! Redirecting...');
            setTimeout(() => navigate('/management'), 1500);
        } catch (err) {
            setMessage(err.response?.data || 'An error occurred during submission.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <header style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Site Infrastructure Submission</h1>
                <p style={{ color: 'var(--text-muted)' }}>Initialize a new campus hierarchy and upload architectural plans.</p>
            </header>

            <div className="content-card">
                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                        {/* Domain Information */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <h4 style={{ color: 'var(--accent-color)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>General Information</h4>
                            
                            <div className="input-group">
                                <label className="input-label">Campus Name</label>
                                <input type="text" name="campusName" placeholder="e.g. Silicon Valley HQ" value={formData.campusName} onChange={handleChange} required />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Campus Overview</label>
                                <textarea
                                    name="campusDescription"
                                    placeholder="Strategic details regarding this installation..."
                                    value={formData.campusDescription}
                                    onChange={handleChange}
                                    style={{ height: '140px', resize: 'none' }}
                                />
                            </div>
                        </div>

                        {/* Structural Information */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <h4 style={{ color: 'var(--accent-color)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>Logistics & Structure</h4>

                            <div className="input-group">
                                <label className="input-label">Building Designation</label>
                                <input type="text" name="buildingName" placeholder="e.g. Tower A" value={formData.buildingName} onChange={handleChange} required />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Global Address</label>
                                <input type="text" name="buildingAddress" placeholder="Full street address..." value={formData.buildingAddress} onChange={handleChange} required />
                            </div>

                            <div className="input-group">
                                <label className="input-label">Initial Level/Floor</label>
                                <input type="text" name="floorNumber" placeholder="e.g. Ground Floor, L1" value={formData.floorNumber} onChange={handleChange} required />
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: '3rem', padding: '2rem', background: 'rgba(255,255,255,0.03)', borderRadius: '1rem', border: '1px solid var(--border-color)' }}>
                        <h4 style={{ margin: '0 0 1rem 0' }}>Plan Documentation (PDF/JPG/PNG)</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                            <div style={{ flex: 1 }}>
                                <input type="file" onChange={handleFileChange} style={{ padding: '0.5rem', background: 'transparent', border: 'none' }} />
                                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Upload architectural blueprints or site diagrams for better visualization.</p>
                            </div>
                            {file && <div style={{ color: 'var(--success)', fontSize: '0.85rem', fontWeight: 'bold' }}>✓ Document Ready</div>}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1.5rem', marginTop: '3rem' }}>
                        <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
                            {loading ? 'Processing Protocol...' : 'Finalize Site Initialization'}
                        </button>
                        <button type="button" onClick={() => navigate(-1)} className="btn-primary" style={{ width: 'auto', padding: '0 2.5rem', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid var(--border-color)' }}>
                            Cancel
                        </button>
                    </div>

                    {message && (
                        <div style={{ 
                            textAlign: 'center', 
                            marginTop: '2rem', 
                            padding: '1rem', 
                            borderRadius: '0.5rem',
                            background: message.includes('successful') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: message.includes('successful') ? 'var(--success)' : 'var(--error)',
                            border: `1px solid ${message.includes('successful') ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                        }}>
                            {message}
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default UnifiedSiteSubmission;
