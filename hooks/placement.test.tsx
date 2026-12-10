import { expect, test } from 'claude-code/testing'

const ABOVE = { hasSurvey: false, isCollapsed: false, isWorking: false }

test('desktop: the right-click menu offers Prompt Master', async $ => {
  const ui = await $.ui.mount({
    plugin: 'prompt-master',
    surface: 'desktop',
    component: 'ContextMenu',
    props: { selection: { text: 'some text' } },
  } as never)
  expect(await ui.find({ key: 'prompt-master-draft' })).toBeDefined()
  expect(await ui.find({ key: 'prompt-master-selection' })).toBeDefined()
  await ui.unmount()
})

test('desktop: with no gutter button, the band button shows', async $ => {
  const band = await $.ui.mount({ plugin: 'prompt-master', surface: 'desktop', component: 'AbovePrompt', props: ABOVE } as never)
  expect(await band.find({ key: 'prompt-master' })).toBeDefined()
  await band.unmount()
})

test('desktop: once the gutter button is on screen, the band button steps aside', async $ => {
  const gutter = await $.ui.mount({
    plugin: 'prompt-master',
    surface: 'desktop',
    component: 'BesidePrompt',
    props: { maxColumns: 40, floatRows: 0, floatColumns: 0, isWorking: false },
  } as never)
  expect(await gutter.find({ type: 'Client' })).toBeDefined()

  const band = await $.ui.mount({ plugin: 'prompt-master', surface: 'desktop', component: 'AbovePrompt', props: ABOVE } as never)
  expect(await band.find({ key: 'prompt-master' })).toBeUndefined()
  await band.unmount()
  await gutter.unmount()
})
