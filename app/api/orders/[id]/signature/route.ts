import { type NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import type { ResultSetHeader } from "mysql2";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const raw = (await request.json()) as unknown;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const body = raw as Record<string, unknown>;
    const signatureData = typeof body.signatureData === "string" ? body.signatureData : "";
    const deliveryNotes = typeof body.deliveryNotes === "string" ? body.deliveryNotes : null;

    if (!signatureData) {
      return NextResponse.json({ error: "Signature data is required" }, { status: 400 });
    }

    const { id: idParam } = await params;
    const orderId =
      typeof idParam === "string" && /^\d+$/.test(idParam) ? Number(idParam) : NaN;
    if (Number.isNaN(orderId)) {
      return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
    }

    // Ensure signatures directory exists
    const signaturesDir = join(process.cwd(), "public", "signatures");
    try {
      await mkdir(signaturesDir, { recursive: true });
    } catch (mkdirErr) {
      // Log the error (used so linter won't complain) but don't fail the request:
      // directory may already exist or there may be a benign race.
       
      console.debug("signatures mkdir warning (ignored):", mkdirErr);
    }

    // Normalize base64 payload: accept full data URI or raw base64
    // data URI example: data:image/png;base64,AAAA...
    const dataUriMatch = signatureData.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/);
    const base64Payload = dataUriMatch ? dataUriMatch[2] : signatureData.replace(/^data:image\/[a-z]+;base64,/, "");
    const buffer = Buffer.from(base64Payload, "base64");

    const filename = `signature-${orderId}-${Date.now()}.png`;
    const filepath = join(signaturesDir, filename);
    await writeFile(filepath, buffer);

    const signatureUrl = `/signatures/${filename}`;

    // Update the order record and mark delivered
    await query<ResultSetHeader>(
      "UPDATE orders SET signature_url = ?, delivery_notes = ?, status = 'delivered', delivered_at = NOW() WHERE id = ?",
      [signatureUrl, deliveryNotes ?? null, orderId],
    );

    return NextResponse.json({ signatureUrl, message: "Signature saved and order marked as delivered" });
  } catch (error) {
    // log the error so it's actually used (fixes no-unused-vars) and return 500
     
    console.error("Error saving signature:", error);
    return NextResponse.json({ error: "Failed to save signature" }, { status: 500 });
  }
}
