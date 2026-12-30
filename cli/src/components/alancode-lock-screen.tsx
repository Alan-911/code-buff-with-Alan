import { TextAttributes } from '@opentui/core'
import { useKeyboard } from '@opentui/react'
import React, { useCallback, useEffect, useState } from 'react'

import { useLogo } from '../hooks/use-logo'
import { useSheenAnimation } from '../hooks/use-sheen-animation'
import { useTerminalDimensions } from '../hooks/use-terminal-dimensions'
import { useTheme } from '../hooks/use-theme'
import {
  hasWorkspacePassword,
  setWorkspacePassword,
  verifyWorkspacePassword,
} from '../utils/alancode-lock'
import { exitFreebuffCleanly } from '../utils/freebuff-exit'
import { getLogoAccentColor, getLogoBlockColor } from '../utils/theme-system'

import type { KeyEvent } from '@opentui/core'

type LockStep =
  | 'unlock'
  | 'verify-current'
  | 'setup-new'
  | 'setup-confirm'

interface AlanCodeLockScreenProps {
  forceChangePassword?: boolean
  onUnlocked: () => void
}

const MIN_PASSWORD_LENGTH = 4

function isPrintableKey(key: KeyEvent): boolean {
  const name = key.name
  if (!name) return true
  if (name.length === 1) return true
  if (name === 'space') return true
  return false
}

export const AlanCodeLockScreen: React.FC<AlanCodeLockScreenProps> = ({
  forceChangePassword = false,
  onUnlocked,
}) => {
  const theme = useTheme()
  const { contentMaxWidth, terminalWidth } = useTerminalDimensions()

  const initialHasPassword = hasWorkspacePassword()
  const [step, setStep] = useState<LockStep>(() => {
    if (forceChangePassword) {
      return initialHasPassword ? 'verify-current' : 'setup-new'
    }
    return initialHasPassword ? 'unlock' : 'setup-new'
  })

  const [inputValue, setInputValue] = useState('')
  const [pendingNewPassword, setPendingNewPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [cursorVisible, setCursorVisible] = useState(true)
  const [sheenPosition, setSheenPosition] = useState(0)

  const blockColor = getLogoBlockColor(theme.name)
  const accentColor = getLogoAccentColor(theme.name)
  const { applySheenToChar } = useSheenAnimation({
    logoColor: theme.foreground,
    accentColor,
    blockColor,
    terminalWidth,
    sheenPosition,
    setSheenPosition,
  })

  const { component: logoComponent } = useLogo({
    availableWidth: contentMaxWidth,
    accentColor,
    blockColor,
    applySheenToChar,
  })

  useEffect(() => {
    const timer = setInterval(() => {
      setCursorVisible((prev) => !prev)
    }, 550)
    return () => clearInterval(timer)
  }, [])

  const handleSubmit = useCallback(() => {
    const value = inputValue

    if (step === 'unlock') {
      if (!value) {
        setErrorMessage('Please enter your password.')
        return
      }
      if (verifyWorkspacePassword(value)) {
        setErrorMessage(null)
        onUnlocked()
      } else {
        setInputValue('')
        setErrorMessage('Incorrect password — please try again.')
      }
      return
    }

    if (step === 'verify-current') {
      if (!value) {
        setErrorMessage('Enter your current password to continue.')
        return
      }
      if (verifyWorkspacePassword(value)) {
        setInputValue('')
        setErrorMessage(null)
        setStatusMessage('Current password verified.')
        setStep('setup-new')
      } else {
        setInputValue('')
        setErrorMessage('Incorrect current password.')
      }
      return
    }

    if (step === 'setup-new') {
      if (value.length < MIN_PASSWORD_LENGTH) {
        setErrorMessage(
          `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
        )
        return
      }
      setPendingNewPassword(value)
      setInputValue('')
      setErrorMessage(null)
      setStatusMessage(null)
      setStep('setup-confirm')
      return
    }

    if (step === 'setup-confirm') {
      if (value !== pendingNewPassword) {
        setPendingNewPassword('')
        setInputValue('')
        setStatusMessage(null)
        setErrorMessage('Passwords did not match — please set it again.')
        setStep('setup-new')
        return
      }
      setWorkspacePassword(value)
      setErrorMessage(null)
      onUnlocked()
    }
  }, [inputValue, onUnlocked, pendingNewPassword, step])

  useKeyboard(
    useCallback(
      (key: KeyEvent) => {
        const name = (key.name ?? '').toLowerCase()

        if ((key.ctrl && name === 'c') || name === 'escape' || name === 'esc') {
          key.preventDefault?.()
          void exitFreebuffCleanly()
          return
        }

        if (name === 'return' || name === 'enter') {
          key.preventDefault?.()
          handleSubmit()
          return
        }

        if (name === 'backspace' || (key.ctrl && name === 'h')) {
          key.preventDefault?.()
          setInputValue((prev) => prev.slice(0, -1))
          setErrorMessage(null)
          return
        }

        if (key.ctrl && name === 'u') {
          key.preventDefault?.()
          setInputValue('')
          setErrorMessage(null)
          return
        }

        if (key.ctrl || key.meta || key.option) {
          return
        }

        if (!isPrintableKey(key)) {
          return
        }

        const seq = key.sequence ?? (name === 'space' ? ' ' : '')
        if (!seq || seq.charCodeAt(0) < 0x20 || seq.charCodeAt(0) === 0x7f) {
          return
        }

        key.preventDefault?.()
        setInputValue((prev) => prev + seq)
        setErrorMessage(null)
      },
      [handleSubmit],
    ),
  )

  const badgeText =
    step === 'unlock'
      ? 'WORKSPACE LOCKED'
      : step === 'verify-current'
        ? 'CHANGE PASSWORD'
        : 'WORKSPACE SETUP'

  const promptLabel =
    step === 'unlock'
      ? 'Enter your workspace password'
      : step === 'verify-current'
        ? 'Enter your current password'
        : step === 'setup-new'
          ? 'Create your AlanCode workspace password'
          : 'Confirm your new password'

  const maskedInput = '•'.repeat(inputValue.length)
  const cardWidth = Math.min(54, Math.max(36, contentMaxWidth - 4))

  return (
    <box
      style={{
        width: '100%',
        height: '100%',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.background,
        paddingLeft: 2,
        paddingRight: 2,
        gap: 1,
      }}
    >
      <box style={{ marginBottom: 1 }}>{logoComponent}</box>

      <box
        style={{
          flexDirection: 'row',
          gap: 1,
          marginBottom: 1,
        }}
      >
        <text
          style={{ fg: theme.primary }}
          attributes={TextAttributes.BOLD}
        >
          ◆ {badgeText}
        </text>
      </box>

      <box
        border={['top', 'bottom', 'left', 'right']}
        borderStyle="rounded"
        borderColor={errorMessage ? theme.error : theme.primary}
        style={{
          width: cardWidth,
          flexDirection: 'column',
          backgroundColor: theme.surface,
          paddingLeft: 2,
          paddingRight: 2,
          paddingTop: 1,
          paddingBottom: 1,
          gap: 1,
        }}
      >
        <text
          style={{ fg: theme.foreground }}
          attributes={TextAttributes.BOLD}
        >
          {promptLabel}
        </text>

        <box
          border={['top', 'bottom', 'left', 'right']}
          borderStyle="single"
          borderColor={theme.border}
          style={{
            width: '100%',
            paddingLeft: 1,
            paddingRight: 1,
            backgroundColor: theme.agentContentBg,
          }}
        >
          <text style={{ fg: theme.primary, wrapMode: 'none' }}>
            <span fg={theme.primary}>› </span>
            <span fg={theme.foreground}>{maskedInput}</span>
            <span fg={cursorVisible ? theme.primary : theme.agentContentBg}>
              ▌
            </span>
          </text>
        </box>

        {statusMessage && !errorMessage && (
          <text style={{ fg: theme.success, wrapMode: 'word' }}>
            ✓ {statusMessage}
          </text>
        )}

        {errorMessage ? (
          <text style={{ fg: theme.error, wrapMode: 'word' }}>
            ✕ {errorMessage}
          </text>
        ) : (
          <text style={{ fg: theme.muted, wrapMode: 'word' }}>
            {step === 'setup-new'
              ? `At least ${MIN_PASSWORD_LENGTH} characters. Stored locally as a salted hash.`
              : step === 'setup-confirm'
                ? 'Re-enter the same password and press Enter.'
                : 'Type your password and press Enter to unlock.'}
          </text>
        )}
      </box>

      <box style={{ marginTop: 1 }}>
        <text style={{ fg: theme.muted }}>
          <span fg={theme.primary}>Enter</span> submit ·{' '}
          <span fg={theme.primary}>Ctrl+U</span> clear ·{' '}
          <span fg={theme.primary}>Ctrl+C</span> exit
        </text>
      </box>
    </box>
  )
}
