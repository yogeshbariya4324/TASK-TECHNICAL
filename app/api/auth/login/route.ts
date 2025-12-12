import { db } from "@/lib/db";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { signToken, signRefreshToken } from "@/lib/jwt";


export async function POST(req: Request) {
  const { email, password } = await req.json();

  const [rows]: any = await db.query( 
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  const user = rows[0];
  if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

console.log("user",user);
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return NextResponse.json({ message: "Invalid password" }, { status: 401 });

  const payload = { id: user.id, role: user.role };

  console.log("--- LOGIN SUCCESSFUL ---");
    console.log("JWT Payload:", payload);

  const token = await signToken(payload);

  const refreshToken = await signRefreshToken(payload);

  const res = NextResponse.json({ success: true, role: user.role });
 res.cookies.set("token", token, { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 1, 
        path: '/'
    });

   res.cookies.set("refreshToken", refreshToken, { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7, 
        path: '/'
    });

    console.log("set token",res);

  return res;
}
