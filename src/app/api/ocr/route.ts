import { runOCR } from "@/lib/ocr-provider"
import { NextRequest } from "next/server"

export const runtime = "nodejs"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { imageBase64, mediaType } = body
    const result = await runOCR(imageBase64, mediaType)
    return Response.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return Response.json(
      { items: [], error: `OCR processing failed: ${msg}` },
      { status: 500 }
    )
  }
}
