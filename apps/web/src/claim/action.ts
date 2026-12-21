'use server'

import { claimCodes } from '@acorn/db'

import { fetchProfile } from './auth'

export async function claimCode() {
  const profile = await fetchProfile()

  if (!profile) {
    return
  }

  await claimCodes(profile.id)
}
