'use client'

import { type Code, type User } from '@acorn/db'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useTransition } from 'react'

import { Button } from '~/components/button'
import { Logo } from '~/components/logo'

import { claimCode } from './action'
import { CodeCard } from './code'
import { type Profile } from './schemas'

type Props = {
  codes?: Array<Code>
  profile: Profile
  user?: User
}

export function Claim({ codes, profile, user }: Props) {
  const router = useRouter()

  const t = useTranslations('claim.claim')

  const [pending, start] = useTransition()

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 p-6">
      <Logo className="size-12" />

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">{t('title')}</h1>

        <p className="text-gray-11 text-sm">
          {t(
            codes?.length
              ? 'description.yes'
              : user
                ? 'description.empty'
                : 'description.no',
            {
              name: profile.username,
            },
          )}
        </p>
      </div>

      {codes?.length === 2 ? (
        <div className="flex flex-col gap-4">
          {codes.map((code) => (
            <CodeCard code={code} key={code.code} />
          ))}

          <p className="bg-accent-3 rounded-lg p-4 text-sm">{t('hint')}</p>
        </div>
      ) : (
        <Button
          loading={pending}
          onClick={() => {
            start(async () => {
              await claimCode()

              router.refresh()
            })
          }}
        >
          {t('title')}
        </Button>
      )}
    </div>
  )
}
