/**
 * @typedef {import('./index.mjs').Props} Props
 * @typedef {import('./index.mjs').FieldView} FieldView
 * @typedef {import('./index.mjs').OptionView} OptionView
 * @typedef {import('./index.mjs').OptionsType} OptionsType
 * @typedef {import('./index.mjs').PreparedView} PreparedView
 */
import debug from 'debug'
import {
  join
} from 'node:path'
import {
  readFileSync
} from 'node:fs'
import classnames from 'classnames'

import transformError from '#cogs/transformers/error-message'

const log = debug('shinkansen-cogs')

log('`shinkansen` is awake')

/**
 * @type {readonly string[]}
 */
export const TEMPLATE_NAMES = Object.freeze(
  [
    'checkbox',
    'email',
    'number',
    'password',
    'radio',
    'select',
    'text',
    'textarea'
  ].flatMap((cog) => [
    `shinkansen-cogs/cogs/${cog}`,
    [
      'description',
      'error-message',
      'field',
      'title'
    ].map((component) => `shinkansen-cogs/cogs/${cog}/${component}`)
  ].flat()).concat([
    // Mustache uses shared partial files in place of inline partials.
    'shinkansen-cogs/components/attributes',
    'shinkansen-cogs/components/option',
    'shinkansen-cogs/components/optgroup',
    'shinkansen-cogs/components/options',
    'shinkansen-cogs/components/description',
    'shinkansen-cogs/components/error-message',
    'shinkansen-cogs/components/field',
    'shinkansen-cogs/components/title',
    'shinkansen-cogs/components/common/disabled',
    'shinkansen-cogs/components/common/readonly',
    'shinkansen-cogs/components/common/required',
    'shinkansen-cogs/components/common/text-content'
  ])
)

/**
 * @type {readonly Map<string, string>}
 */
const TEMPLATES_MAP = new Map(
  TEMPLATE_NAMES.map((templateName) => {
    const fileName = templateName.match(/^(?:shinkansen-cogs\/(.+))/)?.[1]

    try {
      const filePath = fileName + '.mustache'
      const value = readFileSync(new URL(filePath, import.meta.url), 'utf8')

      return [
        templateName,
        value
      ]
    } catch {
      const filePath = join(fileName, 'index.mustache')
      const value = readFileSync(new URL(filePath, import.meta.url), 'utf8')

      return [
        templateName,
        value
      ]
    }
  }))

/**
 * Get a Mustache template source string.
 * @param {string} templateName
 * @returns {string}
 */
export function getTemplateSource (templateName) {
  if (TEMPLATES_MAP.has(templateName)) return TEMPLATES_MAP.get(templateName)
  throw new TypeError(`Unknown template "${templateName}"`)
}

/**
 * Get Mustache partials mapped to their template source strings.
 * @returns {Record<string, string>}
 */
export function getPartials () {
  return Object.fromEntries(TEMPLATES_MAP.entries())
}

/**
 * @param {unknown} value
 */
function hasAttribute (value) {
  return (
    value !== undefined &&
    value !== null &&
    typeof value !== 'boolean' &&
    typeof value !== 'function' &&
    typeof value !== 'symbol'
  )
}

/**
 * @param {unknown} value
 */
function getAttribute (value) {
  return hasAttribute(value) ? String(value) : ''
}

/**
 * @param {unknown} value
 */
function toInputValue (value) {
  return value === undefined ? '' : String(value)
}

/**
 * @param {Props} props
 * @param {string} cogType
 * @param {string | undefined} id
 */
function titleView ({ title, required, disabled, readOnly }, cogType, id) {
  const hasTitle = !!(id && title)

  return {
    hasTitle,
    className: classnames('title', cogType),
    id: getAttribute(id),
    text: title || '',
    required: !!(required),
    disabled: !!(disabled),
    readOnly: !!(readOnly)
  }
}

/**
 * @param {Props} props
 * @param {string} cogType
 */
function descriptionView ({ description }, cogType) {
  const hasDescription = !!description

  return {
    hasDescription,
    className: classnames('description', cogType),
    text: description || ''
  }
}

/**
 * @param {Props} props
 * @param {string} cogType
 */
function errorMessageView ({ errorMessage }, cogType) {
  const hasErrorMessage = !!errorMessage
  let error
  if (hasErrorMessage) {
    error = transformError(errorMessage)
  }

  return {
    hasErrorMessage,
    className: classnames('error-message', cogType),
    text: error?.text ?? ''
  }
}

/**
 * @param {Props} props
 * @returns {string[]}
 */
function selectedValues (props) {
  const value = props.defaultValue === undefined ? props.value : props.defaultValue
  if (props.multiple && Array.isArray(value)) return value.map(String)
  return [props.defaultValue === undefined ? toInputValue(value) : String(value)]
}

/**
 * @param {OptionsType} items
 * @param {string[]} selectedValues
 * @returns {OptionView[]}
 */
function optionViews (items, selectedValues) {
  if (!Array.isArray(items)) throw new TypeError('Mustache select options must be an array')

  return items.map(item => {
    if (!item || typeof item !== 'object') throw new TypeError('Mustache select options must be option or group objects')

    const isGroup = 'options' in item
    if (isGroup && (typeof item.label !== 'string' || !Array.isArray(item.options))) {
      throw new TypeError('Mustache select groups require a label string and an options array')
    }
    if (!isGroup && typeof item.text !== 'string') throw new TypeError('Mustache select options require a text string')

    const option = isGroup ? null : item
    const hasValue = !!(option && hasAttribute(option.value)) // null && hasAttribute(null.value) === null

    return {
      isGroup,
      isOption: !isGroup,
      hasValue,
      value: option ? getAttribute(option.value) : '',
      hasLabel: hasAttribute(item.label),
      label: getAttribute(item.label),
      text: option ? option.text : '',
      disabled: !!item.disabled,
      selected: !!option && selectedValues.includes(String(option.value ?? option.text)),
      ...(isGroup ? { options: optionViews(item.options, selectedValues) } : {})
    }
  })
}

/**
 * @param {Props} props
 * @param {string} cogType
 * @param {string | undefined} id
 * @returns {FieldView}
 */
function fieldView (props, cogType, id) {
  const hasCogType = !!cogType
  const isValueCog = !!props.isValueCog
  const isCheckCog = !!props.isCheckCog
  const isInputCog = !!props.isInputCog
  const isTextareaCog = cogType === 'textarea'
  const isSelectCog = cogType === 'select'
  const hasValue = !!hasCogType || hasAttribute(props.value)
  const value = hasCogType && !isCheckCog && props.defaultValue !== undefined ? String(props.defaultValue) : toInputValue(props.value)
  const required = !!props.required
  const disabled = !!props.disabled
  const readOnly = !!props.readOnly
  const checked = isCheckCog && (typeof props.checked === 'boolean' ? props.checked : !!props.defaultChecked)

  return {
    isCheckCog,
    isValueCog,
    isInputCog,
    className: classnames('input', cogType),
    hasName: hasAttribute(props.name),
    name: getAttribute(props.name),
    hasId: hasAttribute(id),
    id: getAttribute(id),
    hasValue,
    value,
    hasType: !!cogType && !isTextareaCog && !isSelectCog,
    type: cogType,
    hasTabIndex: hasAttribute(props.tabIndex),
    tabIndex: getAttribute(props.tabIndex),
    hasAccessKey: hasAttribute(props.accessKey),
    accessKey: getAttribute(props.accessKey),
    hasPlaceholder: !isCheckCog && !isSelectCog && hasAttribute(props.placeholder),
    placeholder: getAttribute(props.placeholder),
    required,
    disabled,
    readOnly,
    checked,
    ...(isSelectCog
      ? {
          multiple: !!props.multiple,
          options: optionViews(props.options || [], selectedValues(props))
        }
      : {})
  }
}

/**
 * Resolve static component behaviour into unescaped, JSON-serialisable data.
 * No rendering engine, filesystem access, or React is used here.
 * @param {string} templateName
 * @param {Props} [props]
 * @returns {PreparedView}
 */
export function prepareView (templateName, props = {}) {
  const cog = templateName.match(/^(?:shinkansen-cogs\/cogs\/([\w-]+)|shinkansen-cogs\/components\/)/)?.[1] // templateName.match(/(?:\/cogs\/(\w+)|\/components)/)?.[1] // templateName.match(/(?:\/cogs\/(\w+))/)?.[1]
  const component = templateName.match(/.+\/(.+)$/)?.[1]
  const isCog = !!((cog && component) && (cog === component))
  const isComponent = !!(component && (cog !== component))

  if (isCog) {
    const id = props.id || props.name
    const title = titleView(props, cog, id)
    const description = descriptionView(props, cog)
    const errorMessage = errorMessageView(props, cog)
    const className = classnames('cog', {
      required: !!props.required,
      disabled: !!props.disabled,
      readOnly: !!props.readOnly,
      error: !!props.errorMessage
    }, cog)

    const isValueCog = !!(cog !== 'checkbox' && cog !== 'radio')
    const isCheckCog = !!(cog === 'checkbox' || cog === 'radio')
    const isInputCog = !!(cog !== 'select' && cog !== 'textarea')

    return {
      className,
      field: fieldView({ isValueCog, isCheckCog, isInputCog, ...props }, cog, id),
      title: title.hasTitle ? title : false,
      description: description.hasDescription ? description : false,
      errorMessage: errorMessage.hasErrorMessage ? errorMessage : false
    }
  }

  if (isComponent) {
    switch (component) {
      case 'description': return descriptionView(props, cog)
      case 'error-message': return errorMessageView(props, cog)
      case 'field': {
        const isValueCog = !!(cog && (cog !== 'checkbox' && cog !== 'radio'))
        const isCheckCog = !!(cog && (cog === 'checkbox' || cog === 'radio'))
        const isInputCog = !!(cog && (cog !== 'select' && cog !== 'textarea'))

        return fieldView({ isValueCog, isCheckCog, isInputCog, ...props }, cog, props.id)
      }
      case 'title': return titleView(props, cog, props.id)
      case 'text-content': return { hasText: !!props.textContent, text: props.textContent || '' }
    }
  }

  return {}
}
