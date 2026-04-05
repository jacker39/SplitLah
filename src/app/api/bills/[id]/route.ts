import { kv } from "@vercel/kv"

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await kv.get(`bill:${id}`)
    if (!data) {
      return Response.json({ error: "Not found" }, { status: 404 })
    }
    return Response.json(data)
  } catch {
    return Response.json({ error: "Failed to fetch bill" }, { status: 500 })
  }
}
