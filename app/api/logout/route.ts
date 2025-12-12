import { NextResponse } from 'next/server';

export async function POST() {
    const sessionCookieName = process.env.SESSION_COOKIE_NAME || 'session_token'; 
    const expirationDate = new Date(Date.now() - 1000).toUTCString();
    const response = NextResponse.json({ message: "Logout successful" }, { status: 200 });
    response.headers.set('Set-Cookie', 
        `${sessionCookieName}=; Path=/; Expires=${expirationDate}; HttpOnly; Secure; SameSite=Lax`
    );
    return response;
}