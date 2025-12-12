'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import MetricCard from '@/components/MetricCard'; 
import { fetchDashboardMetrics, type DashboardMetrics } from '@/lib/metrics-data'; 

const TIME_PERIODS = [30, 90, 365];

const styles: { [key: string]: React.CSSProperties } = {
    metricsGrid: { 
        display: 'flex', 
        gap: '20px', 
        marginBottom: '40px',
        flexWrap: 'wrap'
    },
    timeSelector: {
        marginBottom: '20px',
        display: 'flex',
        gap: '10px'
    },
    button: {
        padding: '8px 15px',
        borderRadius: '4px',
        borderWidth: '1px', 
        borderStyle: 'solid',
        borderColor: '#ccc', 
        cursor: 'pointer',
        backgroundColor: '#f8f9fa',
        transition: 'background-color 0.1s, border-color 0.1s' 
    },
    activeButton: {
        backgroundColor: '#007bff',
        color: 'white',
        borderColor: '#007bff' 
    },
    loading: { 
        padding: '20px', 
        textAlign: 'center', 
        color: '#007bff' 
    }
};

export default function DashboardMetrics() {
    const [selectedPeriod, setSelectedPeriod] = useState(30);

    const { data, isLoading, isError } = useQuery<DashboardMetrics>({
        queryKey: ['dashboardMetrics'],
        queryFn: fetchDashboardMetrics,
        staleTime: 60000, 
    });

    if (isLoading) {
        return <div style={styles.loading}>📊 Loading dashboard metrics...</div>;
    }

    if (isError || !data) {
        return <div style={styles.loading}>❌ Error loading metrics.</div>;
    }

    const getMetricValue = (metricKey: keyof DashboardMetrics) => {
        const periodKey = `days${selectedPeriod}` as keyof typeof data.totalRevenue; 
        const metricData = data[metricKey];
        if (metricData && typeof metricData === 'object' && periodKey in metricData) {
            return (metricData as any)[periodKey];
        }
        return 0; 
    };
    
    const revenue = getMetricValue('totalRevenue');
    const totalOrders = getMetricValue('totalOrders'); 
    const activeUsers = getMetricValue('activeUsers'); 
    const conversionRate = getMetricValue('conversionRate');
    const churnRate = getMetricValue('churnRate'); 

    const metrics = [
        {
            title: `Total Revenue (Last ${selectedPeriod} Days)`,
            value: `$${revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            description: "Total sales revenue generated.",
            color: '#17a2b8',
        },
        {
            title: `Active Users (Last ${selectedPeriod} Days)`,
            value: activeUsers.toLocaleString(),
            description: "Total number of active users.",
            color: '#ffc107',
        },
        {
            title: `Conversion Rate (Last ${selectedPeriod} Days)`,
            value: `${(conversionRate * 100).toFixed(2)}%`,
            description: "User conversion rate.",
            color: '#28a745',
        },
        {
            title: `Churn Rate (Last ${selectedPeriod} Days)`,
            value: `${(churnRate * 100).toFixed(2)}%`,
            description: "Rate of customer loss.",
            color: '#dc3545',
        },
    ];

    return (
        <div>
            <div style={styles.timeSelector}>
                {TIME_PERIODS.map(period => (
                    <button
                        key={period}
                        onClick={() => setSelectedPeriod(period)}
                        style={{
                            ...styles.button,
                            ...(selectedPeriod === period ? styles.activeButton : {})
                        }}
                    >
                        {period} Days
                    </button>
                ))}
            </div>

            <div style={styles.metricsGrid}>
                {metrics.map((metric, index) => (
                    <MetricCard 
                        key={index}
                        title={metric.title}
                        value={metric.value}
                        description={metric.description}
                        color={metric.color}
                    />
                ))}
            </div>
        </div>
    );
}