interface DashboardMetrics {
    totalRevenue: number;
    totalOrders: number;
    newUsers: number;
    conversionRate: number; 
}

const fetchDashboardMetrics = async (): Promise<DashboardMetrics> => {
    const response = await fetch('/api/dashboard/metrics');
    if (!response.ok) {
        throw new Error('Failed to fetch dashboard metrics');
    }
    return response.json();
};