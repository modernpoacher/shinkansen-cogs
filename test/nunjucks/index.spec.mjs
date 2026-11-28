import assert from 'node:assert/strict'

import {
  cogsInputValue,
  cogsString,
  cogsSelectedValues,
  cogsErrorText,
  registerFilters
} from '../../src/nunjucks/index.mjs'

describe('Nunjucks companion filters', () => {
  it('normalises undefined input values without losing null, zero or empty strings', () => {
    assert.equal(cogsInputValue(), '')
    assert.equal(cogsInputValue(null), 'null')
    assert.equal(cogsInputValue(0), '0')
    assert.equal(cogsInputValue(''), '')
  })

  it('returns plain strings with their HTML and template delimiters intact', () => {
    const text = '<b>"& {{value}}</b>'

    assert.equal(cogsString(undefined), 'undefined')
    assert.equal(cogsString(null), 'null')
    assert.equal(cogsString(0), '0')
    assert.equal(cogsString(text), text)
    assert.equal(cogsInputValue(text), text)
  })

  it('gives defined defaults precedence, including empty strings, zero and null', () => {
    assert.deepEqual(cogsSelectedValues('current', 'default'), ['default'])
    assert.deepEqual(cogsSelectedValues('current', ''), [''])
    assert.deepEqual(cogsSelectedValues('current', 0), ['0'])
    assert.deepEqual(cogsSelectedValues('current', null), ['null'])
    assert.deepEqual(cogsSelectedValues('current', undefined), ['current'])
    assert.deepEqual(cogsSelectedValues(), [''])
  })

  it('normalises multiple values into a fresh array without changing the input', () => {
    const values = Object.freeze(['a', 0, null])
    const selected = cogsSelectedValues(values, undefined, true)

    assert.deepEqual(selected, ['a', '0', 'null'])
    selected[0] = 'changed'
    assert.deepEqual(cogsSelectedValues(values, undefined, true), ['a', '0', 'null'])
    assert.deepEqual(values, ['a', 0, null])
    assert.deepEqual(cogsSelectedValues(['current'], [], true), [])
    assert.deepEqual(cogsSelectedValues('a', undefined, true), ['a'])
    assert.deepEqual(cogsSelectedValues(['a', 'b']), ['a,b'])
  })

  it('uses the shared error transformer and preserves its invalid-error behaviour', () => {
    assert.equal(cogsErrorText({ type: 'PROPERTY_REQUIRED', params: {}, uri: 'field' }), 'Property required')
    assert.equal(cogsErrorText({ type: 'TYPE_INVALID', params: { expectedType: 'string' }, uri: 'field' }), 'Type invalid (expected string)')
    assert.throws(() => cogsErrorText({ type: 'UNSUPPORTED', params: {}, uri: 'field' }), /Incompatible with Shinkansen/)
  })

  it('registers all four filters only on the supplied environment', () => {
    /** @type {Map<string, import('../../src/nunjucks/index.mjs').CogFilter>} */
    const filters = new Map()
    const environment = {
      marker: 'caller-owned',
      /**
       * @param {string} name
       * @param {import('../../src/nunjucks/index.mjs').CogFilter} filter
       */
      addFilter (name, filter) {
        filters.set(name, filter)
        return this
      }
    }

    assert.equal(registerFilters(environment), environment)
    assert.equal(environment.marker, 'caller-owned')
    assert.deepEqual([...filters], [
      ['cogsInputValue', cogsInputValue],
      ['cogsString', cogsString],
      ['cogsSelectedValues', cogsSelectedValues],
      ['cogsErrorText', cogsErrorText]
    ])
  })
})
