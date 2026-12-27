import { computed, ComputedRef, inject, provide, InjectionKey } from 'vue'
import { getSort, Locale, LocaleStrings, SortFunction } from '@/helper'
import { DefaultPropsType } from '@/types'

type SortersParam = Record<string, SortFunction> | ((attr: string) => SortFunction) | null

type ProvideFilterBoxProps = Pick<DefaultPropsType, 'sorters'> & {
  menuLimit: number
  languagePack: Record<string, Locale>
  locale: string
}

interface FilterBoxContext {
  localeStrings: ComputedRef<LocaleStrings>
  sorter: (x: string) => SortFunction
  menuLimit: ComputedRef<number>
}

const filterBoxKey = Symbol('filterBox') as InjectionKey<FilterBoxContext>

export function provideFilterBox(props: ProvideFilterBoxProps) {
  const localeStrings = computed(
    () => props.languagePack[props.locale].localeStrings
  )
  const sorters = computed<SortersParam>(() => (props.sorters as SortersParam) ?? null)
  const sorter = (x: string) => getSort(sorters.value, x)
  const menuLimit = computed(() => props.menuLimit)
  provide(filterBoxKey, {
    localeStrings,
    sorter,
    menuLimit
  })
}

export function useProvideFilterBox() {
  return inject(filterBoxKey)
}
