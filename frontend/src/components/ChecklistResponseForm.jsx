import React, { useState, useEffect, useCallback } from 'react';
import ChecklistService from '../services/checklist.service';

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

const ChecklistResponseForm = ({ campusId, onComplete }) => {
    const [templates, setTemplates] = useState([]);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [answers, setAnswers] = useState({});
    const [responseId, setResponseId] = useState(null);
    const [syncStatus, setSyncStatus] = useState(''); // '', 'saving', 'saved', 'offline'

    useEffect(() => {
        fetchTemplatesAndResponses();
        // Check for offline drafts on mount
        const offlineDraft = localStorage.getItem(`checklist_draft_${campusId}`);
        if (offlineDraft) {
            try {
                const parsed = JSON.parse(offlineDraft);
                setSelectedTemplate(parsed.template);
                setAnswers(parsed.answers);
                setSyncStatus('Draft loaded from offline storage');
            } catch (e) {
                console.error("Error parsing offline draft", e);
            }
        }
    }, [campusId]);

    const fetchTemplatesAndResponses = async () => {
        try {
            const [templatesRes, responsesRes] = await Promise.all([
                ChecklistService.getAllTemplates(),
                ChecklistService.getResponses(campusId) // Get responses for this user/campus
            ]);

            // Find templates that the user has already submitted (status COMPLETED)
            const completedTemplateIds = new Set(
                responsesRes.data
                    .filter(r => r.status === 'COMPLETED')
                    .map(r => r.template?.id)
            );

            // Filter out completed ones so they disappear from the dropdown
            const availableTemplates = templatesRes.data.filter(t => !completedTemplateIds.has(t.id));
            setTemplates(availableTemplates);

        } catch (err) {
            console.error('Error fetching templates/responses:', err);
        }
    };

    // Autosave function that triggers the API call
    const autoSaveDraft = async (currentAnswers, template) => {
        if (!template) return;
        setSyncStatus('Saving...');

        // Format for API
        const formattedAnswers = template.items.map(item => ({
            item: { id: item.id },
            textValue: item.type === 'TEXT' || item.type === 'MULTIPLE_CHOICE' ? currentAnswers[item.id] || '' : null,
            booleanValue: item.type === 'BOOLEAN' ? currentAnswers[item.id] === 'true' || currentAnswers[item.id] === true : null,
            attachmentUrl: item.type === 'PHOTO' ? currentAnswers[item.id] || null : null
        }));

        const responsePayload = {
            id: responseId,
            template: { id: template.id },
            status: 'DRAFT',
            answers: formattedAnswers
        };

        try {
            // Check online status before attempting
            if (!navigator.onLine) throw new Error("Offline");

            const res = await ChecklistService.saveResponse(responsePayload, campusId);
            setResponseId(res.data.id);
            setSyncStatus('Saved to cloud');
            localStorage.removeItem(`checklist_draft_${campusId}`); // Clear offline draft if cloud save works
        } catch (err) {
            console.error('Autosave failed. Saving offline.', err);
            setSyncStatus('Offline - Saved locally');
            localStorage.setItem(`checklist_draft_${campusId}`, JSON.stringify({
                template,
                answers: currentAnswers,
                timestamp: new Date().getTime()
            }));
        }
    };

    // Debounced version of the autosave
    const debouncedSave = useCallback(debounce((answers, template) => autoSaveDraft(answers, template), 1500), [responseId, campusId]);

    const handleAnswerChange = (itemId, value) => {
        const newAnswers = { ...answers, [itemId]: value };
        setAnswers(newAnswers);
        debouncedSave(newAnswers, selectedTemplate);
    };

    const handleTemplateSelect = (e) => {
        const tempId = parseInt(e.target.value);
        if (!tempId) {
            setSelectedTemplate(null);
            return;
        }
        const temp = templates.find(t => t.id === tempId);
        setSelectedTemplate(temp);
        setAnswers({});
        setResponseId(null);
        setSyncStatus('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSyncStatus('Submitting...');

        // Format for API
        const formattedAnswers = selectedTemplate.items.map(item => ({
            item: { id: item.id },
            textValue: item.type === 'TEXT' || item.type === 'MULTIPLE_CHOICE' ? answers[item.id] || '' : null,
            booleanValue: item.type === 'BOOLEAN' ? answers[item.id] === 'true' || answers[item.id] === true : null,
            attachmentUrl: item.type === 'PHOTO' ? answers[item.id] || null : null
        }));

        const responsePayload = {
            id: responseId,
            template: { id: selectedTemplate.id },
            status: 'COMPLETED',
            answers: formattedAnswers
        };

        try {
            if (!navigator.onLine) throw new Error("Offline");
            await ChecklistService.saveResponse(responsePayload, campusId);
            setSyncStatus('Submitted successfully!');
            localStorage.removeItem(`checklist_draft_${campusId}`);
            // Wait 1.5 seconds to show success message, then remove template from form
            setTimeout(() => {
                if (onComplete) onComplete();
                setSelectedTemplate(null);
                fetchTemplatesAndResponses(); // Refresh dropdown to hide it
            }, 1500);
        } catch (err) {
            console.error('Submit failed', err);
            setSyncStatus('Error submitting. Check connection.');
        }
    };

    return (
        <div className="auth-card" style={{ padding: '30px', margin: 0, textAlign: 'left', animation: 'fadeIn 0.5s' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0 }}>Site Checklist</h3>
                {syncStatus && (
                    <span style={{ fontSize: '0.85rem', opacity: 0.8, color: syncStatus.includes('Error') || syncStatus.includes('Offline') ? '#ff8e8e' : '#51cf66' }}>
                        {syncStatus.includes('Offline') ? '☁️ ' : '✨ '}{syncStatus}
                    </span>
                )}
            </div>

            <div className="form-group" style={{ marginBottom: '25px' }}>
                <label>Select Template</label>
                <select className="auth-input" value={selectedTemplate?.id || ''} onChange={handleTemplateSelect} style={{ backgroundColor: '#2a2a2a' }}>
                    <option value="">-- Choose a checklist template --</option>
                    {templates.map(t => (
                        <option key={t.id} value={t.id}>{t.title} ({t.items?.length || 0} questions)</option>
                    ))}
                </select>
            </div>

            {selectedTemplate && selectedTemplate.items && selectedTemplate.items.length > 0 && (
                <form onSubmit={handleSubmit}>
                    <p style={{ opacity: 0.8, marginBottom: '20px', fontSize: '0.9rem' }}>{selectedTemplate.description}</p>
                    
                    {selectedTemplate.items.map((item, idx) => (
                        <div key={item.id} style={{ marginBottom: '20px', padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <label style={{ display: 'block', marginBottom: '10px', fontWeight: '500' }}>
                                {idx + 1}. {item.question} {item.isRequired && <span style={{ color: '#ff6b6b' }}>*</span>}
                            </label>
                            
                            {item.type === 'TEXT' && (
                                <textarea 
                                    className="auth-input" 
                                    value={answers[item.id] || ''} 
                                    onChange={(e) => handleAnswerChange(item.id, e.target.value)}
                                    required={item.isRequired}
                                    style={{ minHeight: '60px' }}
                                />
                            )}

                            {item.type === 'BOOLEAN' && (
                                <div style={{ display: 'flex', gap: '20px' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                        <input 
                                            type="radio" 
                                            name={`bool_${item.id}`} 
                                            checked={answers[item.id] === 'true' || answers[item.id] === true}
                                            onChange={() => handleAnswerChange(item.id, true)} 
                                            required={item.isRequired}
                                        /> Yes
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                        <input 
                                            type="radio" 
                                            name={`bool_${item.id}`} 
                                            checked={answers[item.id] === 'false' || answers[item.id] === false}
                                            onChange={() => handleAnswerChange(item.id, false)} 
                                            required={item.isRequired}
                                        /> No
                                    </label>
                                </div>
                            )}

                            {item.type === 'MULTIPLE_CHOICE' && (
                                <select 
                                    className="auth-input" 
                                    style={{ backgroundColor: '#2a2a2a' }}
                                    value={answers[item.id] || ''} 
                                    onChange={(e) => handleAnswerChange(item.id, e.target.value)}
                                    required={item.isRequired}
                                >
                                    <option value="">-- Select an option --</option>
                                    {item.options && item.options.split(',').map((opt, i) => (
                                        <option key={i} value={opt.trim()}>{opt.trim()}</option>
                                    ))}
                                </select>
                            )}

                            {item.type === 'PHOTO' && (
                                <div>
                                    <input 
                                        type="file" 
                                        accept="image/*" 
                                        onChange={(e) => {
                                            // Mock photo upload, storing filename as URL representation for now
                                            const file = e.target.files[0];
                                            if (file) handleAnswerChange(item.id, file.name);
                                        }} 
                                        required={item.isRequired && !answers[item.id]}
                                    />
                                    {answers[item.id] && <div style={{ marginTop: '10px', fontSize: '0.85rem', color: '#4dabf7' }}>Uploaded: {answers[item.id]}</div>}
                                </div>
                            )}
                        </div>
                    ))}

                    <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
                        <button type="submit" className="auth-btn" style={{ flex: 1, background: 'linear-gradient(to right, #4dabf7, #3b82f6)' }}>
                            Submit Assessment
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default ChecklistResponseForm;
