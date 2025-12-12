import { NextResponse } from 'next/server';

export interface DailyRevenueData {
    date: string; 
    revenue: number; 
}

function generateMockRevenueData(): DailyRevenueData[] {
    const data: DailyRevenueData[] = [];
    const today = new Date();

    for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        
        const formattedDate = date.toISOString().split('T')[0];
        const baseRevenue = 2500;
        const fluctuation = (Math.random() - 0.5) * 2 * 1000; 
        
        const trend = (29 - i) * 15; 
        
        const revenue = Math.round(baseRevenue + fluctuation + trend);

        data.push({
            date: formattedDate,
            revenue: revenue,
        });
    }

    return data;
}

export async function GET() {
    try {
        const mockData = generateMockRevenueData();
        return NextResponse.json(mockData, { status: 200 });

    } catch (error) {
        console.error('Error fetching revenue trend data:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' }, 
            { status: 500 }
        );
    }
}