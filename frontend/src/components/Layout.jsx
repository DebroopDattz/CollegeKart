import React from 'react';
import Navbar from './Navbar';

const Layout = ({ children, user }) => {
    return (
        <div className="page-wrapper">
            <Navbar user={user} />
            <div className="container main-content">
                {children}
            </div>
            <footer style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)' }}>
                <small>© 2024 College Kart. Built for Campus.</small>
            </footer>
        </div>
    );
};

export default Layout;
