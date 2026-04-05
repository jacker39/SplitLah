import { kv } from "@vercel/kv"
import { nanoid } from "nanoid"

export async function POST(req: Request) {
  try {
    const bill = await req.json()
    const id = nanoid(8)
    await kv.set(
      `bill:${id}`,
      JSON.stringify({ ...bill, id, createdAt: new Date().toISOString() }),
      { ex: 60 * 60 * 24 * 30 }
    )
    return Response.json({ id })
  } catch {
    return Response.json({ error: "Failed to save bill" }, { status: 500 })
  }
}
