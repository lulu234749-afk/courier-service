// app/api/admin/branding/route.ts
import { type NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

type SettingRow = RowDataPacket & {
  setting_key?: unknown;
  setting_value?: unknown;
};

// GET - Fetch all branding settings
export async function GET() {
  try {
    const rows = await query<RowDataPacket[]>(
      'SELECT setting_key, setting_value FROM settings WHERE setting_key LIKE "company_%" OR setting_key LIKE "%_url" OR setting_key = "primary_color"'
    );

    const brandingSettings: Record<string, string> = {};

    // Narrow each row and coerce to string safely
    (rows as SettingRow[]).forEach((row) => {
      const key = String(row.setting_key ?? "");
      const value = String(row.setting_value ?? "");
      if (key) brandingSettings[key] = value;
    });

    return NextResponse.json(brandingSettings);
  } catch (error) {
    console.error("Error fetching branding settings:", error);
    return NextResponse.json({ error: "Failed to fetch branding settings" }, { status: 500 });
  }
}

// PUT - Update branding settings
export async function PUT(request: NextRequest) {
  try {
    const raw = (await request.json()) as unknown;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json({ error: "Invalid settings data" }, { status: 400 });
    }

    const body = raw as Record<string, unknown>;
    const settings = body.settings as Record<string, unknown> | undefined;

    if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
      return NextResponse.json({ error: "Invalid settings data" }, { status: 400 });
    }

    // Use ResultSetHeader for INSERT/UPDATE responses (though we don't use the result here)
    for (const [key, value] of Object.entries(settings)) {
      const stringValue = String(value ?? "");
      await query<ResultSetHeader>(
        "INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?",
        [key, stringValue, stringValue]
      );
    }

    return NextResponse.json({ message: "Branding settings updated successfully" });
  } catch (error) {
    console.error("Error updating branding settings:", error);
    return NextResponse.json({ error: "Failed to update branding settings" }, { status: 500 });
  }
}
