import { VuePivottable, VuePivottableUi } from './components'
import * as PivotUtilities from './helper'
import TableRenderer from './components/pivottable/renderer'
import type { RendererDefinition } from './types'

const Renderer: Record<string, RendererDefinition> = {
  ...TableRenderer
}

export * from './composables'
export * from './types'

export { VuePivottable, VuePivottableUi, PivotUtilities, Renderer }
export default { VuePivottable, VuePivottableUi, PivotUtilities, Renderer }
