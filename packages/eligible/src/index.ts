import { prisma } from '@acorn/db'

import { fetchFromAnnouncement, fetchFromForum, fetchFromText } from './api'
import { type Save } from './types'

const SERVER = '1275830949795336223'

const CHANNELS = [
  {
    // announcements
    id: '1299749937277440120',
    type: 'announcement',
  },
  {
    // general
    id: '1275830949795336226',
    type: 'text',
  },
  {
    // help
    id: '1275833560724406274',
    type: 'text',
  },
  {
    // bugs
    id: '1275831548050014248',
    type: 'forum',
  },
  {
    // suggestions
    id: '1299755800415440959',
    type: 'forum',
  },
] as const

function ids(type: (typeof CHANNELS)[number]['type']) {
  return CHANNELS.filter((channel) => channel.type === type).map(
    (channel) => channel.id,
  )
}

const totals = {
  announcement: {
    added: 0,
    seen: 0,
  },
  forum: {
    added: 0,
    seen: 0,
  },
  text: {
    added: 0,
    seen: 0,
  },
}

// runs after every batch, so a stopped run keeps everything it found
function saver(reason: keyof typeof totals): Save {
  return async (users) => {
    if (users.length === 0) {
      return
    }

    // existing rows are left alone, so it is safe to run again
    const { count } = await prisma.user.createMany({
      data: users.map(({ id, username }) => ({
        id,
        name: username,
        reason,
      })),
      skipDuplicates: true,
    })

    totals[reason].seen += users.length
    totals[reason].added += count
  }
}

async function main() {
  await fetchFromAnnouncement(ids('announcement'), saver('announcement'))
  await fetchFromText(SERVER, ids('text'), saver('text'))
  await fetchFromForum(SERVER, ids('forum'), saver('forum'))

  // `seen` counts people found this run, `added` the ones that were new
  console.table(totals)
  console.log('eligible in database', await prisma.user.count())

  await prisma.$disconnect()
}

main()
