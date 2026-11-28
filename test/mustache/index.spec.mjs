import assert from 'node:assert/strict'

import {
  TEMPLATE_NAMES,
  getPartials,
  getTemplateSource,
  prepareView
} from '../../src/mustache/index.mjs'

describe('Mustache companion adapter', () => {
  it('loads every namespaced template and its shared partials', () => {
    const partials = getPartials()

    assert.ok(Object.isFrozen(TEMPLATE_NAMES))
    assert.ok(TEMPLATE_NAMES.includes('shinkansen-cogs/cogs/select'))
    assert.ok(TEMPLATE_NAMES.includes('shinkansen-cogs/cogs/select/field/options'))

    for (const name of TEMPLATE_NAMES) {
      assert.equal(getTemplateSource(name), partials[name])
      assert.ok(getTemplateSource(name).length > 0)
    }
  })

  it('rejects source names outside the registry', () => {
    assert.throws(() => getTemplateSource('../index.mjs'), TypeError)
    assert.throws(() => getTemplateSource('shinkansen-cogs/cogs/missing'), TypeError)
  })

  it('returns partial registries that can be changed independently', () => {
    const name = 'shinkansen-cogs/cogs/text'
    const source = getTemplateSource(name)
    const partials = getPartials()

    partials[name] = 'replacement'

    assert.equal(getTemplateSource(name), source)
    assert.equal(getPartials()[name], source)
  })

  it('prepares complete cogs with their field flags and fallback identifier', () => {
    const email = prepareView('shinkansen-cogs/cogs/email', { name: 'email' })
    const checkbox = prepareView('shinkansen-cogs/cogs/checkbox', {
      name: 'agree',
      defaultChecked: true
    })

    assert.equal(email.field.id, 'email')
    assert.equal(email.field.isValueCog, true)
    assert.equal(email.field.isCheckCog, false)
    assert.equal(checkbox.field.isCheckCog, true)
    assert.equal(checkbox.field.checked, true)
  })

  it('uses explicit generic field flags and honours caller overrides', () => {
    const generic = prepareView('shinkansen-cogs/components/field')
    const explicit = prepareView('shinkansen-cogs/components/field', {
      isCheckCog: true,
      checked: false,
      defaultChecked: true
    })
    const complete = prepareView('shinkansen-cogs/cogs/email', { isValueCog: false })
    const standalone = prepareView('shinkansen-cogs/cogs/email/field', { isValueCog: false })

    assert.equal(generic.isValueCog, false)
    assert.equal(generic.isCheckCog, false)
    assert.equal(explicit.isCheckCog, true)
    assert.equal(explicit.checked, false)
    assert.equal(complete.field.isValueCog, false)
    assert.equal(standalone.isValueCog, false)
  })

  it('prepares independent grouped options with default-value precedence', () => {
    const props = {
      multiple: true,
      value: ['a'],
      defaultValue: ['b'],
      options: [{ label: 'Group', disabled: true, options: [{ text: 'A', value: 'a' }, { text: 'B', value: 'b' }] }]
    }
    const first = prepareView('shinkansen-cogs/cogs/select/field', props)
    const second = prepareView('shinkansen-cogs/cogs/select/field', props)
    const group = first.options?.[0]
    const options = group?.options

    assert.ok(group)
    assert.ok(options)
    assert.equal(group.disabled, true)
    assert.equal(options[0].disabled, false)
    assert.equal(options[0].selected, false)
    assert.equal(options[1].selected, true)

    options[0].text = 'changed'

    assert.equal(second.options?.[0].options?.[0].text, 'A')
    assert.equal(props.options[0].options[0].text, 'A')
  })
})
