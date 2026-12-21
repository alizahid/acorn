import { prisma } from '@acorn/db'

import { fetchProfile } from '~/claim/auth'
import { ClaimPage } from '~/claim/page'

export default async function Page() {
  const profile = await fetchProfile()

  if (profile) {
    const [user, codes] = await Promise.all([
      prisma.user.findUnique({
        where: {
          id: profile.id,
        },
      }),
      prisma.code.findMany({
        where: {
          userId: profile.id,
        },
      }),
    ])

    return (
      <ClaimPage codes={codes} profile={profile} user={user ?? undefined} />
    )
  }

  return <ClaimPage profile={profile ?? undefined} />
}
