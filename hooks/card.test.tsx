import { expect, test } from 'claude-code/testing'
import { flowSvg, readCard } from './card'

const CARD = {
  goal: 'Plan a 3-day team offsite',
  audience: 'Team of 12, mixed roles',
  format: 'Day-by-day agenda',
  check: 'Fits the budget',
  before: 3,
  after: 9,
  improved: ['Added team size', 'Set the budget', 'Asked for timings'],
  recommendation: 'Run it in Chat with web search on, so venue prices are current.',
  suggestions: ['Follow up: draft the invite email', 'Gather dietary needs first'],
}

for (const surface of ['desktop', 'mobile', 'terminal'] as const) {
  test(`${surface}: the use_prompt row gets the visual card`, async $ => {
    const ui = await $.ui.mount({
      plugin: 'prompt-master',
      surface,
      component: 'ToolUse',
      props: {
        tool_use_id: 't1',
        tool: 'mcp__prompt-master__use_prompt',
        input: { prompt: 'p', card: CARD },
        isRunning: false,
        isErrored: false,
        isInterrupted: false,
      },
    } as never)
    const tree = JSON.stringify(await ui.find({ type: 'Box' }))
    expect(tree).toContain('Your new prompt is in the message box')
    expect(tree).toContain('Added team size')
    expect(tree).toContain('web search')
    if (surface === 'terminal') expect(tree).toContain('GOAL Plan a 3-day team offsite')
    else expect(tree).toContain('<svg')
    await ui.unmount()
  })
}

test('another tool row is left alone', async $ => {
  const ui = await $.ui.mount({
    plugin: 'prompt-master',
    surface: 'desktop',
    component: 'ToolUse',
    props: { tool_use_id: 't2', tool: 'Bash', input: { command: 'ls' }, isRunning: false, isErrored: false, isInterrupted: false },
  } as never)
  expect(JSON.stringify(await ui.find({ type: 'Box' }) ?? null)).not.toContain('message box')
  await ui.unmount()
})

test('the flow diagram escapes text and keeps the four steps', () => {
  const svg = flowSvg(readCard({ ...CARD, goal: 'Fish & <chips>' })!)!
  expect(svg).toContain('Fish &amp; &lt;chips&gt;')
  for (const label of ['GOAL', 'FOR', 'FORMAT', 'CHECK']) expect(svg).toContain(label)
  expect(readCard({ before: 42 })!.before).toBe(10)
  expect(readCard('nope')).toBeUndefined()
})
