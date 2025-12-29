import React from 'react';
import { Link } from 'react-router-dom';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { auth } from '../firebase';

const Navbar = ({ user }) => {
    const handleLogin = async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error("Login failed", error);
            alert("Login failed: " + error.message);
        }
    };

    const handleLogout = () => {
        signOut(auth);
    };

    return (
        <nav className="glass-header">
            <div className="container flex-between">
                <Link to="/" className="brand" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.5rem', background: 'linear-gradient(to right, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    College Kart
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <Link to="/" className="btn-link">Browse</Link>
                    {user ? (
                        <>
                            <Link to="/sell" className="btn-link">Sell Item</Link>
                            <Link to="/orders" className="btn-link">My Orders</Link>
                            <div style={{ width: '1px', height: '20px', background: 'var(--border)' }}></div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ textAlign: 'right', lineHeight: '1.2' }}>
                                    <div style={{ fontSize: '0.9rem', fontWeight: '600' }}>{user.displayName}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Student</div>
                                </div>
                                <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Logout</button>
                            </div>
                        </>
                    ) : (
                        <button className="btn btn-primary" onClick={handleLogin}>Login with Google</button>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
