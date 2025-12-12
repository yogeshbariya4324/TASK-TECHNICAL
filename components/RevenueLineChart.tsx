'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
    LineChart, 
    Line, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    AreaChart, 
    Area 
} from 'recharts';

import type { DailyRevenueData } from '@/app/api/dashboard/revenue-trend/route';

const fetchRevenueTrend = async (): Promise<DailyRevenueData[]> => {
    const response = await fetch('/api/dashboard/revenue-trend'); 
    if (!response.ok) {
        throw new Error('Failed to fetch revenue trend data.');
    }
    return response.json();
};

const styles: { [key: string]: React.CSSProperties } = {
    chartContainer: {
        width: '100%',
        height: '200px',
        padding: '20px',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
        marginBottom: '40px',
    },
    title: {
        marginBottom: '20px',
        fontSize: '1.2rem',
        color: '#343a40',
        fontWeight: '600'
    },
    loading: { 
        padding: '100px 20px', 
        textAlign: 'center', 
        color: '#007bff' 
    }
};

export default function RevenueLineChart() {
    
    const { data, isLoading, isError } = useQuery<DailyRevenueData[]>({
        queryKey: ['revenueTrend'],
        queryFn: fetchRevenueTrend,
        staleTime: 5 * 60 * 1000, 
    });

    if (isLoading) {
        return <div style={styles.loading}>📈 Loading Revenue Trend Chart...</div>;
    }

    if (isError || !data) {
        return <div style={styles.loading}>❌ Error loading revenue chart data.</div>;
    }

    const displayData = data.slice(-15); 
    
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div style={{ backgroundColor: 'white', border: '1px solid #ccc', padding: '10px' }}>
                    <p className="label">{`Date: ${label}`}</p>
                    <p className="intro" style={{ color: payload[0].color }}>{`Revenue: $${payload[0].value.toLocaleString()}`}</p>
                </div>
            );
        }
        return null;
    };


    return (
        <div style={styles.chartContainer}>
            <h3 style={styles.title}>Revenue Trend (Last 15 Days)</h3>
            
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={displayData}
                    margin={{
                        top: 10, right: 30, left: 0, bottom: 0,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    
                    <XAxis 
                        dataKey="date" 
                        tickFormatter={(tick) => {
                            const dateParts = tick.split('-');
                            if (dateParts.length > 2) {
                                return dateParts[2]; 
                            }
                            return tick;
                        }}
                        interval={4}
                        angle={-30}
                        textAnchor="end"
                        height={50}
                    />
                    
                    <YAxis 
                        domain={['auto', 'auto']}
                        tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                    />
                    
                    <Tooltip content={<CustomTooltip />} />

                    <Area 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#007bff" 
                        fillOpacity={0.8} 
                        fill="url(#colorRevenue)" 
                    />
                    
                    <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#007bff" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#007bff" stopOpacity={0.1}/>
                        </linearGradient>
                    </defs>

                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}