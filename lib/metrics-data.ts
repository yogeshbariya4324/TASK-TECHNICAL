export interface MetricValueByTime {
    days30: number;
    days90: number;
    days365: number;
}

export interface DashboardMetrics {
    totalRevenue: MetricValueByTime;
    totalOrders: MetricValueByTime; 
    activeUsers: MetricValueByTime; 
    conversionRate: MetricValueByTime; 
    churnRate: MetricValueByTime; 
}

export const fetchDashboardMetrics = async (): Promise<DashboardMetrics> => {
    const response = await fetch('/api/dashboard/metrics', {
    }); 
    
    if (!response.ok) {
        throw new Error(`Failed to fetch dashboard metrics. Status: ${response.status}`);
    }
    return response.json();
};