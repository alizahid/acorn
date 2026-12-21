import { type Code, type User } from '@acorn/db'

import { Claim } from './claim'
import { type Profile } from './schemas'
import { SignIn } from './sign-in'

type Props = {
  codes?: Array<Code>
  profile?: Profile
  user?: User
}

export function ClaimPage({ codes, profile, user }: Props) {
  if (profile) {
    return <Claim codes={codes} profile={profile} user={user} />
  }

  return <SignIn />
}
