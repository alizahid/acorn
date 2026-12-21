import { cookies } from 'next/headers'
import { type NextResponse } from 'next/server'

import { COOKIE } from './config'
import { ProfileSchema, type Token } from './schemas'

export async function fetchProfile() {
  const jar = await cookies()

  const token = jar.get(COOKIE)?.value

  if (!token) {
    return null
  }

  try {
    const result = await fetch('https://discord.com/api/v10/users/@me', {
      headers: {
        authorization: `Bearer ${token}`,
      },
    })

    return ProfileSchema.parse(await result.json())
  } catch {
    return null
  }
}

export function saveCookie(response: NextResponse, { access_token }: Token) {
  response.cookies.set(COOKIE, access_token, {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
}
