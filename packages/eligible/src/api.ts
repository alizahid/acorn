/** biome-ignore-all lint/performance/noAwaitInLoops: go away */

import { sleep } from 'bun'

import { last, uniqBy } from 'lodash'

import { cache, persist } from './cache'
import {
  type Channel,
  type Message,
  type Reactor,
  type Save,
  type Threads,
  type User,
} from './types'

export async function discord<Type>(path: string): Promise<Type | null> {
  while (true) {
    const url = new URL(`/api/v10${path}`, 'https://discord.com')

    const response = await fetch(url, {
      headers: {
        Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
      },
    })

    if (response.status === 429) {
      const { retry_after } = (await response.json()) as {
        retry_after: number
      }

      await sleep(retry_after * 1000 + 100)

      continue
    }

    if (response.status === 403) {
      console.warn('skipped (no access)', path)

      return null
    }

    if (!response.ok) {
      throw new Error(`${response.status} ${path} ${await response.text()}`)
    }

    return (await response.json()) as Type
  }
}

// `--dev` keeps test runs short. the real run has no limits
const dev = process.argv.includes('--dev')

const cap = (value: number) => (dev ? value : Number.POSITIVE_INFINITY)

const MAX_MESSAGE_BATCHES = cap(2) // of 100, per channel or thread, per run
const MAX_THREADS = cap(5) // per channel
const MAX_REACTED_MESSAGES = cap(10) // announcements to read reactions from
const MAX_EMOJI = cap(3) // per announcement

const newer = (a: string, b: string) => BigInt(a) > BigInt(b)

function newestId(messages: Array<Message>) {
  return messages
    .map((message) => message.id)
    .reduce((a, b) => (newer(a, b) ? a : b))
}

function oldestId(messages: Array<Message>) {
  return messages
    .map((message) => message.id)
    .reduce((a, b) => (newer(a, b) ? b : a))
}

// reads a channel or thread, saving people after every batch. new messages
// since last time first, then older history we haven't read yet
async function crawl(channelId: string, save: Save, latest?: string | null) {
  const path = `/channels/${channelId}/messages?limit=100`

  let state = cache.messages[channelId] as
    | (typeof cache.messages)[string]
    | undefined

  // nothing to catch up on if the thread's last message is one we already have
  const upToDate = !!state && !!latest && !newer(latest, state.newest)

  if (state && !upToDate) {
    while (true) {
      const batch = await discord<Array<Message>>(
        `${path}&after=${state.newest}`,
      )

      if (!batch || batch.length === 0) {
        break
      }

      await save(authors(batch))

      state.newest = newestId(batch)
      await persist()

      if (batch.length < 100) {
        break
      }
    }
  }

  if (state?.complete) {
    return
  }

  for (let batches = 0; batches < MAX_MESSAGE_BATCHES; batches += 1) {
    const batch = await discord<Array<Message>>(
      state ? `${path}&before=${state.oldest}` : path,
    )

    if (!batch || batch.length === 0) {
      if (state) {
        state.complete = true
        await persist()
      }

      break
    }

    await save(authors(batch))

    // only remembered once the people are saved
    if (state) {
      state.oldest = oldestId(batch)
    } else {
      state = {
        complete: false,
        newest: newestId(batch),
        oldest: oldestId(batch),
      }

      cache.messages[channelId] = state
    }

    // a short batch is the first message in the channel
    state.complete = batch.length < 100

    await persist()

    if (state.complete) {
      break
    }
  }
}

// every message in a channel, newest first. not remembered, see reactions
async function listMessages(channelId: string): Promise<Array<Message>> {
  const messages: Array<Message> = []

  let query = ''

  for (let batches = 0; batches < MAX_MESSAGE_BATCHES; batches += 1) {
    const batch = await discord<Array<Message>>(
      `/channels/${channelId}/messages?limit=100${query}`,
    )

    if (!batch || batch.length === 0) {
      break
    }

    messages.push(...batch)

    // a short batch is the last one, no need to ask again
    if (batch.length < 100) {
      break
    }

    query = `&before=${last(batch)?.id}`
  }

  return messages
}

// threads under the given channels. forum posts are threads too
async function fetchThreads(
  server: string,
  channelIds: Array<string>,
): Promise<Array<Channel>> {
  const active = await discord<Threads>(`/guilds/${server}/threads/active`)

  const threads: Array<Channel> = []

  for (const channelId of channelIds) {
    // active threads come back for the whole server
    const found = (active?.threads ?? []).filter(
      (thread) => thread.parent_id === channelId,
    )

    let query = ''

    while (found.length < MAX_THREADS) {
      const page = await discord<Threads>(
        `/channels/${channelId}/threads/archived/public?limit=100${query}`,
      )

      if (!page || page.threads.length === 0) {
        break
      }

      found.push(...page.threads)

      if (!page.has_more) {
        break
      }

      // unlike messages, this one takes a timestamp and not an id
      query = `&before=${encodeURIComponent(last(page.threads)?.thread_metadata.archive_timestamp ?? '')}`
    }

    threads.push(...found.slice(0, MAX_THREADS))
  }

  return threads
}

// saves every page of people who used one emoji on a message
async function fetchReactors(
  channelId: string,
  messageId: string,
  emoji: string,
  save: Save,
) {
  let query = ''

  while (true) {
    const batch = await discord<Array<Reactor>>(
      `/channels/${channelId}/messages/${messageId}/reactions/${encodeURIComponent(emoji)}?limit=100${query}`,
    )

    if (!batch || batch.length === 0) {
      break
    }

    await save(toUsers(batch))

    if (batch.length < 100) {
      break
    }

    query = `&after=${last(batch)?.id}`
  }
}

function toUsers(users: Array<Reactor>): Array<User> {
  return uniqBy(
    users
      .filter((user) => !user.bot)
      .map((user) => ({
        id: user.id,
        username: user.username,
      })),
    'id',
  )
}

function authors(messages: Array<Message>) {
  return toUsers(messages.map((message) => message.author))
}

// everyone who reacted to a message in the announcement channels
export async function fetchFromAnnouncement(
  channelIds: Array<string>,
  save: Save,
) {
  for (const channelId of channelIds) {
    // people react to old announcements too, so every message is listed each
    // run (cheap) and only emoji whose count changed have their people read
    const messages = (await listMessages(channelId))
      .filter((message) => message.reactions?.length)
      .slice(0, MAX_REACTED_MESSAGES)

    for (const message of messages) {
      cache.reactions[message.id] ??= {}

      const seen = cache.reactions[message.id]

      for (const { count, emoji } of (message.reactions ?? []).slice(
        0,
        MAX_EMOJI,
      )) {
        const key = emoji.id ? `${emoji.name}:${emoji.id}` : emoji.name

        if (seen[key] === count) {
          continue
        }

        await fetchReactors(channelId, message.id, key, save)

        seen[key] = count
        await persist()
      }
    }
  }
}

// everyone who posted in a text channel or in a thread under it
export async function fetchFromText(
  server: string,
  channelIds: Array<string>,
  save: Save,
) {
  for (const channelId of channelIds) {
    await crawl(channelId, save)
  }

  for (const thread of await fetchThreads(server, channelIds)) {
    await crawl(thread.id, save, thread.last_message_id)
  }
}

// everyone who posted or replied in a forum post
export async function fetchFromForum(
  server: string,
  channelIds: Array<string>,
  save: Save,
) {
  for (const thread of await fetchThreads(server, channelIds)) {
    await crawl(thread.id, save, thread.last_message_id)
  }
}
