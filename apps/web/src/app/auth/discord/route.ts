import { redirect } from 'next/navigation'
import { type NextRequest, NextResponse } from 'next/server'

import { saveCookie } from '~/claim/auth'
import { REDIRECT_URI } from '~/claim/config'
import { CodeSchema, TokenSchema } from '~/claim/schemas'

export async function GET(request: NextRequest) {
  try {
    const code = CodeSchema.parse(request.nextUrl.searchParams.get('code'))

    const result = await fetch('https://discord.com/api/v10/oauth2/token', {
      body: new URLSearchParams({
        client_id: process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID,
        client_secret: process.env.DISCORD_CLIENT_SECRET,
        code,
        grant_type: 'authorization_code',
        redirect_uri: REDIRECT_URI,
      }),
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
      },
      method: 'post',
    })

    const data = TokenSchema.parse(await result.json())

    const destination = new URL('/claim', process.env.NEXT_PUBLIC_WEB_URL)

    const response = NextResponse.redirect(destination)

    saveCookie(response, data)

    return response
  } catch {
    redirect('/claim')
  }
}
