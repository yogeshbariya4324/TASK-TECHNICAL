import { NextResponse } from 'next/server';
import { fetchRevenueData } from '@/lib/dashboard-data'; 

export async function GET() {
    try {
        const data = await fetchRevenueData();
        
        return NextResponse.json(data, {
            status: 200,
            headers: {
                'Cache-Control': 'no-store, max-age=0', 
            },
        });
    } catch (error) {
        console.error("API Error fetching revenue:", error);
        return NextResponse.json({ message: "Failed to fetch revenue data" }, { status: 500 });
    }
}