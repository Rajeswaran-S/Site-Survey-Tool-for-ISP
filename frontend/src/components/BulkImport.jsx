import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SiteService from '../services/site.service';

const BulkImport = () => {
    const { floorId } = useParams();
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setPreview([]);
    };

    const handlePreview = async () => {
        if (!file) return;
        setLoading(true);
        try {
            const res = await SiteService.previewImport(file);
            setPreview(res.data);
        } catch (err) {
            setMessage('Preview failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirm = async () => {
        setLoading(true);
        try {
            // Map preview data to Space entity structure
            const spaces = preview.map(row => ({
                name: row.name || row.Name || row.SpaceName,
                type: row.type || row.Type || 'Unknown',
                area: parseFloat(row.area || row.Area || 0)
            }));
            await SiteService.confirmImport(floorId, spaces);
            setMessage('Import successful!');
            setTimeout(() => navigate('/management'), 2000);
        } catch (err) {
            setMessage('Import failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ color: 'white', padding: '20px' }}>
            <h2>Bulk Space Import</h2>
            <div className="auth-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <input type="file" onChange={handleFileChange} accept=".csv,.xlsx" />
                <button className="auth-btn" onClick={handlePreview} disabled={!file || loading}>Preview Data</button>
            </div>

            {preview.length > 0 && (
                <div className="auth-card" style={{ marginTop: '20px', maxWidth: '800px', margin: '20px auto' }}>
                    <h3>Preview (Top 10 rows)</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {Object.keys(preview[0]).map(k => <th key={k} style={{ borderBottom: '1px solid white' }}>{k}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {preview.slice(0, 10).map((row, i) => (
                                <tr key={i}>
                                    {Object.values(row).map((v, j) => <td key={j} style={{ padding: '5px', textAlign: 'center' }}>{v}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <button className="auth-btn" onClick={handleConfirm} style={{ marginTop: '20px' }} disabled={loading}>
                        Confirm Import {preview.length} Spaces
                    </button>
                </div>
            )}
            {message && <p style={{ textAlign: 'center', marginTop: '10px' }}>{message}</p>}
        </div>
    );
};

export default BulkImport;
