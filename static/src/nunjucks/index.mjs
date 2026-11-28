/**
 * @typedef {import('./index.mjs').ErrorDefinitionType} ErrorDefinitionType
 * @typedef {import('./index.mjs').FilterEnvironment} FilterEnvironment
 */
import transformError from '#cogs/transformers/error-message'

/**
 * Match the input-value conversion used by the React and companion adapters.
 * @param {unknown} [value]
 * @returns {string}
 */
export function cogsInputValue (value) {
  return value === undefined ? '' : String(value)
}

/**
 * Convert a value without escaping it; the template handles HTML escaping.
 * @param {unknown} [value]
 * @returns {string}
 */
export function cogsString (value) {
  return String(value)
}

/**
 * Normalise select values, giving a defined defaultValue precedence over value.
 * @param {unknown} [value]
 * @param {unknown} [defaultValue]
 * @param {boolean} [multiple]
 * @returns {string[]}
 */
export function cogsSelectedValues (value, defaultValue, multiple = false) {
  const selected = defaultValue === undefined ? value : defaultValue
  if (multiple && Array.isArray(selected)) return selected.map(String)
  return [defaultValue === undefined ? cogsInputValue(selected) : cogsString(selected)]
}

/**
 * Resolve the existing error definition to plain, unescaped text.
 * @param {ErrorDefinitionType} error
 * @returns {string}
 */
export function cogsErrorText (error) {
  return transformError(error).text
}

/**
 * Register synchronous filters on the caller's Nunjucks environment.
 * No Nunjucks, React, or filesystem dependency is needed by this module.
 * @template {FilterEnvironment} T
 * @param {T} environment
 * @returns {T}
 */
export function registerFilters (environment) {
  environment.addFilter('cogsInputValue', cogsInputValue)
  environment.addFilter('cogsString', cogsString)
  environment.addFilter('cogsSelectedValues', cogsSelectedValues)
  environment.addFilter('cogsErrorText', cogsErrorText)
  return environment
}
