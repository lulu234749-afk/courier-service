// app/api/settings/route.ts
import { type NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

type SettingRow = RowDataPacket & {
  setting_key?: unknown;
  setting_value?: unknown;
};

/**
 * GET all settings
 */
export async function GET() {
  try {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM settings");

    // Convert to key-value object
    const settingsObj: Record<string, string> = {};

    if (Array.isArray(rows)) {
      (rows as SettingRow[]).forEach((setting) => {
        const key = String(setting.setting_key ?? "");
        const value = String(setting.setting_value ?? "");
        if (key) settingsObj[key] = value;
      });
    }

    return NextResponse.json({ settings: settingsObj });
  } catch (error) {
    console.error("Get settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST update settings
 */
export async function POST(request: NextRequest) {
  try {
    const raw = (await request.json()) as unknown;

    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const body = raw as Record<string, unknown>;
    const settings = body.settings as Record<string, unknown> | undefined;

    if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
      return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
    }

    // Update each setting with safe string coercion
    for (const [key, value] of Object.entries(settings)) {
      const stringValue = String(value ?? "");
      await pool.query<ResultSetHeader>(
        "INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?",
        [key, stringValue, stringValue] as unknown[],
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
