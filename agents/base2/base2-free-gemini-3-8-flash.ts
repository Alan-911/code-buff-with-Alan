import { FREEBUFF_GEMINI_38_FLASH_MODEL_ID } from '@codebuff/common/constants/freebuff-models'

import { createBase2 } from './base2'

const definition = {
  ...createBase2('free', {
    model: FREEBUFF_GEMINI_38_FLASH_MODEL_ID,
  }),
  id: 'base2-free-gemini-3-8-flash',
  displayName: 'Buffy the Gemini 3.8 Flash Free Orchestrator',
}

export default definition
