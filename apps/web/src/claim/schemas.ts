import { z } from 'zod'

export const CodeSchema = z.string().min(1)

export const TokenSchema = z.object({
  access_token: z.string(),
  expires_in: z.number(),
  refresh_token: z.string(),
})

export type Token = z.infer<typeof TokenSchema>

export const ProfileSchema = z.object({
  id: z.string(),
  username: z.string(),
})

export type Profile = z.infer<typeof ProfileSchema>
