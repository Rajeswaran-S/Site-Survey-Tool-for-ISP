import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthService from '../services/auth.service';

const Dashboard = () => {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(undefined);

    useEffect(() => {
        const user = AuthService.getCurrentUser();
        if (user) {
            setCurrentUser(user);
        } else {
            navigate('/');
        }
    }, [navigate]);

    const handleLogout = () => {
        AuthService.logout();
        navigate('/');
    };

    return (
        <div style={{ color: 'white', textAlign: 'center', marginTop: '50px' }}>
            <h1>Welcome to the Dashboard!</h1>
            {currentUser && (
                <div>
                    <p><strong>Username:</strong> {currentUser.username}</p>
                    <p><strong>Email:</strong> {currentUser.email}</p>
                    <p><strong>Token:</strong> {currentUser.token.substring(0, 20)}...</p>
                </div>
            )}
            <button
                onClick={handleLogout}
                style={{
                    padding: '10px 20px',
                    marginTop: '20px',
                    cursor: 'pointer',
                    background: 'rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    borderRadius: '8px'
                }}
            >
                Logout
            </button>
        </div>
    );
};

export default Dashboard;
