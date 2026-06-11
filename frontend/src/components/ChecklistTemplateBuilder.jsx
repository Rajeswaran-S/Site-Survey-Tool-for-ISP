import React, { useState, useEffect } from 'react';
import ChecklistService from '../services/checklist.service';

const ChecklistTemplateBuilder = () => {
    const [templates, setTemplates] = useState([]);
    const [isCreating, setIsCreating] = useState(false);
    
    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [items, setItems] = useState([]);
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const res = await ChecklistService.getAllTemplates();
            setTemplates(res.data);
        } catch (err) {
            console.error('Error fetching templates:', err);
            setError('Failed to load templates.');
        }
    };

    const handleDeleteTemplate = async (e, id) => {
        e.stopPropagation(); // prevent other clicks
        if (window.confirm("Are you sure you want to delete this template?")) {
            try {
                await ChecklistService.deleteTemplate(id);
                fetchTemplates();
            } catch (err) {
                console.error("Error deleting template:", err);
                setError("Failed to delete template.");
            }
        }
    };

    const handleAddItem = () => {
        setItems([
            ...items,
            { question: '', type: 'TEXT', isRequired: false, options: '' }
        ]);
    };

    const handleRemoveItem = (index) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (!title.trim() || items.length === 0) {
            setError('Title and at least one question are required.');
            setLoading(false);
            return;
        }

        const templateData = {
            title,
            description,
            items: items.map((item, idx) => ({
                ...item,
                orderIndex: idx
            }))
        };

        try {
            await ChecklistService.createTemplate(templateData);
            setIsCreating(false);
            setTitle('');
            setDescription('');
            setItems([]);
            fetchTemplates();
        } catch (err) {
            console.error('Error creating template:', err);
            setError('Failed to create template. Ensure all fields are valid.');
        } finally {
            setLoading(false);
        }
    };

    if (isCreating) {
        return (
            <div className="auth-card" style={{ padding: '30px', margin: 0, textAlign: 'left', animation: 'fadeIn 0.5s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0 }}>Create New Checklist Template</h2>
                    <button onClick={() => setIsCreating(false)} className="auth-btn" style={{ width: 'auto', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', padding: '5px 15px' }}>Cancel</button>
                </div>

                {error && <div style={{ color: '#ff6b6b', marginBottom: '15px' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '15px' }}>
                        <label>Template Title</label>
                        <input 
                            type="text" 
                            className="auth-input" 
                            value={title} 
                            onChange={(e) => setTitle(e.target.value)} 
                            placeholder="e.g., Daily Safety Inspection" 
                            required 
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: '25px' }}>
                        <label>Description</label>
                        <textarea 
                            className="auth-input" 
                            value={description} 
                            onChange={(e) => setDescription(e.target.value)} 
                            placeholder="Brief instructions or intent..."
                            style={{ minHeight: '80px', resize: 'vertical' }}
                        />
                    </div>

                    <h4 style={{ marginBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>Questions ({items.length})</h4>

                    {items.map((item, index) => (
                        <div key={index} style={{ background: 'rgba(0,0,0,0.2)', padding: '15px', borderRadius: '8px', marginBottom: '15px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div style={{ display: 'flex', gap: '15px', marginBottom: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '0.85rem', opacity: 0.8 }}>Question {index + 1}</label>
                                    <input 
                                        type="text" 
                                        className="auth-input" 
                                        value={item.question} 
                                        onChange={(e) => handleItemChange(index, 'question', e.target.value)} 
                                        placeholder="What is being checked?"
                                        required 
                                    />
                                </div>
                                <div style={{ width: '200px' }}>
                                    <label style={{ fontSize: '0.85rem', opacity: 0.8 }}>Answer Type</label>
                                    <select 
                                        className="auth-input" 
                                        value={item.type} 
                                        onChange={(e) => handleItemChange(index, 'type', e.target.value)}
                                        style={{ backgroundColor: '#2a2a2a', border: '1px solid rgba(255,255,255,0.2)' }}
                                    >
                                        <option value="TEXT">Text Answer</option>
                                        <option value="BOOLEAN">Yes / No</option>
                                        <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                                        <option value="PHOTO">Photo Requirement</option>
                                    </select>
                                </div>
                            </div>
                            
                            {item.type === 'MULTIPLE_CHOICE' && (
                                <div style={{ marginBottom: '10px' }}>
                                    <input 
                                        type="text" 
                                        className="auth-input" 
                                        value={item.options} 
                                        onChange={(e) => handleItemChange(index, 'options', e.target.value)} 
                                        placeholder="Comma separated options (e.g., Option 1, Option 2)" 
                                    />
                                </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                                    <input 
                                        type="checkbox" 
                                        checked={item.isRequired} 
                                        onChange={(e) => handleItemChange(index, 'isRequired', e.target.checked)} 
                                    />
                                    Required Question
                                </label>
                                <button type="button" onClick={() => handleRemoveItem(index)} style={{ background: 'transparent', color: '#ff6b6b', border: 'none', cursor: 'pointer' }}>Remove</button>
                            </div>
                        </div>
                    ))}

                    <button type="button" onClick={handleAddItem} className="auth-btn" style={{ background: 'rgba(255,255,255,0.1)', border: '1px dashed rgba(255,255,255,0.3)', marginBottom: '30px' }}>
                        + Add Question
                    </button>

                    <button type="submit" className="auth-btn" disabled={loading} style={{ background: 'linear-gradient(to right, #4dabf7, #3b82f6)' }}>
                        {loading ? 'Saving...' : 'Save Template'}
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div style={{ animation: 'fadeIn 0.5s' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0 }}>Checklist Templates</h3>
                <button onClick={() => setIsCreating(true)} className="auth-btn" style={{ width: 'auto', padding: '8px 20px', margin: 0, background: 'linear-gradient(to right, #4dabf7, #3b82f6)' }}>
                    + Create Template
                </button>
            </div>

            {error && <div style={{ color: '#ff6b6b', marginBottom: '15px' }}>{error}</div>}

            {templates.length === 0 ? (
                <div className="auth-card" style={{ padding: '40px', textAlign: 'center', opacity: 0.7 }}>
                    No templates found. Create one to get started.
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                    {templates.map(template => (
                        <div key={template.id} className="auth-card" style={{ margin: 0, padding: '20px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h4 style={{ margin: 0, color: '#4dabf7', paddingRight: '30px' }}>{template.title}</h4>
                                <button 
                                    onClick={(e) => handleDeleteTemplate(e, template.id)} 
                                    style={{ position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', color: '#ff6b6b', cursor: 'pointer', fontSize: '1.2rem' }}
                                    title="Delete Template"
                                >
                                    🗑️
                                </button>
                            </div>
                            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8, flex: 1 }}>{template.description || 'No description provided.'}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px', marginTop: '5px' }}>
                                <span style={{ fontSize: '0.85rem' }}>{template.items?.length || 0} Questions</span>
                                <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>ID: {template.id}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ChecklistTemplateBuilder;
