import { Ref, ref, watch, shallowRef, ShallowRef, onUnmounted } from 'vue'
import { PivotData, DataRecord, RecordValue } from '@/helper'
import type { PivotInputData } from '@/types'

export interface UseMaterializeInputOptions {
  derivedAttributes: Ref<Record<string, (record: DataRecord) => RecordValue>>
}

export interface UseMaterializeInputReturn {
  rawData: Ref<PivotInputData | null>
  allFilters: ShallowRef<Record<string, Record<string, number>>>
  materializedInput: ShallowRef<DataRecord[]>
  processData: (data: PivotInputData) => { AllFilters: Record<string, Record<string, number>>; materializedInput: DataRecord[] } | void
}

export function useMaterializeInput (
  dataSource: Ref<PivotInputData>,
  options: UseMaterializeInputOptions
): UseMaterializeInputReturn {
  const rawData = ref<PivotInputData | null>(null)
  // Use shallowRef to prevent deep reactivity on large objects
  const allFilters = shallowRef<Record<string, Record<string, number>>>({})
  const materializedInput = shallowRef<DataRecord[]>([])

  function processData (data: PivotInputData) {
    if (!data || rawData.value === data) return

    rawData.value = data
    const newAllFilters: Record<string, Record<string, number>> = {}
    const newMaterializedInput: DataRecord[] = []

    let recordsProcessed = 0

    PivotData.forEachRecord(
      data,
      options.derivedAttributes.value,
      function (record: DataRecord) {
        newMaterializedInput.push(record)

        for (const attr of Object.keys(record)) {
          if (!(attr in newAllFilters)) {
            newAllFilters[attr] = {}
            if (recordsProcessed > 0) {
              newAllFilters[attr].null = recordsProcessed
            }
          }
        }

        for (const attr in newAllFilters) {
          const value = attr in record ? record[attr] : 'null'
          if (!(value in newAllFilters[attr])) {
            newAllFilters[attr][value] = 0
          }
          newAllFilters[attr][value]++
        }

        recordsProcessed++
      }
    )

    allFilters.value = newAllFilters
    materializedInput.value = newMaterializedInput

    return {
      AllFilters: newAllFilters,
      materializedInput: newMaterializedInput
    }
  }

  watch(() => dataSource.value, processData, { immediate: true })

  watch(
    () => options.derivedAttributes.value,
    () => {
      processData(dataSource.value)
    }
  )

  onUnmounted(() => {
    allFilters.value = {}
    materializedInput.value = []
    rawData.value = null
  })

  return {
    rawData,
    allFilters,
    materializedInput,
    processData
  }
} 