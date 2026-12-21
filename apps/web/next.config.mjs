import createMdxPlugin from '@next/mdx'
import createIntlPlugin from 'next-intl/plugin'

const withIntl = createIntlPlugin('./src/intl/index.ts')
const withMdx = createMdxPlugin()

/** @type {import('next').NextConfig} */
const config = {
  agentRules: false,
  experimental: {
    agentFeedback: false,
    agentUpgrade: false,
  },
  transpilePackages: ['@acorn/db'],
}

export default withIntl(withMdx(config))
