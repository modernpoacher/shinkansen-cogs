export interface ErrorDefinitionType {
  type: string
  params: Record<string, unknown>
  uri: string
}

export interface OptionType {
  text: string
  value?: string
  label?: string
  disabled?: boolean
}

export interface OptionGroupType {
  label: string
  disabled?: boolean
  options: readonly OptionType[]
}

export type OptionsType = ReadonlyArray<OptionType | OptionGroupType>

export interface Props {
  name?: string
  id?: string
  title?: string
  description?: string
  textContent?: string
  value?: string | number | readonly string[] | null
  defaultValue?: string | number | readonly string[] | null
  checked?: boolean
  defaultChecked?: boolean
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  tabIndex?: number
  accessKey?: string
  placeholder?: string
  multiple?: boolean
  errorMessage?: ErrorDefinitionType | null
  options?: OptionsType
  isValueCog?: boolean
  isCheckCog?: boolean
  isInputCog?: boolean
}

export interface TextView {
  hasText: boolean
  text: string
}

export type StaticView = Record<string, never>

export interface TitleView {
  hasTitle: boolean
  className: string
  id: string
  text: string
  required: boolean
  disabled: boolean
  readOnly: boolean
}

export interface DescriptionView {
  hasDescription: boolean
  className: string
  text: string
}

export interface ErrorMessageView {
  hasErrorMessage: boolean
  className: string
  text: string
}

export interface OptionView {
  isOption: boolean
  isGroup: boolean
  hasValue: boolean
  value: string
  hasLabel: boolean
  label: string
  text: string
  disabled: boolean
  selected: boolean
  options?: OptionView[]
}

export interface FieldView {
  className: string
  hasName: boolean
  name: string
  hasId: boolean
  id: string
  hasValue: boolean
  value: string
  hasType: boolean
  type: string | undefined
  hasTabIndex: boolean
  tabIndex: string
  hasAccessKey: boolean
  accessKey: string
  hasPlaceholder: boolean
  placeholder: string
  required: boolean
  disabled: boolean
  readOnly: boolean
  checked: boolean
  multiple?: boolean
  options?: OptionView[]
  isValueCog: boolean
  isCheckCog: boolean
  isInputCog: boolean
}

export interface CogView {
  className: string
  field: FieldView
  title: TitleView | false
  description: DescriptionView | false
  errorMessage: ErrorMessageView | false
}

export type PreparedView = CogView | FieldView | TitleView | DescriptionView | ErrorMessageView | TextView | StaticView

export type CogType = 'checkbox' | 'email' | 'number' | 'password' | 'radio' | 'select' | 'text' | 'textarea'

export type ComponentType = 'description' | 'error-message' | 'field' | 'title'

export type ViewTemplateName = |
  `shinkansen-cogs/cogs/${CogType}` |
  `shinkansen-cogs/cogs/${CogType}/${ComponentType}` |
  `shinkansen-cogs/components/${ComponentType}` |
  'shinkansen-cogs/components/common/text-content' |
  'shinkansen-cogs/components/common/required' |
  'shinkansen-cogs/components/common/disabled' |
  'shinkansen-cogs/components/common/readonly'

export interface PrepareView {
  (name: `shinkansen-cogs/cogs/${CogType}`, props?: Props): CogView
  (name: `shinkansen-cogs/cogs/${CogType}/field` | 'shinkansen-cogs/components/field', props?: Props): FieldView
  (name: `shinkansen-cogs/cogs/${CogType}/title` | 'shinkansen-cogs/components/title', props?: Props): TitleView
  (name: `shinkansen-cogs/cogs/${CogType}/description` | 'shinkansen-cogs/components/description', props?: Props): DescriptionView
  (name: `shinkansen-cogs/cogs/${CogType}/error-message` | 'shinkansen-cogs/components/error-message', props?: Props): ErrorMessageView
  (name: 'shinkansen-cogs/components/common/text-content', props?: Props): TextView
  (name: 'shinkansen-cogs/components/common/required' | 'shinkansen-cogs/components/common/disabled' | 'shinkansen-cogs/components/common/readonly', props?: Props): StaticView
  (name: string, props?: Props): PreparedView
}

export type TemplateName = ViewTemplateName |
  'shinkansen-cogs/components/attributes' |
  'shinkansen-cogs/components/option' |
  'shinkansen-cogs/components/optgroup' |
  'shinkansen-cogs/components/options'

export declare const TEMPLATE_NAMES: readonly TemplateName[]

export declare function getTemplateSource (
  templateName: string
): string

export declare function getPartials (): Record<string, string>

export declare const prepareView: PrepareView
