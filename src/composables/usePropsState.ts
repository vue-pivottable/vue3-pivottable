import { DefaultPropsType, PivotModelInterface, PivotInputData, RendererDefinition, TableOptions, SortersConfig, DerivedAttributesConfig, AttributeFilter } from '@/types'
import { computed, reactive, ComputedRef, UnwrapRef, onUnmounted } from 'vue'
import { debounce } from '@/utils/performance'
import { pivotModelsEqual, clonePivotModel } from '@/utils/pivotModel'
import { locales, LocaleStrings, DataRecord } from '@/helper'
export type UsePropsStateProps = Pick<DefaultPropsType,
  'aggregators' | 'languagePack' | 'locale' | 'valueFilter' | 'rendererName' | 'heatmapMode' | 'aggregatorName' | 'rowOrder' | 'colOrder' | 'vals' | 'rows' | 'cols'> & {
  data?: PivotInputData
  renderers?: Record<string, RendererDefinition>
  hiddenAttributes?: string[]
  hiddenFromAggregators?: string[]
  hiddenFromDragDrop?: string[]
  restrictedFromDragDrop?: string[]
  hideFilterBoxOfUnusedAttributes?: boolean
  tableOptions?: TableOptions
  showRowTotal?: boolean
  showColTotal?: boolean
  attributes?: string[]
  sorters?: SortersConfig
  derivedAttributes?: DerivedAttributesConfig
  tableMaxWidth?: number
  allFilters?: Record<string, Record<string, number>>
  materializedInput?: DataRecord[]
}

export interface UsePropsStateReturn<T extends UsePropsStateProps> {
  state: UnwrapRef<T>
  localeStrings: ComputedRef<Record<string, string> | LocaleStrings>
  updateState: (key: keyof T, value: T[keyof T]) => void
  updateMultiple: (updates: Partial<T> & { allFilters?: Record<string, Record<string, number>>, materializedInput?: DataRecord[] }) => void
  onUpdateValueFilter: (payload: { key: string; value: AttributeFilter }) => void
  onUpdateRendererName: (rendererName: string) => void
  onUpdateAggregatorName: (aggregatorName: string) => void
  onUpdateRowOrder: (rowOrder: string) => void
  onUpdateColOrder: (colOrder: string) => void
  onUpdateVals: (vals: string[]) => void
  onDraggedAttribute: (payload: { key: keyof T; value: T[keyof T] }) => void
  cleanup?: () => void
}

export function usePropsState<T extends UsePropsStateProps> (
  initialProps: T,
  emit?: (event: string, payload: PivotModelInterface) => void
): UsePropsStateReturn<T> {
  const state = reactive({
    ...initialProps,
    data: initialProps.data || [],
    renderers: initialProps.renderers || {},
    hiddenAttributes: initialProps.hiddenAttributes || [],
    hiddenFromAggregators: initialProps.hiddenFromAggregators || [],
    hiddenFromDragDrop: initialProps.hiddenFromDragDrop || [],
    restrictedFromDragDrop: initialProps.restrictedFromDragDrop || [],
    hideFilterBoxOfUnusedAttributes: initialProps.hideFilterBoxOfUnusedAttributes || false,
    tableOptions: initialProps.tableOptions || {},
    showRowTotal: initialProps.showRowTotal ?? true,
    showColTotal: initialProps.showColTotal ?? true,
    attributes: initialProps.attributes || [],
    sorters: initialProps.sorters || {},
    derivedAttributes: initialProps.derivedAttributes || {},
    tableMaxWidth: initialProps.tableMaxWidth || 0
  }) as UnwrapRef<T>
  
  let previousModel: PivotModelInterface | null = null

  const localeStrings = computed(
    () => initialProps?.languagePack?.[initialProps?.locale || 'en'].localeStrings ?? locales.en.localeStrings
  )
  
  const buildPivotModel = (): PivotModelInterface => {
    return {
      rows: state.rows || [],
      cols: state.cols || [],
      vals: state.vals || [],
      aggregatorName: state.aggregatorName || 'Count',
      rendererName: state.rendererName || 'Table',
      valueFilter: state.valueFilter || {},
      rowOrder: state.rowOrder || 'key_a_to_z',
      colOrder: state.colOrder || 'key_a_to_z',
      heatmapMode: state.heatmapMode || '',
      timestamp: Date.now(),
      version: '1.0'
    }
  }
  
  const emitPivotModel = () => {
    if (!emit) return
    
    const currentModel = buildPivotModel()
    
    if (previousModel && pivotModelsEqual(previousModel, currentModel)) {
      return
    }
    
    previousModel = clonePivotModel(currentModel)
    emit('update:pivotModel', currentModel)
    emit('change', currentModel)
  }
  
  const emitPivotModelDebounced = debounce(emitPivotModel, 100)

  const updateState = (key: keyof T, value: T[keyof T]) => {
    if (key in state) {
      (state as Record<string, unknown>)[key as string] = value
    }
    emitPivotModelDebounced()
  }

  const updateMultiple = (updates: Partial<T> & { allFilters?: Record<string, Record<string, number>>, materializedInput?: DataRecord[], data?: PivotInputData }) => {
    Object.entries(updates).forEach(([key, value]) => {
      if (key in state || key === 'allFilters' || key === 'materializedInput' || key === 'data') {
        (state as Record<string, unknown>)[key] = value
      }
    })
    if (updates.rows || updates.cols || updates.vals || updates.aggregatorName ||
        updates.rendererName || updates.valueFilter || updates.rowOrder ||
        updates.colOrder || updates.heatmapMode) {
      emitPivotModel()
    }
  }

  const onUpdateValueFilter = ({ key, value }: { key: string; value: AttributeFilter }) => {
    updateMultiple({
      valueFilter: {
        ...(state.valueFilter || {}),
        [key]: value
      }
    } as Partial<T>)
  }

  const onUpdateRendererName = (rendererName: string) => {
    const updates: Partial<T> = {
      rendererName
    } as Partial<T>
    
    if (rendererName === 'Table Heatmap') {
      (updates as Record<string, unknown>).heatmapMode = 'full'
    } else if (rendererName === 'Table Row Heatmap') {
      (updates as Record<string, unknown>).heatmapMode = 'row'
    } else if (rendererName === 'Table Col Heatmap') {
      (updates as Record<string, unknown>).heatmapMode = 'col'
    } else {
      (updates as Record<string, unknown>).heatmapMode = ''
    }

    updateMultiple(updates)
  }

  const onUpdateAggregatorName = (aggregatorName: string) => {
    updateState('aggregatorName' as keyof T, aggregatorName as T[keyof T])
  }
  const onUpdateRowOrder = (rowOrder: string) => {
    updateState('rowOrder' as keyof T, rowOrder as T[keyof T])
  }
  const onUpdateColOrder = (colOrder: string) => {
    updateState('colOrder' as keyof T, colOrder as T[keyof T])
  }
  const onUpdateVals = (vals: string[]) => {
    updateState('vals' as keyof T, vals as T[keyof T])
  }
  const onDraggedAttribute = ({ key, value }: { key: keyof T; value: T[keyof T] }) => {
    updateState(key, value)
  }

  const cleanup = () => {
    emitPivotModelDebounced.cancel()
    previousModel = null
  }
  
  onUnmounted(() => {
    cleanup()
  })
  
  return {
    state,
    localeStrings,
    updateState,
    updateMultiple,
    onUpdateValueFilter,
    onUpdateRendererName,
    onUpdateAggregatorName,
    onUpdateRowOrder,
    onUpdateColOrder,
    onUpdateVals,
    onDraggedAttribute,
    cleanup
  }
} 