import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  try {
    // Test query to check if sessions table exists
    const [rows] = await pool.execute(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE() 
      AND table_name = 'sessions'
    `);
    
    if (Array.isArray(rows) && rows.length > 0) {
      return NextResponse.json({ 
        success: true, 
        message: "Sessions table exists", 
        tableExists: true 
      });
    } else {
      return NextResponse.json({ 
        success: true, 
        message: "Sessions table does not exist", 
        tableExists: false 
      });
    }
  } catch (error) {
    console.error("Database test error:", error);
    return NextResponse.json({ 
      success: false, 
      message: "Database connection failed", 
      error: error instanceof Error ? error.message : String(error) 
    });
  }
}