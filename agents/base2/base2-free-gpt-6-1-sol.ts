import { FREEBUFF_GPT_61_SOL_MODEL_ID } from '@codebuff/common/constants/freebuff-models'

import { createBase2 } from './base2'

const definition = {
  ...createBase2('free', {
    model: FREEBUFF_GPT_61_SOL_MODEL_ID,
  }),
  id: 'base2-free-gpt-6-1-sol',
  displayName: 'Buffy the GPT-6.1 Sol Free Orchestrator',
  reasoningOptions: {
    enabled: true,
    effort: 'medium' as const,
  },
}

export default definition
