import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { signToken, signRefreshToken } from "@/lib/jwt";
import { users } from "@/lib/users";

export async function POST(req: Request) {
  const { email, password } = await req.json();

  const user = users.find(u => u.email === email);

  if (!user) {
    return NextResponse.json(
      { message: "User not found" },
      { status: 404 }
    );
  }

  const bcrypt = require("bcrypt");
  bcrypt.hash("Viewer@123", 10).then(console.log);
  
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return NextResponse.json(
      { message: "Invalid password" },
      { status: 401 }
    );
  }

  const payload = { id: user.id, role: user.role };

  const token = await signToken(payload);
  const refreshToken = await signRefreshToken(payload);

  const res = NextResponse.json({
    success: true,
    role: user.role,
  });

  res.cookies.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60, // 1 hour
    path: "/",
  });

  res.cookies.set("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });

  return res;
}
