import { expect, test } from 'claude-code/testing'
import { instruction, parseArgs } from './register'

test('each flag picks its mode and leaves the idea', () => {
  expect(parseArgs('--quick plan a trip')).toEqual({ mode: 'quick', rough: 'plan a trip' })
  expect(parseArgs('--variants plan a trip')).toEqual({ mode: 'variants', rough: 'plan a trip' })
  expect(parseArgs('--ambitious plan a trip')).toEqual({ mode: 'ambitious', rough: 'plan a trip' })
  expect(parseArgs('plan a trip')).toEqual({ mode: 'standard', rough: 'plan a trip' })
})

test('every mode builds a complete brief', () => {
  for (const mode of ['standard', 'quick', 'variants', 'ambitious'] as const) {
    const text = instruction('plan a trip', mode)
    expect(text).not.toContain('{{')
    expect(text).toContain('<rough_prompt>\nplan a trip\n</rough_prompt>')
    expect(text).toContain('use_prompt')
  }
  expect(instruction('x', 'ambitious')).toContain('RAISE THE AMBITION')
  expect(instruction('x', 'standard')).not.toContain('RAISE THE AMBITION')
  expect(instruction('x', 'standard')).toContain('What next?')
  expect(instruction('x', 'quick')).not.toContain('What next?')
  expect(instruction('x', 'standard')).toContain('What should the result look like?')
  expect(instruction('x', 'ambitious')).toContain('What should the result look like?')
  expect(instruction('x', 'quick')).not.toContain('What should the result look like?')
  for (const mode of ['standard', 'quick', 'variants', 'ambitious'] as const) {
    expect(instruction('x', mode)).toContain('"card"')
    expect(instruction('x', mode)).toContain('"recommendation"')
  }
  expect(instruction('x', 'standard', true)).toContain('Visual answers are on')
  expect(instruction('x', 'standard', false)).not.toContain('Visual answers are on')
  expect(instruction('x', 'standard')).not.toContain('{{VISUAL}}')
  expect(instruction('x', 'standard')).not.toContain('${ADVICE}')
  expect(instruction('x', 'standard')).toContain('<how_they_want_it>')
  expect(instruction('x', 'quick')).not.toContain('<how_they_want_it>')
  expect(instruction('x', 'ambitious')).toContain('What next?')
})
