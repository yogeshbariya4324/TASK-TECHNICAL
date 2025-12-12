

import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

const secret = new TextEncoder().encode(process.env.JWT_SECRET);
const refreshSecret = new TextEncoder().encode(process.env.REFRESH_SECRET);

export interface TokenPayload extends JWTPayload { 
    id: number;
    role: 'Admin' | 'Manager' | 'Viewer'; 
}

export async function signToken(payload: Omit<TokenPayload, 'iat' | 'exp'>) {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('1h') 
        .sign(secret);
}

export async function signRefreshToken(payload: Omit<TokenPayload, 'iat' | 'exp'>) {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d')
        .sign(refreshSecret);
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
    try {
        const { payload } = await jwtVerify(token, secret);
        return payload as TokenPayload;
    } catch (error) {
        console.error("JOSE Token Verification Failed:", error);
        return null;
    }
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload | null> {
    try {
        const { payload } = await jwtVerify(token, refreshSecret);
        return payload as TokenPayload;
    } catch (error) {
        console.error("JOSE Refresh Verification Failed:", error);
        return null;
    }
}