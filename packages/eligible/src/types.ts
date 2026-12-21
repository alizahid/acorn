export type User = {
  id: string
  username: string
}

export type Reactor = User & {
  bot?: boolean
}

export type Channel = {
  id: string
  last_message_id?: string | null
  parent_id?: string | null
  type: number
}

export type Message = {
  author: {
    bot?: boolean
    id: string
    username: string
  }
  id: string
  reactions?: Array<{
    count: number
    emoji: {
      id: string | null
      name: string
    }
  }>
}

export type Threads = {
  has_more?: boolean
  threads: Array<
    Channel & {
      thread_metadata: {
        archive_timestamp: string
      }
    }
  >
}

// called with people as soon as they are found, so nothing is lost if a run stops
export type Save = (users: Array<User>) => Promise<void>
