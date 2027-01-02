import { NextResponse } from 'next/server'

const rawApiUrl = (process.env.API_URL || '').trim()
const defaultOrigin = process.env.NODE_ENV === 'production'
  ? 'https://deal-scrapper-backend.onrender.com'
  : 'http://localhost:8080'

const normalized = (rawApiUrl || defaultOrigin).replace(/\/$/, '')
const BASE_URL = normalized.endsWith('/api') ? normalized : `${normalized}/api`

export async function POST(request) {
  const body = await request.json().catch(() => null)

  if (
    !body ||
    typeof body.name !== 'string' || !body.name.trim() ||
    typeof body.email !== 'string' || !body.email.trim() ||
    typeof body.message !== 'string' || !body.message.trim()
  ) {
    return NextResponse.json(
      { message: 'Name, email, and message are required.' },
      { status: 400 },
    )
  }

  try {
    const response = await fetch(`${BASE_URL}/subscribers/send-contact-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: body.name.trim(),
        email: body.email.trim(),
        message: body.message.trim(),
      }),
      cache: 'no-store',
    })
    const responseText = await response.text()
    let result

    try {
      result = responseText ? JSON.parse(responseText) : {}
    } catch {
      result = { message: responseText || response.statusText }
    }

    return NextResponse.json(result, { status: response.status })
  } catch {
    return NextResponse.json(
      { message: 'Unable to reach the contact email service.' },
      { status: 502 },
    )
  }
}