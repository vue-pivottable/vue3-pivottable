<template>
  <tr
    v-for="(rowKey, i) in rowKeys"
    :key="`rowKeyRow${i}`"
  >
    <template
      v-for="(text, j) in rowKey"
      :key="`rowLabel${i}-${j}`"
    >
      <th
        v-if="spanSize(rowKeys, i, j) !== -1"
        class="pvtRowLabel"
        :rowSpan="spanSize(rowKeys, i, j)"
        :colSpan="j === rowAttrs.length - 1 && colAttrs.length !== 0 ? 2 : 1"
      >
        {{ text }}
      </th>
    </template>
    <td
      v-for="(colKey, j) in colKeys"
      :key="`pvtVal${i}-${j}`"
      class="pvVal"
      :style="getValueCellStyle(rowKey, colKey)"
      @click="
        handleCellClick(
          getAggregator(rowKey, colKey).value(),
          rowKey,
          colKey
        )($event)
      "
    >
      {{
        getAggregator(rowKey, colKey).format(
          getAggregator(rowKey, colKey).value()
        )
      }}
    </td>
    <!-- cols=[] 일 때 행 집계 값 표시 -->
    <td
      v-if="colKeys.length === 0"
      class="pvVal"
      @click="
        handleCellClick(getAggregator(rowKey, []).value(), rowKey, [])($event)
      "
    >
      {{ getAggregator(rowKey, []).format(getAggregator(rowKey, []).value()) }}
    </td>
    <td
      v-if="showRowTotal && colKeys.length > 0"
      class="pvtTotal"
      :style="getRowTotalStyle(rowKey)"
      @click="
        handleCellClick(getAggregator(rowKey, []).value(), rowKey, [])($event)
      "
    >
      {{ getAggregator(rowKey, []).format(getAggregator(rowKey, []).value()) }}
    </td>
  </tr>
</template>

<script setup lang="ts">
import { useProvidePivotData } from '@/composables'
import type { DefaultPropsType, PivotValue } from '@/types'

type VPivottableBodyRowsProps = Pick<
  DefaultPropsType,
  'showRowTotal' | 'tableOptions'
> & {
  rowKeys: PivotValue[][]
  colKeys: PivotValue[][]
}

const props = defineProps<VPivottableBodyRowsProps>()
const {
  spanSize,
  valueCellColors,
  colTotalColors,
  rowAttrs,
  colAttrs,
  getAggregator,
  createCellClickHandler
} = useProvidePivotData()

const handleCellClick = createCellClickHandler(props.tableOptions)

const getValueCellStyle = (rowKey: PivotValue[], colKey: PivotValue[]) => {
  const value = getAggregator(rowKey, colKey).value()
  return valueCellColors(rowKey, colKey, value)
}

const getRowTotalStyle = (rowKey: PivotValue[]) => {
  const value = getAggregator(rowKey, []).value()
  return colTotalColors(value)
}
</script>
