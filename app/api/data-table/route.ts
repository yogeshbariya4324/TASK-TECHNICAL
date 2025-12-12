import { NextResponse } from 'next/server';
import { db } from '@/lib/db'; 

export async function GET(req: Request) {
    const url = new URL(req.url);

    // 🔥 Correct pagination logic
    const page = parseInt(url.searchParams.get("page") || "1");
    const pageSize = parseInt(url.searchParams.get("pageSize") || "10");

    const limit = pageSize;
    const offset = (page - 1) * pageSize;

    const sortBy = url.searchParams.get('sortBy') || 'id'; 
    const sortOrder = url.searchParams.get('sortOrder') === 'asc' ? 'ASC' : 'DESC'; 
    const globalSearch = url.searchParams.get('search') || '';

    let whereClause = '';
    let searchParams: string[] = [];
    
    if (globalSearch) {
        const searchPattern = `%${globalSearch}%`;
        whereClause = `
            WHERE 
                name LIKE ? OR 
                category LIKE ? OR 
                CAST(price AS CHAR) LIKE ?
        `;
        searchParams = [searchPattern, searchPattern, searchPattern];
    }

    const dataQuery = `
        SELECT 
            id, name, category, price, stock, created_at 
        FROM 
            products
        ${whereClause} 
        ORDER BY 
            ${sortBy} ${sortOrder}
        LIMIT ? OFFSET ?;
    `;

    const countQuery = `
        SELECT COUNT(id) AS totalCount 
        FROM products
        ${whereClause};
    `;

    try {
        const dataParams = [...searchParams, limit, offset];
        const [dataRows]: any = await db.query(dataQuery, dataParams);

        const [countRows]: any = await db.query(countQuery, searchParams);
        const totalCount = countRows[0].totalCount;

        return NextResponse.json({
            data: dataRows,
            meta: {
                totalRows: totalCount,
                page,
                pageSize,
                limit,
                offset
            }
        });
    } catch (error) {
        return NextResponse.json({ message: "Failed to fetch data" }, { status: 500 });
    }
}
