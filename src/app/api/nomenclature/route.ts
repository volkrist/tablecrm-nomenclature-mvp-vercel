import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const token = process.env.TABLECRM_TOKEN
  if (!token) {
    return NextResponse.json({ error: "TABLECRM_TOKEN is not set" }, { status: 500 })
  }

  const body = await req.json()

  // TableCRM ожидает список (array) карточек
  const payload = Array.isArray(body) ? body : [body]

  const url = `https://app.tablecrm.com/api/v1/nomenclature/?token=${encodeURIComponent(token)}`

  const upstream = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  })

  const text = await upstream.text()
  return new NextResponse(text, {
    status: upstream.status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  })
}
