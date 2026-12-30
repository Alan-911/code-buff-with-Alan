import { FREEBUFF_GEMINI_4_ARGON_MODEL_ID } from '@codebuff/common/constants/freebuff-models'

import { createBase2 } from './base2'

const definition = {
  ...createBase2('free', {
    model: FREEBUFF_GEMINI_4_ARGON_MODEL_ID,
  }),
  id: 'base2-free-gemini-4-argon',
  displayName: 'Buffy the Gemini 4 Argon Free Orchestrator',
  reasoningOptions: {
    enabled: true,
    effort: 'medium' as const,
  },
}

export default definition
