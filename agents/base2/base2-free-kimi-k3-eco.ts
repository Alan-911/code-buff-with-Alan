import { FREEBUFF_KIMI_K3_ECO_MODEL_ID } from '@codebuff/common/constants/freebuff-models'

import { createBase2 } from './base2'

const definition = {
  ...createBase2('free', {
    model: FREEBUFF_KIMI_K3_ECO_MODEL_ID,
  }),
  id: 'base2-free-kimi-k3-eco',
  displayName: 'Buffy the Kimi K3 Free Orchestrator',
}

export default definition
