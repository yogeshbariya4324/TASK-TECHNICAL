'use client'; 

import React, { useState, useEffect } from 'react';
import DashboardSkeletonCard from './DashboardSkeletonCard';

interface RevenueData {
    revenue30Days: number;
    revenue90Days: number;
    revenue365Days: number;
    totalTransactions: number;
}

export default function RevenuePollingCard({ initialData }: { initialData: RevenueData }) {
    
    const [data, setData] = useState(initialData);
    const [isLoading, setIsLoading] = useState(false);

    const formatCurrency = (amount: number) => 
        new Intl.NumberFormat('en-IN', { 
            style: 'currency', 
            currency: 'INR' 
        }).format(amount);

    const fetchLatestData = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/dashboard/revenue'); 
            if (!res.ok) throw new Error('Network response was not ok');
            
            const latestData: RevenueData = await res.json();
            setData(latestData);
        } catch (error) {
            console.error("Polling failed:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const interval = setInterval(() => {
            fetchLatestData();
        }, 15000); 

        return () => clearInterval(interval);
    }, []); 

    if (isLoading) { 
        return <DashboardSkeletonCard />;
    }

    return (
        <div>
            <h2>Realtime Revenue Metrics {isLoading ? '(Refreshing...)' : ''}</h2>

            <div style={styles.cardContainer}>
                
                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Revenue (30 Days)</h3>
                    <p style={styles.cardValue}>{formatCurrency(data.revenue30Days)}</p>
                </div>

                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Revenue (90 Days)</h3>
                    <p style={styles.cardValue}>{formatCurrency(data.revenue90Days)}</p>
                </div>
            </div>
        </div>
    );
}

const styles: { [key: string]: React.CSSProperties } = {
    cardContainer: {
        display: 'flex',
        gap: '20px',
        marginTop: '20px',
        flexWrap: 'wrap',
    },
    card: {
        backgroundColor: 'white',
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
        padding: '20px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
        minWidth: '200px',
        flex: 1,
    },
    cardTitle: {
        margin: '0 0 10px 0',
        fontSize: '1rem',
        color: '#6c757d',
    },
    cardValue: {
        margin: 0,
        fontSize: '2rem',
        fontWeight: 'bold',
        color: '#007bff',
    }
};