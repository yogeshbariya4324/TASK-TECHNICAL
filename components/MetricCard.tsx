import React from 'react';

interface MetricCardProps {
    title: string;
    value: string;
    description: string;
    icon?: React.ReactNode; 
    color?: string;
}

const styles: { [key: string]: React.CSSProperties } = {
    card: {
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        backgroundColor: '#ffffff',
        borderLeft: '5px solid',
        flex: 1, 
        minWidth: '200px',
    },
    title: {
        fontSize: '14px',
        color: '#6c757d',
        margin: '0 0 8px 0',
    },
    value: {
        fontSize: '24px',
        fontWeight: 'bold',
        margin: '0 0 4px 0',
    },
    description: {
        fontSize: '12px',
        color: '#adb5bd',
    },
};

export default function MetricCard({ title, value, description, icon, color = '#007bff' }: MetricCardProps) {
    return (
        <div style={{ ...styles.card, borderLeftColor: color }}>
            <p style={styles.title}>{title}</p>
            <h2 style={styles.value}>{value}</h2>
            <p style={styles.description}>{description}</p>
        </div>
    );
}