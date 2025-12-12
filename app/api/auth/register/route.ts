import { db } from "@/lib/db";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

const SALT_ROUNDS = 10;

export async function POST(req: Request) {
    try {
        const { email, password, role } = await req.json();

        if (!email || !password || !role) {
            return NextResponse.json({ message: "Email, password, and role are required." }, { status: 400 });
        }

    
        const [existingUsers]: any = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );
        
        if (existingUsers.length > 0) {
            return NextResponse.json({ message: "User already exists with this email." }, { status: 409 });
        }

        
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        

        
        const [result]: any = await db.query(
            "INSERT INTO users (email, password, role) VALUES (?, ?, ?)",
            [email, hashedPassword, role]
        );

        if (result.insertId) {
            return NextResponse.json({ 
                success: true, 
                message: "Registration successful!",
                userId: result.insertId 
            }, { status: 201 });
        } else {
            return NextResponse.json({ message: "Registration failed due to database error." }, { status: 500 });
        }

    } catch (error) {
        console.error("Registration error:", error);
        return NextResponse.json({ message: "An unexpected error occurred." }, { status: 500 });
    }
}
