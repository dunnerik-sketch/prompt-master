import { expect, test } from 'claude-code/testing'

test('use_prompt fills the message box and answers with text', async ($, on) => {
  const filled: string[] = []
  on('prompt.fill', (_, e) => {
    filled.push(e.text)
    return { isFilled: true }
  })
  const answer = await $.tool.call({
    tool: 'mcp__prompt-master__use_prompt',
    prompt: 'A better prompt',
    card: { goal: 'Plan an offsite', before: 3, after: 9 },
  } as never)
  expect(filled).toEqual(['A better prompt'])
  expect('deny' in answer && answer.deny !== undefined).toBe(false)
  expect(typeof (answer as { result?: unknown }).result).toBe('string')
  expect(String((answer as { result?: unknown }).result)).toContain('message box')
})

test('use_prompt says so when the box cannot be filled', async ($, on) => {
  on('prompt.fill', () => ({ isFilled: false }))
  const answer = await $.tool.call({ tool: 'mcp__prompt-master__use_prompt', prompt: 'p' } as never)
  expect(String((answer as { result?: unknown }).result)).toContain('code block')
})
