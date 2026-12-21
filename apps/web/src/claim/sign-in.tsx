import { DiscordLogoIcon } from '@phosphor-icons/react/dist/ssr'
import { useTranslations } from 'next-intl'

import { Button } from '~/components/button'
import { Logo } from '~/components/logo'

import { REDIRECT_URI } from './config'

export function SignIn() {
  const t = useTranslations('claim.signIn')

  const url = new URL('/oauth2/authorize', 'https://discord.com')

  url.searchParams.set('client_id', process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('redirect_uri', REDIRECT_URI)
  url.searchParams.set('scope', 'identify')

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 p-6">
      <Logo className="size-12" />

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">{t('title')}</h1>

        <p className="text-gray-11 text-sm">{t('description')}</p>
      </div>

      <Button
        className="bg-[#5865f2] text-white hover:bg-[#4452bb] focus-visible:outline-[#5865f2]"
        href={url.toString()}
      >
        <DiscordLogoIcon className="size-[1lh]" weight="fill" />

        {t('label')}
      </Button>
    </div>
  )
}
