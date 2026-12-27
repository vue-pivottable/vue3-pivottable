import type { VNode } from 'vue'

// ==================== Primitive Value Types ====================

/**
 * A single value in a pivot data record.
 * Covers string and numeric attribute values.
 */
export type PivotValue = string | number

/**
 * A single data record (row) in the pivot dataset.
 * Keys are attribute names, values are the attribute values.
 */
export type PivotRecord = Record<string, PivotValue>

/**
 * The data prop type for pivot components.
 * Supports three input formats:
 * - Array of records (objects)
 * - Array of arrays (first row is headers)
 * - A function that calls a callback for each record
 */
export type PivotInputData =
  | PivotRecord[]
  | PivotValue[][]
  | ((callback: (record: PivotRecord) => void) => void)

// ==================== Sort Types ====================

/** Comparator function for sorting attribute values. */
export type SorterFunction = (a: PivotValue, b: PivotValue) => number

/**
 * Sorters configuration.
 * Either a map of attribute name to sort function,
 * or a factory function that returns a sort function for a given attribute.
 */
export type SortersConfig =
  | Record<string, SorterFunction>
  | ((attr: string) => SorterFunction)

// ==================== Filter Types ====================

/**
 * A filter for a single attribute's values.
 * Keys are attribute value strings (or '*' for select-all),
 * values are booleans indicating whether the value is excluded (true = excluded).
 */
export type AttributeFilter = Record<string, boolean>

/**
 * Filter configuration for all attributes.
 * Keys are attribute names, values are per-attribute filter maps.
 */
export type ValueFilterConfig = Record<string, AttributeFilter>

// ==================== Derived Attributes ====================

/**
 * A function that computes a derived attribute value from a record.
 */
export type DerivedAttributeFunction = (record: PivotRecord) => PivotValue

/**
 * Map of derived attribute names to their computation functions.
 */
export type DerivedAttributesConfig = Record<string, DerivedAttributeFunction>

// ==================== Aggregator Types ====================

/**
 * An aggregator instance that accumulates values and produces a result.
 */
export interface AggregatorInstance {
  push: (record: PivotRecord) => void
  value: () => number | null
  format: (value: number | null) => string
  numInputs?: number
}

/**
 * Context object passed to aggregator functions, providing access to pivot data.
 */
export interface AggregatorContext {
  getAggregator: (rowKey: PivotValue[], colKey: PivotValue[]) => AggregatorInstance
}

/**
 * A function that creates an aggregator instance for a specific cell.
 * Called with the pivot data context, row key, and column key.
 */
export type AggregatorFunction = (
  data?: AggregatorContext,
  rowKey?: PivotValue[],
  colKey?: PivotValue[]
) => AggregatorInstance

/**
 * A template (factory) that creates an aggregator function.
 * The template is called with the value attribute names (vals) to produce the function.
 */
export type AggregatorTemplate = (...vals: string[]) => AggregatorFunction

// ==================== Color Scale Types ====================

/** CSS style object for cell coloring (e.g., `{ backgroundColor: 'rgb(...)' }`) */
export type ColorScaleStyle = Record<string, string>

/** A function that maps a numeric value to a CSS style object for heatmap coloring. */
export type ColorScaleFunction = (value: number) => ColorScaleStyle

/**
 * A generator that takes an array of numeric values (the range)
 * and returns a color scale function for mapping individual values to colors.
 */
export type ColorScaleGenerator = (values: number[]) => ColorScaleFunction

// ==================== Table Options ====================

/**
 * Options for table renderer behavior.
 * `clickCallback` is invoked when a data cell is clicked.
 */
export interface TableOptions {
  clickCallback?: (
    event: MouseEvent,
    value: number | null,
    filters: Record<string, PivotValue>,
    pivotData: unknown
  ) => void
  [key: string]: unknown
}

// ==================== Locale Types ====================

/** Locale string translations for pivot UI elements. */
export interface LocaleStrings {
  renderError: string
  computeError: string
  uiRenderError: string
  selectAll: string
  selectNone: string
  tooMany: string
  filterResults: string
  totals: string
  vs: string
  by: string
  cancel: string
  only: string
  apply?: string
}

/** Locale definition including aggregator translations and UI strings. */
export interface Locale {
  aggregators?: Record<string, AggregatorTemplate>
  frAggregators?: Record<string, AggregatorTemplate>
  localeStrings: LocaleStrings
}

// ==================== Renderer Types ====================

/**
 * @deprecated Use `() => object` instead if needed.
 */
export type RecordFunctionType = () => object

/**
 * A renderer definition for a pivot table visualization.
 * Each renderer provides a Vue setup function that returns a render function.
 */
export interface RendererDefinition {
  name: string
  props?: Record<string, unknown>
  setup: (props: RendererProps) => () => VNode
}

// ==================== Sort Order ====================

/** Available sort orders for rows and columns. */
export type SortOrder = 'key_a_to_z' | 'value_a_to_z' | 'value_z_to_a'

// ==================== Main Props & Model ====================

/**
 * Default props for pivot table components.
 * This is the primary configuration interface for VuePivottable and VuePivottableUi.
 */
export interface DefaultPropsType {
  /** Input data in one of the supported formats */
  data: PivotInputData
  /** Map of aggregator name to aggregator template */
  aggregators?: Record<string, AggregatorTemplate>
  /** Currently selected aggregator name */
  aggregatorName?: string
  /** Heatmap coloring mode */
  heatmapMode?: 'full' | 'col' | 'row' | ''
  /** Generator function for heatmap color scales */
  tableColorScaleGenerator?: ColorScaleGenerator
  /** Additional table renderer options (e.g., click callbacks) */
  tableOptions?: TableOptions
  /** Map of renderer name to renderer definition */
  renderers?: Record<string, RendererDefinition>
  /** Currently selected renderer name */
  rendererName?: string
  /** Current locale identifier */
  locale?: string
  /** Map of locale identifier to locale definition */
  languagePack?: Record<string, Locale>
  /** Whether to show row totals */
  showRowTotal?: boolean
  /** Whether to show column totals */
  showColTotal?: boolean
  /** Attribute names assigned to columns */
  cols?: string[]
  /** Attribute names assigned to rows */
  rows?: string[]
  /** Attribute names used as values for aggregation */
  vals?: string[]
  /** Available attribute names */
  attributes?: string[]
  /** Per-attribute value filters */
  valueFilter?: ValueFilterConfig
  /** Sort configuration for attribute values */
  sorters?: SortersConfig
  /** Derived attribute definitions */
  derivedAttributes?: DerivedAttributesConfig
  /** Sort order for rows */
  rowOrder?: SortOrder
  /** Sort order for columns */
  colOrder?: SortOrder
  /** Maximum table width in pixels */
  tableMaxWidth?: number
  /** Map of aggregator display names (for i18n) */
  aggregatorMap?: Record<string, string>
}

/** Props passed to renderer setup functions. Extends DefaultPropsType with additional unknown fields. */
export type RendererProps = DefaultPropsType & Record<string, unknown>

/**
 * Serializable pivot model state.
 * Represents the user's current pivot configuration (without data).
 */
export interface PivotModelInterface {
  rows: string[]
  cols: string[]
  vals: string[]
  aggregatorName: string
  rendererName: string
  heatmapMode?: 'full' | 'col' | 'row' | ''
  valueFilter: ValueFilterConfig
  rowOrder: SortOrder
  colOrder: SortOrder
  timestamp?: number
  version?: string
}

/**
 * Event emitted when the pivot model changes.
 */
export type PivotModelChangeEvent = {
  type: 'field-move' | 'aggregator-change' | 'renderer-change' | 'filter-change' | 'sort-change'
  field?: string
  from?: string
  to?: string
  oldValue?: PivotValue | SortOrder | string
  newValue?: PivotValue | SortOrder | string
  timestamp: number
}
