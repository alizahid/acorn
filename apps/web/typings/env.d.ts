// biome-ignore lint/style/noNamespace: go away
declare namespace NodeJS {
  // biome-ignore lint/style/useConsistentTypeDefinitions: go away
  export interface ProcessEnv {
    DATABASE_URL: string
    DISCORD_BOT_TOKEN: string
    DISCORD_CLIENT_SECRET: string
    NEXT_PUBLIC_DISCORD_CLIENT_ID: string
    NEXT_PUBLIC_WEB_URL: string
  }
}
