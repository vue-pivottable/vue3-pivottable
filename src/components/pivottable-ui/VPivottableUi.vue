<template>
  <table class="pvtUi">
    <slot name="colGroup" />
    <tbody>
      <tr>
        <VRendererCell
          :renderer-items="rendererItems"
          :renderer-name="state.rendererName"
          @update:renderer-name="onUpdateRendererName"
        >
          <template
            v-if="$slots.rendererCell"
            #rendererCell
          >
            <slot name="rendererCell" />
          </template>
        </VRendererCell>

        <VDragAndDropCell
          classes="pvtAxisContainer pvtUnused pvtHorizList"
          cell-type="unused"
          :attributeNames="unusedAttrs"
          :all-filters="allFilters"
          :value-filter="state.valueFilter"
          :restricted-from-drag-drop="state.restrictedFromDragDrop"
          :hide-filter-box-of-unused-attributes="
            state.hideFilterBoxOfUnusedAttributes
          "
          :z-indices="pivotUiState.zIndices"
          :max-z-index="pivotUiState.maxZIndex"
          :open-status="pivotUiState.openStatus"
          @update:z-index-of-filter-box="onMoveFilterBoxToTop"
          @update:unselected-filter-values="onUpdateValueFilter"
          @update:open-status-of-filter-box="onUpdateOpenStatus"
          @update:dragged-attribute="onDraggedAttribute"
        />
      </tr>
      <tr>
        <VAggregatorCell
          :aggregator-items="aggregatorItems"
          :aggregator-name="state.aggregatorName"
          :row-order="state.rowOrder"
          :col-order="state.colOrder"
          :attributeNames="attributeNames"
          :hidden-from-aggregators="state.hiddenFromAggregators"
          :vals="state.vals"
          @update:aggregator-name="onUpdateAggregatorName"
          @update:row-order="onUpdateRowOrder"
          @update:col-order="onUpdateColOrder"
          @update:vals="onUpdateVals"
        >
          <template
            v-if="$slots.aggregatorCell"
            #aggregatorCell
          >
            <slot name="aggregatorCell" />
          </template>
        </VAggregatorCell>

        <VDragAndDropCell
          classes="pvtAxisContainer pvtHorizList pvtCols"
          cell-type="cols"
          :attributeNames="colAttrs"
          :all-filters="allFilters"
          :value-filter="state.valueFilter"
          :restricted-from-drag-drop="state.restrictedFromDragDrop"
          :hide-filter-box-of-unused-attributes="
            state.hideFilterBoxOfUnusedAttributes
          "
          :z-indices="pivotUiState.zIndices"
          :max-z-index="pivotUiState.maxZIndex"
          :open-status="pivotUiState.openStatus"
          @update:z-index-of-filter-box="onMoveFilterBoxToTop"
          @update:unselected-filter-values="onUpdateValueFilter"
          @update:open-status-of-filter-box="onUpdateOpenStatus"
          @update:dragged-attribute="onDraggedAttribute"
        >
          <template
            v-if="$slots.pvtAttr"
            #pvtAttr="propsValue"
          >
            <slot
              name="pvtAttr"
              v-bind="propsValue"
            />
          </template>
        </VDragAndDropCell>
      </tr>
      <tr>
        <VDragAndDropCell
          classes="pvtAxisContainer pvtVertList pvtRows"
          cell-type="rows"
          :attributeNames="rowAttrs"
          :all-filters="allFilters"
          :value-filter="state.valueFilter"
          :restricted-from-drag-drop="state.restrictedFromDragDrop"
          :hide-filter-box-of-unused-attributes="
            state.hideFilterBoxOfUnusedAttributes
          "
          :z-indices="pivotUiState.zIndices"
          :max-z-index="pivotUiState.maxZIndex"
          :open-status="pivotUiState.openStatus"
          @update:z-index-of-filter-box="onMoveFilterBoxToTop"
          @update:unselected-filter-values="onUpdateValueFilter"
          @update:open-status-of-filter-box="onUpdateOpenStatus"
          @update:dragged-attribute="onDraggedAttribute"
        >
          <template #pvtAttr="propsValue">
            <slot
              v-bind="propsValue"
              name="pvtAttr"
            />
          </template>
        </VDragAndDropCell>
        <td class="pvtOutput">
          <template v-if="$slots.outputSlot">
            <slot
              name="outputSlot"
              :output-slot="{ pivotData }"
            />
          </template>
          <template v-else-if="$slots.output">
            <slot name="output" />
          </template>
          <template v-else>
            <VPivottable v-bind="pivotProps" />
          </template>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { aggregators as defaultAggregators, PivotData, sortAs , locales, AggregatorTemplate, Locale } from '@/helper'
import VRendererCell from './VRendererCell.vue'
import VAggregatorCell from './VAggregatorCell.vue'
import VDragAndDropCell from './VDragAndDropCell.vue'
import VPivottable from '../pivottable/VPivottable.vue'
import TableRenderer from '../pivottable/renderer'
import { computed, watch, toRaw } from 'vue'
import {
  usePropsState,
  useMaterializeInput,
  usePivotUiState,
  provideFilterBox
} from '@/composables'
import { DefaultPropsType, PivotModelInterface, RendererDefinition, PivotInputData, ColorScaleGenerator, TableOptions, ValueFilterConfig, SortersConfig, DerivedAttributesConfig } from '@/types'

const props = withDefaults(
  defineProps<
    Partial<DefaultPropsType> & {
      data: PivotInputData
      renderers: Record<string, RendererDefinition>
      hiddenAttributes?: string[]
      hiddenFromAggregators?: string[]
      hiddenFromDragDrop?: string[]
      restrictedFromDragDrop?: string[]
      menuLimit?: number
      pivotModel?: PivotModelInterface
      hideFilterBoxOfUnusedAttributes?: boolean
      aggregators?: Record<string, AggregatorTemplate>
      aggregatorName?: string
      heatmapMode?: 'full' | 'col' | 'row' | ''
      tableColorScaleGenerator?: ColorScaleGenerator
      tableOptions?: TableOptions
      rendererName?: string
      locale?: string
      languagePack?: Record<string, Locale>
      showRowTotal?: boolean
      showColTotal?: boolean
      cols?: string[]
      rows?: string[]
      vals?: string[]
      attributes?: string[]
      valueFilter?: ValueFilterConfig
      sorters?: SortersConfig
      derivedAttributes?: DerivedAttributesConfig
      rowOrder?: 'key_a_to_z' | 'value_a_to_z' | 'value_z_to_a'
      colOrder?: 'key_a_to_z' | 'value_a_to_z' | 'value_z_to_a'
      tableMaxWidth?: number
      aggregatorMap?: Record<string, string>
    }
  >(),
  {
    aggregators: () => defaultAggregators,
    renderers: () => TableRenderer,
    hiddenAttributes: () => [],
    hiddenFromAggregators: () => [],
    pivotModel: undefined,
    hiddenFromDragDrop: () => [],
    restrictedFromDragDrop: () => [],
    menuLimit: 500,
    hideFilterBoxOfUnusedAttributes: false,
    rowOrder: 'key_a_to_z',
    colOrder: 'key_a_to_z',
    languagePack: () => locales,
    locale: 'en',
    rows: () => [],
    cols: () => [],
    vals: () => [],
    aggregatorName: 'Count',
    rendererName: 'Table',
    valueFilter: () => ({}),
    heatmapMode: '',
    tableColorScaleGenerator: undefined,
    tableOptions: () => ({}),
    attributes: () => [],
    sorters: () => ({}),
    derivedAttributes: () => ({}),
    tableMaxWidth: 0,
    aggregatorMap: () => ({})
  }
)

const emit = defineEmits<{
  'update:pivotModel': [model: PivotModelInterface]
  'change': [model: PivotModelInterface]
}>()

// pivotModel이 제공되면 해당 값으로 props 오버라이드
const propsWithModel = computed(() => {
  const base = {
    data: props.data,
    renderers: props.renderers,
    aggregators: props.aggregators || defaultAggregators,
    aggregatorName: props.aggregatorName || 'Count',
    heatmapMode: (props.heatmapMode || '') as 'full' | 'col' | 'row' | '',
    tableColorScaleGenerator: props.tableColorScaleGenerator,
    tableOptions: props.tableOptions,
    rendererName: props.rendererName || 'Table',
    locale: props.locale || 'en',
    languagePack: props.languagePack || locales,
    showRowTotal: props.showRowTotal,
    showColTotal: props.showColTotal,
    cols: props.cols || [],
    rows: props.rows || [],
    vals: props.vals || [],
    attributes: props.attributes,
    valueFilter: props.valueFilter || {},
    sorters: props.sorters,
    derivedAttributes: props.derivedAttributes,
    rowOrder: (props.rowOrder || 'key_a_to_z') as 'key_a_to_z' | 'value_a_to_z' | 'value_z_to_a',
    colOrder: (props.colOrder || 'key_a_to_z') as 'key_a_to_z' | 'value_a_to_z' | 'value_z_to_a',
    tableMaxWidth: props.tableMaxWidth,
    hiddenAttributes: props.hiddenAttributes || [],
    hiddenFromAggregators: props.hiddenFromAggregators || [],
    hiddenFromDragDrop: props.hiddenFromDragDrop || [],
    restrictedFromDragDrop: props.restrictedFromDragDrop || [],
    hideFilterBoxOfUnusedAttributes: props.hideFilterBoxOfUnusedAttributes || false
  }
  
  if (props.pivotModel && Object.keys(props.pivotModel).length > 0) {
    return {
      ...base,
      rows: props.pivotModel.rows || base.rows,
      cols: props.pivotModel.cols || base.cols,
      vals: props.pivotModel.vals || base.vals,
      aggregatorName: props.pivotModel.aggregatorName || base.aggregatorName,
      rendererName: props.pivotModel.rendererName || base.rendererName,
      valueFilter: props.pivotModel.valueFilter || base.valueFilter,
      rowOrder: (props.pivotModel.rowOrder || base.rowOrder) as 'key_a_to_z' | 'value_a_to_z' | 'value_z_to_a',
      colOrder: (props.pivotModel.colOrder || base.colOrder) as 'key_a_to_z' | 'value_a_to_z' | 'value_z_to_a',
      heatmapMode: (props.pivotModel.heatmapMode || base.heatmapMode) as 'full' | 'col' | 'row' | ''
    }
  }
  return base
})

const {
  state,
  localeStrings,
  updateMultiple,
  onUpdateValueFilter,
  onUpdateRendererName,
  onUpdateAggregatorName,
  onDraggedAttribute,
  onUpdateRowOrder,
  onUpdateColOrder,
  onUpdateVals
} = usePropsState(propsWithModel.value, emit)

const {
  state: pivotUiState,
  onMoveFilterBoxToTop,
  onUpdateOpenStatus,
  onUpdateUnusedOrder
} = usePivotUiState()

const { allFilters, materializedInput } = useMaterializeInput(
  computed(() => props.data),
  {
    derivedAttributes: computed(() => props.derivedAttributes)
  }
)

const rendererItems = computed(() =>
  state.renderers && Object.keys(state.renderers).length ? state.renderers : {}
)
const aggregatorItems = computed(() => state.aggregators)

const rowAttrs = computed(() => {
  return state.rows.filter(
    (e) =>
      !state.hiddenAttributes.includes(e) &&
      !state.hiddenFromDragDrop.includes(e)
  )
})
const colAttrs = computed(() => {
  return state.cols.filter(
    (e) =>
      !state.hiddenAttributes.includes(e) &&
      !state.hiddenFromDragDrop.includes(e)
  )
})
const attributeNames = computed(() => {
  return Object.keys(allFilters.value).filter(
    (e) =>
      !state.hiddenAttributes.includes(e) &&
      !state.hiddenFromAggregators.includes(e)
  )
})
const unusedAttrs = computed(() => {
  return attributeNames.value
    .filter(
      (e) =>
        !state.rows.includes(e) &&
        !state.cols.includes(e) &&
        !state.hiddenAttributes.includes(e) &&
        !state.hiddenFromDragDrop.includes(e)
    )
    .sort(sortAs(pivotUiState.unusedOrder))
})

const pivotData = computed(() => new PivotData({
  ...state,
  data: toRaw(state.data),
  aggregators: toRaw(state.aggregators)
}))
const pivotProps = computed(() => ({
  data: state.data,
  aggregators: state.aggregators,
  aggregatorName: state.aggregatorName,
  heatmapMode: state.heatmapMode,
  tableOptions: state.tableOptions,
  renderers: rendererItems.value,
  rendererName: state.rendererName,
  locale: state.locale || 'en',
  languagePack: state.languagePack || locales,
  showRowTotal: state.showRowTotal,
  showColTotal: state.showColTotal,
  cols: state.cols,
  rows: state.rows,
  vals: state.vals,
  attributes: state.attributes,
  valueFilter: state.valueFilter,
  sorters: state.sorters,
  derivedAttributes: state.derivedAttributes,
  rowOrder: state.rowOrder,
  colOrder: state.colOrder,
  tableMaxWidth: state.tableMaxWidth,
  localeStrings: localeStrings.value,
  menuLimit: props.menuLimit,
  aggregatorMap: props.aggregatorMap
}))

onUpdateUnusedOrder(unusedAttrs.value)

provideFilterBox(pivotProps.value)

// Remove deep watch to prevent memory leak
// Deep watch creates thousands of property watchers in Vue 3
watch(
  () => props.pivotModel,
  (newModel) => {
    if (newModel && Object.keys(newModel).length > 0) {
      updateMultiple({
        rows: newModel.rows || [],
        cols: newModel.cols || [],
        vals: newModel.vals || [],
        aggregatorName: newModel.aggregatorName || 'Count',
        rendererName: newModel.rendererName || 'Table',
        valueFilter: newModel.valueFilter || {},
        rowOrder: newModel.rowOrder || 'key_a_to_z',
        colOrder: newModel.colOrder || 'key_a_to_z',
        heatmapMode: newModel.heatmapMode || ''
      } as Partial<typeof state>)
    }
  },
  { immediate: true }
)

watch(
  materializedInput,
  () => {
    // Only update data when materializedInput changes
    updateMultiple({
      data: materializedInput.value
    })
  },
  {
    immediate: true
  }
)

// Watch for external prop changes (vals, rows, cols, aggregatorName, rendererName)
// This is needed when parent component updates these props directly
watch(
  () => props.vals,
  (newVals) => {
    if (newVals && JSON.stringify(newVals) !== JSON.stringify(state.vals)) {
      updateMultiple({ vals: newVals })
    }
  }
)

watch(
  () => props.rows,
  (newRows) => {
    if (newRows && JSON.stringify(newRows) !== JSON.stringify(state.rows)) {
      updateMultiple({ rows: newRows })
    }
  }
)

watch(
  () => props.cols,
  (newCols) => {
    if (newCols && JSON.stringify(newCols) !== JSON.stringify(state.cols)) {
      updateMultiple({ cols: newCols })
    }
  }
)

watch(
  () => props.aggregatorName,
  (newAggregatorName) => {
    if (newAggregatorName && newAggregatorName !== state.aggregatorName) {
      updateMultiple({ aggregatorName: newAggregatorName })
    }
  }
)

watch(
  () => props.rendererName,
  (newRendererName) => {
    if (newRendererName && newRendererName !== state.rendererName) {
      updateMultiple({ rendererName: newRendererName })
    }
  }
)
</script>
