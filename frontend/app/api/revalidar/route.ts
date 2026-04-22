import { revalidateTag } from "next/cache"
import { NextResponse } from "next/server"

export async function GET() {
  revalidateTag("products")
  return NextResponse.json({ ok: true, message: "Cache limpiado ✅" })
}
