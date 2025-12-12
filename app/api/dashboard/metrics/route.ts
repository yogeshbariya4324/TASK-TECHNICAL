import { NextResponse } from 'next/server';

interface MetricValueByTime {
    days30: number;
    days90: number;
    days365: number;
}

interface DashboardMetrics {
    totalRevenue: MetricValueByTime;
    totalOrders: MetricValueByTime; 
    activeUsers: MetricValueByTime; 
    conversionRate: MetricValueByTime; 
    churnRate: MetricValueByTime; 
}

export async function GET(request: Request) {
    try {
        
        const mockMetrics: DashboardMetrics = {
            totalRevenue: {
                days30: 55000.50,
                days90: 160000.75,
                days365: 620000.99,
            },
            
            totalOrders: {
                days30: 950,
                days90: 2700,
                days365: 10500,
            },
            
            activeUsers: {
                days30: 850,
                days90: 1500,
                days365: 5000,
            },
            
            conversionRate: {
                days30: 0.055, 
                days90: 0.048, 
                days365: 0.040, 
            },
            
            churnRate: {
                days30: 0.02, 
                days90: 0.035, 
                days365: 0.05, 
            }
        };

        
        return NextResponse.json(mockMetrics, { status: 200 });

    } catch (error) {
        console.error('Error fetching dashboard metrics:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' }, 
            { status: 500 }
        );
    }
}