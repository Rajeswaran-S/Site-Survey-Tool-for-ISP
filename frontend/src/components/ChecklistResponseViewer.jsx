import React, { useState, useEffect } from 'react';
import ChecklistService from '../services/checklist.service';

const ChecklistResponseViewer = () => {
    const [responses, setResponses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedResponse, setSelectedResponse] = useState(null);

    useEffect(() => {
        fetchResponses();
    }, []);

    const fetchResponses = async () => {
        try {
            const res = await ChecklistService.getResponses();
            setResponses(res.data);
        } catch (err) {
            console.error('Error fetching responses:', err);
            setError('Failed to load responses.');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteResponse = async (e, id) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this response?")) {
            try {
                await ChecklistService.deleteResponse(id);
                if (selectedResponse?.id === id) {
                    setSelectedResponse(null);
                }
                fetchResponses();
            } catch (err) {
                console.error("Error deleting response:", err);
                setError("Failed to delete response.");
            }
        }
    };

    const handleDownloadPdf = async (e, id) => {
        e.stopPropagation();
        try {
            const res = await ChecklistService.downloadChecklistPdf(id);
            const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `checklist-report-${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error("Error downloading PDF:", err);
            alert("Failed to download PDF report.");
        }
    };

    if (loading) {
        return <div style={{ padding: '20px', color: 'white' }}>Loading responses...</div>;
    }

    if (error) {
        return <div style={{ padding: '20px', color: '#ff6b6b' }}>{error}</div>;
    }

    if (selectedResponse) {
        return (
            <div className="auth-card" style={{ padding: '30px', margin: 0, textAlign: 'left', animation: 'fadeIn 0.5s', color: 'white' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0 }}>Checklist Response Details</h2>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={(e) => handleDownloadPdf(e, selectedResponse.id)} className="auth-btn" style={{ width: 'auto', background: 'rgba(81, 207, 102, 0.2)', color: '#51cf66', border: '1px solid #51cf66', padding: '5px 15px' }}>Export PDF</button>
                        <button onClick={() => setSelectedResponse(null)} className="auth-btn" style={{ width: 'auto', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', padding: '5px 15px' }}>Back to List</button>
                    </div>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '8px', marginBottom: '25px', display: 'flex', gap: '40px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div>
                        <p style={{ margin: '0 0 5px 0', opacity: 0.7, fontSize: '0.85rem' }}>Template</p>
                        <strong style={{ fontSize: '1.1rem', color: '#4dabf7' }}>{selectedResponse.template?.title || 'Unknown'}</strong>
                    </div>
                    <div>
                        <p style={{ margin: '0 0 5px 0', opacity: 0.7, fontSize: '0.85rem' }}>Submitted By</p>
                        <strong>{selectedResponse.submittedBy?.username || 'Unknown'}</strong>
                    </div>
                    <div>
                        <p style={{ margin: '0 0 5px 0', opacity: 0.7, fontSize: '0.85rem' }}>Status</p>
                        <strong style={{ color: selectedResponse.status === 'COMPLETED' ? '#51cf66' : '#fcc419' }}>
                            {selectedResponse.status}
                        </strong>
                    </div>
                    <div>
                        <p style={{ margin: '0 0 5px 0', opacity: 0.7, fontSize: '0.85rem' }}>Campus</p>
                        <strong>{selectedResponse.campus?.name || 'N/A'}</strong>
                    </div>
                </div>

                <h4>Answers:</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {selectedResponse.answers && selectedResponse.answers.length > 0 ? (
                        selectedResponse.answers.map((answer, index) => {
                            // Find the original question implicitly if possible, or just show the answer's item details
                            return (
                                <div key={index} style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '8px', borderLeft: '4px solid #4dabf7' }}>
                                    <p style={{ margin: '0 0 10px 0', fontSize: '1rem', fontWeight: 'bold' }}>
                                        {answer.item?.question || `Question ${index + 1}`}
                                    </p>
                                    <div style={{ padding: '10px', background: 'rgba(0,0,0,0.4)', borderRadius: '4px' }}>
                                        {answer.valueText ? (
                                            <span>{answer.valueText}</span>
                                        ) : answer.valueBoolean !== null ? (
                                            <span style={{ color: answer.valueBoolean ? '#51cf66' : '#ff6b6b', fontWeight: 'bold' }}>
                                                {answer.valueBoolean ? 'YES' : 'NO'}
                                            </span>
                                        ) : (
                                            <span style={{ opacity: 0.5, fontStyle: 'italic' }}>No Answer Provided</span>
                                        )}
                                    </div>
                                    {answer.notes && (
                                        <p style={{ margin: '10px 0 0 0', fontSize: '0.85rem', color: '#ffd43b' }}>
                                            <strong>Notes:</strong> {answer.notes}
                                        </p>
                                    )}
                                </div>
                            );
                        })
                    ) : (
                        <p style={{ opacity: 0.5 }}>No answers found for this response.</p>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div style={{ animation: 'fadeIn 0.5s', color: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0 }}>Submitted Checklists</h3>
            </div>

            {responses.length === 0 ? (
                <div className="auth-card" style={{ padding: '40px', textAlign: 'center', opacity: 0.7 }}>
                    No checklist responses found yet.
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {responses.map(response => (
                        <div 
                            key={response.id} 
                            className="auth-card" 
                            style={{ margin: 0, padding: '20px', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', transition: 'transform 0.2s', borderLeft: response.status === 'COMPLETED' ? '4px solid #51cf66' : '4px solid #fcc419' }}
                            onClick={() => setSelectedResponse(response)}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} 
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div>
                                <h4 style={{ margin: '0 0 5px 0', color: '#4dabf7' }}>{response.template?.title || 'Unknown Template'}</h4>
                                <div style={{ fontSize: '0.85rem', opacity: 0.8, display: 'flex', gap: '20px' }}>
                                    <span><strong>By:</strong> {response.submittedBy?.username || 'Unknown'}</span>
                                    <span><strong>Campus:</strong> {response.campus?.name || 'N/A'}</span>
                                    <span><strong>Date:</strong> {new Date(response.updatedAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                                <span style={{ padding: '5px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', background: response.status === 'COMPLETED' ? 'rgba(81, 207, 102, 0.2)' : 'rgba(252, 196, 25, 0.2)', color: response.status === 'COMPLETED' ? '#51cf66' : '#fcc419' }}>
                                    {response.status}
                                </span>
                                <button 
                                    onClick={(e) => handleDeleteResponse(e, response.id)}
                                    style={{ background: 'transparent', border: '1px solid #ff6b6b', color: '#ff6b6b', borderRadius: '4px', padding: '3px 8px', fontSize: '0.75rem', cursor: 'pointer' }}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ChecklistResponseViewer;
