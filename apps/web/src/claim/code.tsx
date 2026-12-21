import { type Code } from '@acorn/db'
import { CheckCircleIcon, CopyIcon } from '@phosphor-icons/react/dist/ssr'
import { useRef, useState } from 'react'

type Props = {
  code: Code
}

export function CodeCard({ code }: Props) {
  const timer = useRef<NodeJS.Timeout>(null)

  const [copied, setCopied] = useState(false)

  return (
    <div className="bg-gray-2 flex flex-col rounded-lg">
      <p className="p-2 text-sm leading-tight">{code.kind}</p>

      <div className="bg-gray-3 flex rounded-b-lg">
        <input
          className="flex-1 px-2 font-mono outline-none"
          disabled
          value={code.code}
        />

        <button
          className="ring-accent-8 flex size-10 items-center justify-center rounded-lg outline-none focus-visible:ring-2"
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
            <CheckCircleIcon className="text-green-9 size-5" weight="fill" />
          ) : (
            <CopyIcon className="size-5" />
          )}
        </button>
      </div>
    </div>
  )
}
