'use server';

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers'; 
import type { ResponseCookies } from 'next/dist/compiled/@edge-runtime/cookies';


export async function logout() {
    const cookiesStore = cookies() as unknown as ResponseCookies;
    const sessionCookieName = process.env.SESSION_COOKIE_NAME || 'session_token'; 
    cookiesStore.set(sessionCookieName, '', {
        maxAge: 0, 
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
    });
    redirect('/login');
}