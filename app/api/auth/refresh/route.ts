import { NextResponse } from "next/server";
import { signToken, signRefreshToken, verifyRefreshToken } from "@/lib/jwt";
import { cookies } from "next/headers";

export async function POST() {

    const cookieStore: any = cookies();

    const refreshToken = cookieStore.get("refreshToken")?.value;
    if (!refreshToken) {
        return NextResponse.json({ message: "Refresh token missing" }, { status: 401 });
    }

    const payload: any = await verifyRefreshToken(refreshToken);
    
    if (!payload || !payload.id) {
        const response = NextResponse.json({ message: "Refresh token invalid or expired" }, { status: 401 });
        response.cookies.delete("refreshToken");
        response.cookies.delete("token");
        return response;
    }

    
    const newAccessToken = await signToken({ id: payload.id, role: payload.role });
    const newRefreshToken = await signRefreshToken({ id: payload.id, role: payload.role }); 

    const res = NextResponse.json({ 
        success: true, 
        message: "Token refreshed",
        role: payload.role 
    });
    
    res.cookies.set("token", newAccessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/' });
    res.cookies.set("refreshToken", newRefreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 7, path: '/' });

    return res;
}
