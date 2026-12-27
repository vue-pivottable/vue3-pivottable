<template>
  <tr v-if="showColTotal || (colKeys.length === 0 && rowKeys.length === 0 && colAttrs.length === 0 && rowAttrs.length === 0)">
    <th
      class="pvtTotalLabel"
      :colSpan="rowAttrs.length + (colAttrs.length === 0 ? 0 : 1)"
    >
      {{ languagePack?.totals }}
    </th>
    <td
      v-for="(colKey, i) in colKeys"
      :key="`total${i}`"
      class="pvtTotal"
      :style="getColTotalStyle(colKey)"
      @click="
        handleCellClick(getAggregator([], colKey).value(), [], colKey)($event)
      "
    >
      {{ getAggregator([], colKey).format(getAggregator([], colKey).value()) }}
    </td>
    <td
      v-if="showRowTotal || (colKeys.length === 0 && rowKeys.length === 0 && colAttrs.length === 0 && rowAttrs.length === 0)"
      class="pvtGrandTotal"
      @click="handleCellClick(grandTotalValue, [], [])($event)"
    >
      {{ getAggregator([], []).format(grandTotalValue) }}
    </td>
  </tr>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useProvidePivotData } from '@/composables'
import type { DefaultPropsType, PivotValue } from '@/types'

type VPivottableBodyRowsTotalRowProps = Pick<
  DefaultPropsType,
  'showRowTotal' | 'showColTotal' | 'languagePack' | 'tableOptions'
>

const props = defineProps<VPivottableBodyRowsTotalRowProps>()

const {
  getAggregator,
  rowTotalColors,
  colAttrs,
  rowAttrs,
  colKeys,
  rowKeys,
  createCellClickHandler
} = useProvidePivotData()

const handleCellClick = createCellClickHandler(props.tableOptions)

const grandTotalValue = computed(() => {
  return getAggregator([], []).value()
})

const getColTotalStyle = (colKey: PivotValue[]) => {
  const value = getAggregator([], colKey).value()
  return rowTotalColors(value)
}
</script>
