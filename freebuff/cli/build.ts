#!/usr/bin/env bun

/**
 * Freebuff CLI build script.
 *
 * Wraps the existing CLI build-binary.ts with FREEBUFF_MODE=true
 * to produce a free-only variant of the Codebuff CLI.
 *
 * Usage:
 *   bun freebuff/cli/build.ts <version>
 *
 * Example:
 *   bun freebuff/cli/build.ts 1.0.0
 */

import { spawnSync } from 'child_process'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = join(__dirname, '..', '..')

const version = process.argv[2]
if (!version) {
  console.error('Usage: bun freebuff/cli/build.ts <version>')
  process.exit(1)
}

console.log(`Building AlanCode v${version}...`)

const result = spawnSync(
  'bun',
  ['cli/scripts/build-binary.ts', 'alancode', version],
  {
    cwd: repoRoot,
    stdio: 'inherit',
    env: {
      ...process.env,
      FREEBUFF_MODE: 'true',
      NEXT_PUBLIC_CB_ENVIRONMENT:
        process.env.ALANCODE_DEV_BUILD === 'true' ? 'dev' : 'prod',
      NEXT_PUBLIC_CODEBUFF_APP_URL:
        process.env.ALANCODE_DEV_BUILD === 'true'
          ? (process.env.NEXT_PUBLIC_CODEBUFF_APP_URL ?? 'http://localhost:3000')
          : 'https://www.codebuff.com',
    },
  },
)

if (result.status !== 0) {
  console.error('AlanCode build failed')
  process.exit(result.status ?? 1)
}

console.log(`✅ AlanCode v${version} built successfully`)
