import { env } from '@codebuff/common/env'

import { getFreebuffLiveStats } from '@/server/live-stats'

import LiveClient from './live-client'

import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function generateMetadata(): Promise<Metadata> {
  const canonical = `${env.NEXT_PUBLIC_CODEBUFF_APP_URL}/live`
  return {
    title: 'Live AlanCode Users',
    description: 'Live aggregate AlanCode usage by country and model.',
    alternates: {
      canonical,
    },
    openGraph: {
      title: 'Live AlanCode Users',
      description: 'Live aggregate AlanCode usage by country and model.',
      url: canonical,
      type: 'website',
      siteName: 'AlanCode',
    },
  }
}

export default async function LivePage() {
  const initialStats = await getFreebuffLiveStats()
  return <LiveClient initialStats={initialStats} />
}
