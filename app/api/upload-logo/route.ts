import { type NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { query } from "@/lib/db";
import type { ResultSetHeader } from "mysql2";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const rawFile = formData.get("logo");

    // Validate file presence & shape
    if (!rawFile || typeof (rawFile as File).arrayBuffer !== "function") {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const file = rawFile as File;

    // Validate file type
    if (!file.type || !file.type.startsWith("image/")) {
      return NextResponse.json({ error: "File must be an image" }, { status: 400 });
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), "public", "uploads");
    try {
      await mkdir(uploadsDir, { recursive: true });
    } catch (mkdirErr) {
      // Log the mkdir error so it's "used" and won't trigger linter warnings.
      // This is non-fatal: directory may already exist or a race occurred.
       
      console.debug("uploads mkdir warning (ignored):", mkdirErr);
    }

    // Generate unique filename
    const rawName = typeof file.name === "string" ? file.name : "";
    const extCandidate = rawName.includes(".") ? rawName.split(".").pop() ?? "" : "";
    const extension = /^[a-zA-Z0-9]+$/.test(extCandidate) && extCandidate.length <= 6 ? extCandidate : "png";
    const filename = `logo-${Date.now()}.${extension}`;
    const filepath = join(uploadsDir, filename);

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filepath, buffer);

    // Update logo URL in database
    const logoUrl = `/uploads/${filename}`;
    await query<ResultSetHeader>(
      'INSERT INTO settings (setting_key, setting_value) VALUES ("company_logo_url", ?) ON DUPLICATE KEY UPDATE setting_value = ?',
      [logoUrl, logoUrl],
    );

    return NextResponse.json({ logoUrl, message: "Logo uploaded successfully" });
  } catch (err) {
    // use the caught error so ESLint doesn't complain and we still log useful info
     
    console.error("Error uploading logo:", err);
    return NextResponse.json({ error: "Failed to upload logo" }, { status: 500 });
  }
}
