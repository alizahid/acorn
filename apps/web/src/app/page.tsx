import {
  AppStoreLogoIcon,
  CoffeeIcon,
  DiscordLogoIcon,
} from '@phosphor-icons/react/dist/ssr'
import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

import { Button } from '~/components/button'
import { Logo } from '~/components/logo'

export default function Page() {
  const t = useTranslations('page.landing')

  const actions = [
    {
      href: 'https://apps.apple.com/us/app/acorn-for-reddit/id6642670049',
      icon: <AppStoreLogoIcon className="size-6" weight="fill" />,
      key: 'appStore',
    },
    {
      href: 'https://discord.gg/sWzw5GU5RV',
      icon: <DiscordLogoIcon className="size-6" weight="fill" />,
      key: 'discord',
    },
    {
      href: 'https://buymeacoffee.com/acornblue',
      icon: <CoffeeIcon className="size-6" weight="fill" />,
      key: 'coffee',
    },
  ] as const

  return (
    <main className="flex min-h-screen flex-col items-center gap-32 px-8 py-32">
      <header className="flex flex-col items-center gap-2">
        <Logo className="size-24" />

        <h1 className="text-accent-a9 text-6xl font-bold">
          {t('header.title')}
        </h1>

        <p className="text-gray-a11 font-medium">{t('header.description')}</p>
      </header>

      <section className="flex flex-col gap-6 lg:flex-row">
        {actions.map((action) => (
          <Button href={action.href} key={action.key}>
            {action.icon}

            {t(`action.${action.key}`)}
          </Button>
        ))}
      </section>

      <section className="flex flex-col gap-6 lg:flex-row">
        <Image
          alt={t('screenshot.dark')}
          height={1972 / 2}
          src="/images/screenshot-dark.png"
          width={960 / 2}
        />

        <Image
          alt={t('screenshot.light')}
          height={1972 / 2}
          src="/images/screenshot-light.png"
          width={960 / 2}
        />
      </section>

      <footer className="flex flex-col items-center gap-4 text-sm leading-tight lg:flex-row">
        <p className="text-gray-11">
          {t('footer.copyright', {
            year: new Date(),
          })}
        </p>

        <Link
          className="text-accent-11 hover:text-accent-12 focus-visible:outline-accent-a7 rounded-sm outline-offset-4 focus-visible:outline-2"
          href="/faq"
        >
          {t('footer.faq')}
        </Link>

        <Link
          className="text-accent-11 hover:text-accent-12 focus-visible:outline-accent-a7 rounded-sm outline-offset-4 focus-visible:outline-2"
          href="/privacy"
        >
          {t('footer.privacy')}
        </Link>

        <Link
          className="text-accent-11 hover:text-accent-12 focus-visible:outline-accent-a7 rounded-sm outline-offset-4 focus-visible:outline-2"
          href="/terms"
        >
          {t('footer.terms')}
        </Link>
      </footer>
    </main>
  )
}
