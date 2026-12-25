import { env } from '@codebuff/common/env'

export const siteConfig = {
  title: 'AlanCode',
  description:
    'Your AI coding agent in the terminal. No subscription. No configuration. Start in seconds.',
  keywords: () => [
    'AlanCode',
    'alancode',
    'AI Coding Agent',
    'AI Coding Assistant',
    'Terminal AI',
    'TypeScript',
    'React',
  ],
  url: () => env.NEXT_PUBLIC_CODEBUFF_APP_URL,
}
