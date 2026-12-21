import { type Code } from '@acorn/db'
import {
  CheckCircleIcon,
  CopyIcon,
  ExportIcon,
} from '@phosphor-icons/react/dist/ssr'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'

type Props = {
  code: Code
}

export function CodeCard({ code }: Props) {
  const t = useTranslations('claim.code')

  const timer = useRef<NodeJS.Timeout>(null)

  const [copied, setCopied] = useState(false)

  const kind = code.kind as 'lifetime' | 'yearly'

  return (
    <div className="bg-gray-2 flex flex-col rounded-lg">
      <div className="flex justify-between gap-4 p-3 text-sm leading-tight">
        <p className="font-medium">{t(`${kind}.title`)}</p>

        <p className="tabular-nums">{t(`${kind}.description`)}</p>
      </div>

      <div className="bg-gray-3 flex rounded-lg">
        <input
          className="flex-1 px-3 font-mono outline-none"
          disabled
          value={code.code}
        />

        <Link
          className="ring-accent-8 hover:bg-gray-4 flex size-12 items-center justify-center rounded-lg outline-none focus-visible:ring-2"
          href={`https://apps.apple.com/redeem?ctx=offercodes&id=6642670049&code=${code.code}`}
        >
          <ExportIcon className="size-6" />
        </Link>

        <button
          className="ring-accent-8 hover:bg-gray-4 flex size-12 items-center justify-center rounded-lg outline-none focus-visible:ring-2"
          onClick={async () => {
            if (timer.current) {
              clearTimeout(timer.current)
            }

            await navigator.clipboard.writeText(code.code)

            setCopied(true)

            timer.current = setTimeout(() => {
              setCopied(false)
            }, 3000)
          }}
          type="button"
        >
          {copied ? (
            <CheckCircleIcon className="text-green-9 size-6" weight="fill" />
          ) : (
            <CopyIcon className="size-6" />
          )}
        </button>
      </div>
    </div>
  )
}
