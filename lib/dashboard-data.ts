import { db } from "./db";

export async function fetchRevenueData() {
    console.log("--- Fetching Revenue Data (SSR) ---");

    const sqlQuery = `
        SELECT
            SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN amount ELSE 0 END) AS revenue30Days,
            SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY) THEN amount ELSE 0 END) AS revenue90Days,
            SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 365 DAY) THEN amount ELSE 0 END) AS revenue365Days,
            COUNT(id) AS totalTransactions
        FROM transactions;
    `;

    try {
        const [rows]: any = await db.query(sqlQuery);
        
        const data = {
            revenue30Days: parseFloat(rows[0].revenue30Days || 0),
            revenue90Days: parseFloat(rows[0].revenue90Days || 0),
            revenue365Days: parseFloat(rows[0].revenue365Days || 0),
            totalTransactions: parseInt(rows[0].totalTransactions || 0),
        };
        
        console.log("Revenue Data Fetched Successfully:", data);
        return data;

    } catch (error) {
        console.error("Error fetching revenue data:", error);
        return {
            revenue30Days: 0,
            revenue90Days: 0,
            revenue365Days: 0,
            totalTransactions: 0,
        };
    }
}