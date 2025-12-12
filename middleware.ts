import { NextResponse } from "next/server";
import { verifyToken, TokenPayload } from "./lib/jwt"; 
import { JwtPayload } from "jsonwebtoken";


function isObjectPayload(payload: any): payload is JwtPayload {
    return typeof payload === 'object' && payload !== null && 'role' in payload;
}


const ACCESS_CONTROL_RULES = [

    { path: "/dashboard", roles: ["Admin", "Manager", "Viewer"] },
    
    { path: "/protected/admin", roles: ["Admin"] }, 
    
    { path: "/protected/manager", roles: ["Admin", "Manager"] }, 
];

export async function middleware(req: any) {
    const token = req.cookies.get("token")?.value;
    const url = req.nextUrl.clone();
    const pathname = req.nextUrl.pathname;
console.log('pathName----->',pathname);
    if (
        pathname === "/login" || 
        pathname === "/register" || 
        pathname === "/" ||
        pathname.startsWith("/api/auth") 
    ) {
        
        if (token && await verifyToken(token) && (pathname === "/login" || pathname === "/register")) {
          console.log('pathname',pathname);
            url.pathname = "/dashboard";
            return NextResponse.redirect(url);
        }
        return NextResponse.next();
    }

    
    const rawPayload: TokenPayload | null = token ? await verifyToken(token) : null;

    let payload: TokenPayload | null = null;
   
    if (rawPayload && isObjectPayload(rawPayload)) { 
        payload = rawPayload;
    }
    
    
    if (!token || !payload || !payload.role) {
        url.pathname = "/login";
        return NextResponse.redirect(url);
    }

   
    const requiredRoute = ACCESS_CONTROL_RULES.find(r => pathname.startsWith(r.path));

    if (requiredRoute) {
        
        if (!requiredRoute.roles.includes(payload.role)) {
            url.pathname = "/403"; 
            return NextResponse.redirect(url);
        }
    }
    
    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|login|register).*)'],
};