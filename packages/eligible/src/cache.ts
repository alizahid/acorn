import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

type Messages = {
  // reached the very first message
  complete: boolean
  // newest and oldest message ids we have already read
  newest: string
  oldest: string
}

type Cache = {
  // channel or thread id -> how much of its history we have read
  messages: Record<string, Messages>
  // message id -> emoji -> reaction count when we last read the reactors
  reactions: Record<string, Record<string, number>>
}

const dir = join(import.meta.dir, '..', '.cache')

// tied to the database: a cache from another one would skip people it never received
const name = createHash('sha256')
  .update(process.env.DATABASE_URL ?? '')
  .digest('hex')
  .slice(0, 12)

const file = join(dir, `${name}.json`)

// delete .cache (or the file) to fetch everything from scratch
export const cache: Cache = await readFile(file, 'utf8')
  .then((text) => JSON.parse(text) as Cache)
  .catch(() => ({
    messages: {},
    reactions: {},
  }))

// write then rename so stopping mid-write can't corrupt it
export async function persist() {
  await mkdir(dir, {
    recursive: true,
  })

  await writeFile(`${file}.tmp`, JSON.stringify(cache))
  await rename(`${file}.tmp`, file)
}
