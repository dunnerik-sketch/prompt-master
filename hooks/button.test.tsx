import { expect, test } from 'claude-code/testing'

for (const surface of ['desktop', 'mobile'] as const) {
  test(`${surface}: the button above the prompt shows the button, and a press clears the draft to start`, async ($, on) => {
    const submitted: string[] = []
    const filled: string[] = []
    on('prompt.read', () => ({ value: { text: 'plan a team offsite', cursor: 0 } }) as never)
    on('prompt.fill', (_, e) => {
      filled.push(e.text)
      return { isFilled: true }
    })
    on('prompt.submit', (_, e) => {
      submitted.push(e.text)
      return { isSubmitted: true } as never
    })

    on('clock.after', () => ({ value: { cancel: () => undefined } }) as never)
    const ui = await $.ui.mount({
      plugin: 'prompt-master',
      surface,
      component: 'AbovePrompt',
      props: { hasSurvey: false, isCollapsed: false, isWorking: false },
    } as never)
    expect(await ui.find({ key: 'prompt-master' })).toBeDefined()
    await ui.press({ key: 'prompt-master' })

    expect(filled).toEqual([''])
    await ui.unmount()
  })
}

test('desktop: the button comes back after a press, even if the run never finishes', async ($, on) => {
  on('prompt.read', () => ({ value: { text: 'an idea', cursor: 0 } }) as never)
  on('prompt.fill', () => ({ isFilled: true }))
  on('clock.after', () => ({ value: { cancel: () => undefined } }) as never)
  const mount = () =>
    $.ui.mount({
      plugin: 'prompt-master',
      surface: 'desktop',
      component: 'AbovePrompt',
      props: { hasSurvey: false, isCollapsed: false, isWorking: false },
    } as never)

  const first = await mount()
  await first.press({ key: 'prompt-master' })
  await first.unmount()

  const again = await mount()
  expect(await again.find({ key: 'prompt-master' })).toBeDefined()
  await again.unmount()
})
