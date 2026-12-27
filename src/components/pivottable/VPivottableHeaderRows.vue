<template>
  <tr>
    <th
      v-for="(r, i) in rowAttrs"
      :key="`rowAttr${i}`"
      class="pvtAxisLabel"
    >
      {{ r }}
    </th>
    <th
      class="pvtTotalLabel"
      v-if="showRowTotal || colAttrsLength !== 0 || (colAttrsLength === 0 && hasData)"
    >
      {{ colAttrsLength === 0 && showRowTotal ? languagePack?.totals : null }}
    </th>
  </tr>
</template>

<script setup lang="ts">
import type { DefaultPropsType } from '@/types'

type VPivottableHeaderRowsProps = Pick<
  DefaultPropsType,
  'showRowTotal' | 'languagePack'
> & {
  rowAttrs: string[]
  colAttrsLength: number
  hasData: boolean
}

defineProps<VPivottableHeaderRowsProps>()
</script>
