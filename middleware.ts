import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import { JwtPayload } from "jsonwebtoken";

export interface RoleJwtPayload extends JwtPayload {
  id: number;
  role: "Admin" | "Manager" | "Viewer";
}

function isRolePayload(payload: any): payload is RoleJwtPayload {
  return (
    typeof payload === "object" &&
    payload !== null &&
    typeof payload.role === "string" &&
    ["Admin", "Manager", "Viewer"].includes(payload.role)
  );
}

const ACCESS_CONTROL_RULES = [
  { path: "/dashboard", roles: ["Admin", "Manager", "Viewer"] },
  { path: "/protected/admin", roles: ["Admin"] },
  { path: "/protected/manager", roles: ["Admin", "Manager"] },
];

export async function middleware(req: any) {
  const token = req.cookies.get("token")?.value;
  const pathname = req.nextUrl.pathname;
  const url = req.nextUrl.clone();

  console.log("pathName----->", pathname);

  if (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/api/auth")
  ) {
    if (token && (pathname === "/login" || pathname === "/register")) {
      const payload = await verifyToken(token);
      if (payload && isRolePayload(payload)) {
        url.pathname = "/dashboard";
        return NextResponse.redirect(url);
      }
    }
    return NextResponse.next();
  }

  if (!token) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  const rawPayload = await verifyToken(token);

  if (!rawPayload || !isRolePayload(rawPayload)) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  const requiredRule = ACCESS_CONTROL_RULES.find(rule =>
    pathname.startsWith(rule.path)
  );

  if (requiredRule && !requiredRule.roles.includes(rawPayload.role)) {
    url.pathname = "/403";
    return NextResponse.redirect(url);
  }

  const res = NextResponse.next();
res.headers.set("x-user-role", rawPayload.role);
return res;
}


export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|login|register).*)'],

};
