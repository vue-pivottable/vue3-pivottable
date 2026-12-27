<template>
  <tbody>
    <VPivottableBodyRows
      v-if="rowKeys.length > 0"
      :row-keys="rowKeys"
      :col-keys="colKeys"
      :show-row-total="showRowTotal"
      :table-options="tableOptions"
    />
    <!-- rows=[] && colKeys > 0: 열 집계 값을 단일 행으로 표시 -->
    <tr v-else-if="colKeys.length > 0">
      <th
        v-if="colAttrs.length > 0"
        class="pvtTotalLabel"
      >
        {{ showColTotal ? languagePack?.totals : null }}
      </th>
      <td
        v-for="(colKey, j) in colKeys"
        :key="`pvtValNoRow${j}`"
        class="pvVal"
        @click="
          handleCellClick(
            getAggregator([], colKey).value(),
            [],
            colKey
          )($event)
        "
      >
        {{
          getAggregator([], colKey).format(
            getAggregator([], colKey).value()
          )
        }}
      </td>
      <td
        v-if="showRowTotal"
        class="pvtTotal"
      >
        {{ getAggregator([], []).format(getAggregator([], []).value()) }}
      </td>
    </tr>
    <VPivottableBodyRowsTotalRow
      :show-col-total="showColTotal"
      :show-row-total="showRowTotal"
      :row-attrs="rowAttrs"
      :col-attrs="colAttrs"
      :col-keys="colKeys"
      :language-pack="languagePack"
      :table-options="tableOptions"
    />
  </tbody>
</template>

<script setup lang="ts">
import { useProvidePivotData } from '@/composables'
import VPivottableBodyRows from './VPivottableBodyRows.vue'
import VPivottableBodyRowsTotalRow from './VPivottableBodyRowsTotalRow.vue'
import type { DefaultPropsType } from '@/types'

type Props = Pick<
  DefaultPropsType,
  'showRowTotal' | 'showColTotal' | 'languagePack' | 'tableOptions'
>

const props = defineProps<Props>()

const { rowKeys, colKeys, rowAttrs, colAttrs, getAggregator, createCellClickHandler } = useProvidePivotData()
const handleCellClick = createCellClickHandler(props.tableOptions)
</script>
