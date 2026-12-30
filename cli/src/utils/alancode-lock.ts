import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'
import fs from 'fs'
import path from 'path'

import { getConfigDir } from './auth'

interface WorkspaceLockFile {
  version: 1
  salt: string
  hash: string
  updatedAt: string
}

const LOCK_FILENAME = 'alancode-lock.json'
const KEY_LENGTH = 64

export const getWorkspaceLockPath = (): string => {
  return path.join(getConfigDir(), LOCK_FILENAME)
}

function readLockFile(): WorkspaceLockFile | null {
  const lockPath = getWorkspaceLockPath()
  if (!fs.existsSync(lockPath)) {
    return null
  }
  try {
    const raw = fs.readFileSync(lockPath, 'utf8')
    const parsed = JSON.parse(raw) as Partial<WorkspaceLockFile>
    if (
      parsed.version === 1 &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      parsed.salt.length > 0 &&
      parsed.hash.length > 0
    ) {
      return parsed as WorkspaceLockFile
    }
    return null
  } catch {
    return null
  }
}

export function hasWorkspacePassword(): boolean {
  return readLockFile() !== null
}

export function setWorkspacePassword(password: string): void {
  const configDir = getConfigDir()
  fs.mkdirSync(configDir, { recursive: true })

  const salt = randomBytes(16).toString('hex')
  const derivedKey = scryptSync(password, salt, KEY_LENGTH).toString('hex')

  const data: WorkspaceLockFile = {
    version: 1,
    salt,
    hash: derivedKey,
    updatedAt: new Date().toISOString(),
  }

  const lockPath = getWorkspaceLockPath()
  fs.writeFileSync(lockPath, JSON.stringify(data, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  })
}

export function verifyWorkspacePassword(password: string): boolean {
  const lockData = readLockFile()
  if (!lockData) {
    return false
  }
  try {
    const stored = Buffer.from(lockData.hash, 'hex')
    const candidate = scryptSync(password, lockData.salt, KEY_LENGTH)
    if (stored.length !== candidate.length) {
      return false
    }
    return timingSafeEqual(stored, candidate)
  } catch {
    return false
  }
}

export function clearWorkspacePassword(): void {
  const lockPath = getWorkspaceLockPath()
  if (fs.existsSync(lockPath)) {
    fs.unlinkSync(lockPath)
  }
}
