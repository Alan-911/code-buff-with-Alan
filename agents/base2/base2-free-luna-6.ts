import { FREEBUFF_GPT_6_LUNA_MODEL_ID } from '@codebuff/common/constants/freebuff-models'

import { createBase2 } from './base2'

const definition = {
  ...createBase2('free', {
    model: FREEBUFF_GPT_6_LUNA_MODEL_ID,
  }),
  id: 'base2-free-luna-6',
  displayName: 'Buffy the GPT-6 Luna Free Orchestrator',
  reasoningOptions: {
    enabled: true,
    effort: 'medium' as const,
  },
}

export default definition
