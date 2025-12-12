import React, { Suspense } from "react";

import { fetchRevenueData } from "@/lib/dashboard-data";
import RevenuePollingCard from "@/components/RevenuePollingCard";
import DashboardMetrics from "@/components/DashboardMetrics"; 

import RevenueLineChart from "@/components/RevenueLineChart"; 


export default async function DashboardPage() {
    
    const initialRevenueData = await fetchRevenueData();

    return (
        <div style={{ padding: '20px' }}>
            <h1>📊 Advanced Dashboard</h1>
            
            <hr style={{ margin: '20px 0' }} />

            <Suspense fallback={<div style={{ padding: '20px', textAlign: 'center' }}>📈 Loading Metrics...</div>}>
                <DashboardMetrics />
            </Suspense>
            
            <hr style={{ margin: '20px 0' }} />
            
            <h2 style={{ marginBottom: '20px' }}>Revenue Trends</h2>
            <Suspense fallback={<div style={{ padding: '50px', textAlign: 'center', height: '400px' }}>⏳ Loading Chart Data...</div>}>
                <RevenueLineChart /> 
            </Suspense>

            <hr style={{ margin: '20px 0' }} />
            
            <h2>Live Revenue Data</h2>
            
            <RevenuePollingCard initialData={initialRevenueData} />
            
            <p style={{marginTop: '40px', color: '#6c757d'}}>
             Live data refreshes every 15 seconds using polling. 
            </p>
        </div>
    );
}