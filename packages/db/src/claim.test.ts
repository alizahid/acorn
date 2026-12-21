// TEST_DATABASE_URL=postgres://you@localhost/acorn_test bun run test
import { expect, test } from 'bun:test'

const url = process.env.TEST_DATABASE_URL

// this test wipes the User and Code tables
if (!(url && ['localhost', '127.0.0.1'].includes(new URL(url).hostname))) {
  throw new Error('TEST_DATABASE_URL must point at a local database')
}

process.env.DATABASE_URL = url

const { claimCodes, prisma } = await import('./index')

const people = Array.from(
  {
    length: 8,
  },
  (_, index) => `user${index}`,
)

function claimed() {
  return prisma.code.findMany({
    orderBy: {
      code: 'asc',
    },
    where: {
      userId: {
        not: null,
      },
    },
  })
}

test('every user gets one of each kind, nobody gets a code twice', async () => {
  await prisma.code.deleteMany()
  await prisma.user.deleteMany()

  await prisma.user.createMany({
    data: people.map((id) => ({
      id,
      name: id,
      reason: 'text',
    })),
  })

  // 5 of each, and user7 already owns one of the lifetime ones
  await prisma.code.createMany({
    data: ['yearly', 'lifetime'].flatMap((kind) =>
      Array.from(
        {
          length: 5,
        },
        (_, index) => ({
          code: `${kind}-${index}`,
          kind,
        }),
      ),
    ),
  })

  await prisma.code.update({
    data: {
      claimedAt: new Date(),
      userId: 'user7',
    },
    where: {
      code: 'lifetime-0',
    },
  })

  // not on the list
  expect(await claimCodes('outsider')).toEqual([])

  // everybody mashes the button 3 times at once
  const results = await Promise.all(
    people.flatMap((id) =>
      [id, id, id].map(async (user) => ({
        codes: await claimCodes(user),
        user,
      })),
    ),
  )

  // what a call returns is always that user's own codes
  for (const { codes, user } of results) {
    expect(codes.every((code) => code.userId === user)).toBe(true)
  }

  const rows = await claimed()

  // every code of both kinds went out exactly once
  expect(rows.filter((row) => row.kind === 'yearly')).toHaveLength(5)
  expect(rows.filter((row) => row.kind === 'lifetime')).toHaveLength(5)

  // nobody holds two of a kind, and user7 kept the code they already had
  expect(new Set(rows.map((row) => `${row.userId}/${row.kind}`)).size).toBe(10)
  expect(rows.find((row) => row.code === 'lifetime-0')?.userId).toBe('user7')

  // asking again changes nothing
  const before = JSON.stringify(rows)

  await Promise.all(people.map((id) => claimCodes(id)))

  expect(JSON.stringify(await claimed())).toBe(before)

  // more codes arrive later: only the people missing one are topped up
  await prisma.code.createMany({
    data: Array.from(
      {
        length: 3,
      },
      (_, index) => ({
        code: `yearly-late-${index}`,
        kind: 'yearly',
      }),
    ),
  })

  await Promise.all(people.map((id) => claimCodes(id)))

  const after = await claimed()

  expect(after.filter((row) => row.kind === 'yearly')).toHaveLength(8)

  // the first 10 are untouched
  for (const row of rows) {
    expect(after.find((late) => late.code === row.code)?.userId).toBe(
      row.userId,
    )
  }
})
