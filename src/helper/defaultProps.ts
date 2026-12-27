import { aggregators, locales, redColorScaleGenerator } from './'
import type { AggregatorTemplate } from './'
import type {
  PivotInputData,
  TableOptions,
  RendererDefinition,
  Locale,
  ValueFilterConfig,
  SortersConfig,
  DerivedAttributesConfig,
} from '../types'
import type { PropType } from 'vue'

export default {
  data: {
    type: [Array, Object, Function] as PropType<PivotInputData>,
    required: true
  },
  aggregators: {
    type: Object as PropType<Record<string, AggregatorTemplate>>,
    default: () => aggregators
  },
  aggregatorName: {
    type: String,
    default: 'Count'
  },
  heatmapMode: String as PropType<'full' | 'col' | 'row' | ''>,
  tableColorScaleGenerator: {
    type: Function,
    default: (value: number[]) => redColorScaleGenerator(value),
  },
  tableOptions: {
    type: Object as PropType<TableOptions>,
    default: () => ({})
  },
  renderers: {
    type: Object as PropType<Record<string, RendererDefinition>>,
    default: () => ({})
  },
  rendererName: {
    type: String,
    default: 'Table'
  },
  locale: {
    type: String,
    default: 'en'
  },
  languagePack: {
    type: Object as PropType<Record<string, Locale>>,
    default: () => locales
  },
  showRowTotal: {
    type: Boolean as PropType<boolean>,
    default: true
  },
  showColTotal: {
    type: Boolean as PropType<boolean>,
    default: true
  },
  cols: {
    type: Array as PropType<string[]>,
    default: () => []
  },
  rows: {
    type: Array as PropType<string[]>,
    default: () => []
  },
  vals: {
    type: Array as PropType<string[]>,
    default: () => []
  },
  attributes: {
    type: Array as PropType<string[]>,
    default: () => []
  },
  valueFilter: {
    type: Object as PropType<ValueFilterConfig>,
    default: () => ({})
  },
  sorters: {
    type: [Function, Object] as PropType<SortersConfig>,
    default: () => ({})
  },
  derivedAttributes: {
    type: [Function, Object] as PropType<DerivedAttributesConfig>,
    default: () => ({})
  },
  rowOrder: {
    type: String as PropType<'key_a_to_z' | 'value_a_to_z' | 'value_z_to_a'>,
    default: 'key_a_to_z',
    validator: (value: string) =>
      ['key_a_to_z', 'value_a_to_z', 'value_z_to_a'].indexOf(value) !== -1
  },
  colOrder: {
    type: String as PropType<'key_a_to_z' | 'value_a_to_z' | 'value_z_to_a'>,
    default: 'key_a_to_z',
    validator: (value: string) =>
      ['key_a_to_z', 'value_a_to_z', 'value_z_to_a'].indexOf(value) !== -1
  },
  tableMaxWidth: {
    type: Number,
    default: 0,
    validator: (value: number) => value >= 0
  }
}