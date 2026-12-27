import { Ref, provide, inject, computed, ComputedRef, InjectionKey, ShallowRef } from 'vue'
import { PivotData, RecordValue, AggregatorInstance } from '@/helper'
import { usePivotData } from './'
import type { ProvidePivotDataProps } from './usePivotData'
import type { ColorScaleStyle, ColorScaleFunction, ColorScaleGenerator, PivotValue, TableOptions } from '@/types'

export type CellClickHandler = (value: number | null, rowValues: PivotValue[], colValues: PivotValue[]) => (event: MouseEvent) => void

export interface PivotDataContext {
  pivotData: ShallowRef<PivotData | null>
  rowKeys: ComputedRef<RecordValue[][]>
  colKeys: ComputedRef<RecordValue[][]>
  colAttrs: ComputedRef<string[]>
  rowAttrs: ComputedRef<string[]>
  getAggregator: (rowKey: RecordValue[], colKey: RecordValue[]) => AggregatorInstance
  grandTotalAggregator: ComputedRef<AggregatorInstance>
  spanSize: (arr: RecordValue[][], i: number, j: number) => number
  valueCellColors: (rowKey: RecordValue[], colKey: RecordValue[], value: number) => ColorScaleStyle
  rowTotalColors: (value: number) => ColorScaleStyle
  colTotalColors: (value: number) => ColorScaleStyle
  createCellClickHandler: (tableOptions: TableOptions | undefined) => CellClickHandler
  error: Ref<string | null>
}

const PIVOT_DATA_KEY = Symbol('pivotData') as InjectionKey<PivotDataContext>


export function providePivotData (props: ProvidePivotDataProps): PivotDataContext {
  const { pivotData, error } = usePivotData(props)
  const rowKeys = computed<RecordValue[][]>(() => pivotData.value?.getRowKeys() || [])
  const colKeys = computed<RecordValue[][]>(() => pivotData.value?.getColKeys() || [])
  const colAttrs = computed<string[]>(() => pivotData.value?.props.cols || [])
  const rowAttrs = computed<string[]>(() => pivotData.value?.props.rows || [])
  const defaultColorScale: ColorScaleGenerator = () => () => ({})
  const colorScaleGenerator: ColorScaleGenerator = props.tableColorScaleGenerator ?? defaultColorScale
  const getAggregator = (rowKey: RecordValue[], colKey: RecordValue[]): AggregatorInstance =>
    pivotData.value?.getAggregator(rowKey, colKey) || {
      push: () => {},
      value: () => null,
      format: () => ''
    }

  const grandTotalAggregator = computed<AggregatorInstance>(() => {
    return getAggregator([], [])
  })

  const allColorScales = computed<ColorScaleFunction>(() => {
    const values = rowKeys.value.reduce((acc: (number | null)[], r: RecordValue[]) => acc.concat(colKeys.value.map((c: RecordValue[]) => getAggregator(r, c).value())), [] as (number | null)[])
    return colorScaleGenerator(values as number[])
  })
  const rowColorScales = computed<Record<string, ColorScaleFunction>>(() =>
    rowKeys.value.reduce((scales: Record<string, ColorScaleFunction>, r: RecordValue[]) => {
      const key = JSON.stringify(r)
      scales[key] = colorScaleGenerator(
        colKeys.value.map((x: RecordValue[]) => getAggregator(r, x).value()) as number[]
      )
      return scales
    }, {} as Record<string, ColorScaleFunction>)
  )
  const colColorScales = computed<Record<string, ColorScaleFunction>>(() =>
    colKeys.value.reduce((scales: Record<string, ColorScaleFunction>, c: RecordValue[]) => {
      const key = JSON.stringify(c)
      scales[key] = colorScaleGenerator(
        rowKeys.value.map((x: RecordValue[]) => getAggregator(x, c).value()) as number[]
      )
      return scales
    }, {} as Record<string, ColorScaleFunction>)
  )

  const valueCellColors = (rowKey: RecordValue[], colKey: RecordValue[], value: number): ColorScaleStyle => {
    if (props.heatmapMode === 'full') {
      return allColorScales.value(value)
    } else if (props.heatmapMode === 'row') {
      return rowColorScales.value[JSON.stringify(rowKey)]?.(value)
    } else if (props.heatmapMode === 'col') {
      return colColorScales.value[JSON.stringify(colKey)]?.(value)
    }
    return {}
  }
  const rowTotalValues = computed(() => colKeys.value.map((x: RecordValue[]) => getAggregator([], x).value()))
  const rowTotalColors = (value: number): ColorScaleStyle => {
    if (!props.heatmapMode) return {}
    return colorScaleGenerator(rowTotalValues.value as number[])(value)
  }
  const colTotalValues = computed(() => rowKeys.value.map((x: RecordValue[]) => getAggregator(x, []).value()))
  const colTotalColors = (value: number): ColorScaleStyle => {
    if (!props.heatmapMode) return {}
    return colorScaleGenerator(colTotalValues.value as number[])(value)
  }

  const spanSize = (arr: RecordValue[][], i: number, j: number): number => {
    let x
    if (i !== 0) {
      let noDraw = true
      for (x = 0; x <= j; x++) {
        if (arr[i - 1][x] !== arr[i][x]) {
          noDraw = false
        }
      }
      if (noDraw) {
        return -1
      }
    }

    let len = 0
    while (i + len < arr.length) {
      let stop = false
      for (x = 0; x <= j; x++) {
        if (arr[i][x] !== arr[i + len][x]) {
          stop = true
        }
      }
      if (stop) {
        break
      }
      len++
    }
    return len
  }

  const createCellClickHandler = (tableOptions: TableOptions | undefined): CellClickHandler => {
    return (value: number | null, rowValues: PivotValue[], colValues: PivotValue[]) => {
      if (tableOptions?.clickCallback) {
        const filters: Record<string, PivotValue> = {}
        colAttrs.value.forEach((attr: string, i: number) => {
          if (colValues[i] !== undefined && colValues[i] !== null) {
            filters[attr] = colValues[i]
          }
        })
        rowAttrs.value.forEach((attr: string, i: number) => {
          if (rowValues[i] !== undefined && rowValues[i] !== null) {
            filters[attr] = rowValues[i]
          }
        })
        return (event: MouseEvent) =>
          tableOptions.clickCallback!(event, value, filters, pivotData.value)
      }
      return () => {}
    }
  }

  const pivotDataContext: PivotDataContext = {
    pivotData,
    rowKeys,
    colKeys,
    colAttrs,
    rowAttrs,
    getAggregator,
    grandTotalAggregator,
    spanSize,
    valueCellColors,
    rowTotalColors,
    colTotalColors,
    createCellClickHandler,
    error
  }

  provide(PIVOT_DATA_KEY, pivotDataContext)
  return pivotDataContext
}

export function useProvidePivotData (): PivotDataContext {
  const context = inject<PivotDataContext>(PIVOT_DATA_KEY)
  if (!context) {
    throw new Error('useProvidePivotData must be used within a provider')
  }
  return context
}