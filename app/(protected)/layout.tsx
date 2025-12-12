'use client'; 

import React from 'react';
import Link from 'next/link'; 
import LogoutButton from '@/components/LogoutButton'; 

const Sidebar = () => (
    <aside style={styles.sidebar}>
        <h3 style={styles.sidebarHeader}> Project Menu</h3>
        <nav>
            <ul style={styles.navList}>
                <li style={styles.navItem}>
                    <Link href="/dashboard" style={styles.navLink}>
                    Dashboard Home
                    </Link>
                </li>
                
                <li style={styles.navItem}>
                    <Link href="/data-tables" style={styles.navLink}>
                    Advanced Data Table
                    </Link>
                </li>
                
                <li style={styles.navItem}>
                    <Link href="/file-upload" style={styles.navLink}>
                    File Upload
                    </Link>
                </li>
            </ul>
        </nav>

        <div style={styles.logoutContainer}>
            <LogoutButton />
        </div>
        
    </aside>
);


interface DashboardLayoutProps {
    children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    return (
        <div style={styles.container}>
            
            <header style={styles.header}>
                <h1 style={styles.appTitle}>My Secure App</h1>
                <div style={styles.headerUser}>
                    <span>Welcome, Admin!</span>
                </div>
            </header>

            <div style={styles.mainContentArea}>
                
                <Sidebar />
                
                <main style={styles.mainContent}>
                    {children}
                </main>
            </div>
            
            <footer style={styles.footer}>
                <p style={{ margin: 0 }}>© 2025 MyApp - All Rights Reserved.</p>
            </footer>
        </div>
    );
}


const styles: { [key: string]: React.CSSProperties } = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: '#f8f9fa',
    },
    header: {
        backgroundColor: '#007bff',
        color: 'white',
        padding: '15px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    },
    appTitle: {
        margin: 0,
        fontSize: '1.5rem',
        fontWeight: 'bold',
    },
    headerUser: {
        fontSize: '0.9rem',
        opacity: 0.9,
    },
    mainContentArea: {
        display: 'flex',
        flexGrow: 1,
    },
    sidebar: {
        width: '250px',
        backgroundColor: '#ffffff',
        padding: '20px 0',
        borderRight: '1px solid #e0e0e0',
        boxShadow: '2px 0 5px rgba(0, 0, 0, 0.05)',
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'space-between', 
    },
    sidebarHeader: {
        padding: '0 20px 15px',
        color: '#343a40',
        borderBottom: '1px solid #e9ecef',
    },
    navList: {
        listStyle: 'none',
        padding: 0,
        margin: 0,
    },
    navItem: {
        transition: 'background-color 0.2s',
    },
    navLink: {
        display: 'block',
        padding: '10px 20px',
        textDecoration: 'none',
        color: '#495057',
    },
    
    logoutContainer: {
        padding: '20px',
        borderTop: '1px solid #e9ecef',
        marginTop: 'auto', 
    },
    mainContent: {
        flexGrow: 1,
        padding: '30px',
    },
    footer: {
        backgroundColor: '#343a40',
        color: '#ffffff',
        textAlign: 'center',
        padding: '10px',
        fontSize: '0.8rem',
        borderTop: '4px solid #007bff',
    },
};