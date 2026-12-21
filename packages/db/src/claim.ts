// biome-ignore-all lint/performance/noAwaitInLoops: kinds and retries are sequential on purpose
import { type Code } from '../prisma/generated/client'
import { prisma } from './client'

// every user gets one of each. the `kind` column of the imported codes
export const KINDS = ['yearly', 'lifetime'] as const

/**
 * Gives a user one code of every kind, never one that belongs to someone
 * else. Safe to call again (it fills in whatever is missing) and to call
 * concurrently, for the same user or for different ones.
 */
export async function claimCodes(userId: string): Promise<Array<Code>> {
  // only people the importer found may claim
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  })

  if (!user) {
    return []
  }

  const mine = await prisma.code.findMany({
    select: {
      kind: true,
    },
    where: {
      userId,
    },
  })

  for (const kind of KINDS) {
    if (!mine.some((code) => code.kind === kind)) {
      await claimOne(userId, kind)
    }
  }

  return prisma.code.findMany({
    orderBy: {
      kind: 'asc',
    },
    where: {
      userId,
    },
  })
}

async function claimOne(userId: string, kind: (typeof KINDS)[number]) {
  while (true) {
    const code = await prisma.code.findFirst({
      where: {
        kind,
        userId: null,
      },
    })

    // none left
    if (!code) {
      return
    }

    try {
      // `userId: null` is checked by the database in the same statement as the
      // update, so if someone else took this code first it matches nothing
      const { count } = await prisma.code.updateMany({
        data: {
          claimedAt: new Date(),
          userId,
        },
        where: {
          code: code.code,
          userId: null,
        },
      })

      if (count === 1) {
        return
      }
    } catch (error) {
      // a double click: the unique (userId, kind) turned this request away
      // because the first one already took this kind. Judged by the outcome,
      // since the error looks different per driver
      if (
        await prisma.code.findFirst({
          where: {
            kind,
            userId,
          },
        })
      ) {
        return
      }

      throw error
    }

    // lost that code to someone else, go round for the next one
  }
}
