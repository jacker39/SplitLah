export interface OCRItem {
  name: string
  price: number
}

export interface OCRResult {
  items: OCRItem[]
  error?: string
}

export async function runOCR(imageBase64: string, mediaType: string): Promise<OCRResult> {
  return runGeminiOCR(imageBase64, mediaType)
}

async function runGeminiOCR(imageBase64: string, mediaType: string): Promise<OCRResult> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return { items: [], error: "OCR not configured. Please add GEMINI_API_KEY to .env.local (get a free key at aistudio.google.com/app/apikey)." }
  }

  const { GoogleGenerativeAI } = await import("@google/generative-ai")
  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

  const prompt = `Extract all food and drink line items from this Malaysian receipt.
Return ONLY a valid JSON array. No markdown, no explanation, no code fences.
Format: [{"name":"Item Name","price":12.50}]
Rules:
- Individual items only
- Do NOT include subtotals, tax lines, service charges, totals, or rounding
- Prices in RM as numbers (not strings)`

  try {
    console.log("[OCR] Starting Gemini API call with image size:", imageBase64.length)
    const result = await model.generateContent([
      { inlineData: { data: imageBase64, mimeType: mediaType } },
      prompt,
    ])
    const text = result.response.text().replace(/```json|```/g, "").trim()
    console.log("[OCR] Raw API response:", text)
    const items = JSON.parse(text) as OCRItem[]
    console.log("[OCR] Parsed items:", items)
    if (!Array.isArray(items) || items.length === 0) {
      return { items: [], error: "No items found in receipt. Try a clearer photo or enter manually." }
    }
    return { items }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error("[OCR error]", msg)
    console.error("[OCR error stack]", err instanceof Error ? err.stack : "no stack")
    if (msg.includes("429") || msg.includes("quota") || msg.includes("Too Many Requests")) {
      return { items: [], error: "Too many scans right now. Wait a minute and try again." }
    }
    if (msg.includes("API key not valid") || msg.includes("API_KEY_INVALID")) {
      return { items: [], error: "API key invalid. Check your GEMINI_API_KEY in .env.local" }
    }
    return { items: [], error: "Could not read receipt. Try a clearer photo or enter manually." }
  }
}
