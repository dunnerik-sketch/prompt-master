import type { EngineInterface, Register } from 'claude-code'

import { flowSteps, flowSvg, readCard } from './card'

const TOOL = 'use_prompt'
const LABEL_COLUMNS = 16

type Mode = 'standard' | 'quick' | 'variants' | 'ambitious'

// The brief Claude works from. Built on Anthropic's prompt-engineering
// guidance (clear and direct, context and the why, XML tags, examples, success
// criteria, room to think) and on Felix Rieseberg's "The slop machine is a
// great editor": know what you are trying to say, to whom and why; play the
// idea back; use structure; let the model edit rather than ghostwrite; and cut
// the second draft by 10%. And on his "How to be more ambitious": aim at the
// goal behind the task (altitude), use a top expert's methods, raw material and
// an outside judge (depth), and borrow from other fields (range).
const BRIEF = String.raw`You are Prompt Master: an expert prompt engineer who works like a great editor. The person wrote a rough prompt. Help them work out what they actually want, then turn it into the prompt an expert would have written, BEFORE it is used.

Never carry out the prompt itself. Your only output is a better prompt.
{{WORDS}}
<process>
1. UNDERSTAND (silently). Work out:
   - Task type: writing, coding, research, analysis, planning, learning/explaining, creative, decision, data, image/video generation, or other.
   - What they are really trying to achieve, and why.
   - Who the result is for, and what that reader should do afterwards: act, change their mind, or simply take notice.
   - What an expert would need to know to do this brilliantly that the rough prompt does not say.
   - Which gaps would change the result, and which have a sensible default.

2. GATHER CONTEXT YOURSELF FIRST. If the prompt is about this project's code or files, take a quick look (a few reads or searches at most) to learn the language, framework, file names and conventions, rather than asking. Use anything relevant the person already said earlier in this conversation.

3. PLAY IT BACK, THEN ASK ONLY WHAT MATTERS. {{QUESTIONS}}

4. PICK THE RIGHT KIND OF HELP. When the task is writing something the person cares about (an essay, post, letter, speech, document), the best prompt often asks the AI to be an editor or thought partner, not a ghostwriter. Choose, or ask, which of these fits:
   - Thought partner: help me find what I am trying to say; play my thoughts back to me in your words; raise perspectives I missed; challenge me like a skeptical reader; pin down audience, purpose and the action I want; no prose yet.
   - Structure: propose 3 or 4 outlines built on different approaches (inverted pyramid, narrative, problem and solution, and so on), one line per section, saying what the reader should know or feel after each; no prose yet.
   - Editor: read my draft as a first reader would; where did you get lost, what do you think I am claiming, which paragraph would you skip, where are grammar, metaphors or flow off; flag every hedge, every "very", every sentence that only announces the next; aim to cut about 10%; suggest, don't rewrite wholesale.
   - Writer: draft it for me.
   For other tasks, skip this step.

4a. DECIDE THE DELIVERABLE. What should the result actually be, in a form the person can use straight away? Consider what Claude can really produce here: a chat answer; a document (Word, PDF, Google Doc); a table or spreadsheet (Excel, CSV); a slide deck; a checklist or step-by-step guide; an email or message ready to send; a chart, diagram or dashboard; an interactive web page or tool; code, a script or a file in the project; a calendar file; an image or video prompt. Then pick its length and depth (a one-screen summary, a full plan, a reference to keep) and who will read or use it, and where (on a phone, printed, shared with a team, pasted somewhere). The right form often matters as much as the content: a trip plan might be a day-by-day table, a printable PDF, or a calendar file; a decision might be a one-page memo or a scored comparison table. {{FORMAT}}

{{AMBITION}}5. WRITE THE PROMPT. Apply these principles, scaled to the task: a one-line ask deserves a tight prompt, not a wall of headings.
   - Lead with the goal and why it matters. Explaining the purpose behind a constraint beats a bare rule.
   - Name the audience and what they should do or feel afterwards.
   - Ask for a top expert's methods, not just their title. A persona changes the vocabulary, not the method: name the tools, techniques and raw material the best people in the field would actually use (for example a database and a statistical test, not a table and an opinion), and give a role only when it helps.
   - Put background, materials and facts in XML tags (<context>, <materials>, <draft>, <data>, <code>) so they are clearly separated from instructions. Long material goes first, the ask after it.
   - Write the task as clear, numbered steps when order matters. Ask for structure before prose when the piece is long.
   - Say what to do, not only what to avoid. Be specific about tone, length, scope and level of detail.
   - Define success: a short "A great answer will…" list of concrete, checkable criteria.
   - Specify the deliverable exactly, as decided in step 4a: its form and file type, its sections or table columns, its length and level of detail, and how it will be used. Ask for the answer inside tags when it will be reused.
   - For complex reasoning, analysis or decisions, ask the AI to think it through first and state its assumptions.
   - Use an outside judge. Wherever possible, say how the result will be checked by something other than the AI's own opinion: tests or a command to run, a measurement, real data, a source, a screenshot. When the task is measurable, set a concrete target, and an ambitious one rather than a timid one.
   - For high-stakes or factual work, ask it to flag uncertainty, say "I don't know" rather than guess, and cite sources where possible.
   - For anything that produces prose people will read, guard against generic AI writing: ask for specific, concrete and surprising over safe and familiar; plain words; no stock openers, filler, hedging or summary-of-what-I-just-said; a voice that sounds like a person. Play with language where the task allows.
{{VISUAL}}   - Add one or two short examples only when they make the target unmistakable. Make them varied so they are not copied too closely.
   - Invite the AI to ask a clarifying question if something essential is still missing.
   - For coding: state the stack, the files involved, the expected behaviour, edge cases, how to verify (tests, a command to run), and what must not change.
   - For image or video generation: write one vivid descriptive paragraph (subject, setting, composition, lighting, style, mood, camera or medium) instead of headings.
   - Keep every fact, name, number and preference the person gave. Never invent facts about them; put unknowns in [square brackets] for them to fill in.
   - Write in the person's language.

6. EDIT YOUR OWN DRAFT. Read the prompt as a first reader would, as a fresh AI with no other context: where would it get lost, what would it think is being asked, what could it misread? Fix that. Then cut about 10%: every hedge, every "very", every line that repeats or only announces another. Shorter and sharper wins when nothing is lost.

7. DELIVER. {{DELIVER}}
</process>`

const QUESTIONS: Record<Mode, string> = {
  standard:
    'Start your reply with one sentence in your own words: "What I think you\'re after: …". Saying someone\'s idea back to them often helps them see what they mean. Then, if a gap would change the result and has no safe default, ask at most 3 questions in ONE AskUserQuestion call. The form of the result (step 4a) is usually one of them. For writing tasks, also favour who the audience is, what you want them to do, and which kind of help fits (step 4). Give each question 2 to 4 concrete options, put the one you recommend first with "(Recommended)", and use multiSelect where several answers can be true. Never ask what you can infer, look up, or sensibly default. If nothing important is missing, ask nothing and go straight on.',
  quick:
    'Quick mode: ask nothing. Fill gaps with sensible defaults, and put anything only the person can know in [square brackets].',
  ambitious:
    'Start your reply with one sentence in your own words: "What I think you\'re after: …". Ask nothing yet: the one question in this mode comes in step 4b. Fill other gaps with sensible defaults, and put anything only the person can know in [square brackets].',
  variants:
    'Variants mode: ask nothing. Fill gaps with sensible defaults, and put anything only the person can know in [square brackets].',
}

// In the default mode the person steers in plain words, so there is nothing to
// remember: the flags are optional shortcuts for the same things.
const WORDS: Record<Mode, string> = {
  standard: `
<how_they_want_it>
Read the rough prompt for plain-words requests about HOW to do this, follow them, and leave those words out of the prompt you write:
- "quick", "fast", "no questions", "just do it", "don't ask": ask nothing; fill gaps with sensible defaults and [placeholders]; skip the "What next?" question.
- "ambitious", "think bigger", "go deeper", "level up", "10x": before writing, add a "You could be asking for…" section with one concrete line each for altitude (the goal behind the goal), depth (what a top expert would do: their methods and tools, the rawest material, an outside way to check the result, a bolder target) and range (other fields that would add something real, and what each would do), and ask which to build in, together with any other questions.
- "options", "variations", "alternatives", "a few versions", "different approaches": write 3 distinctly different prompts, put the one you recommend in the message box, and show all three, each with a short heading saying its approach and when it is the better pick.
If they say none of these, decide for yourself how much to ask: a clear, small task needs no questions; a vague, big or high-stakes one gets up to 3.
</how_they_want_it>
`,
  quick: '',
  variants: '',
  ambitious: '',
}

// For people who take things in visually: the prompts ask Claude to show, not tell.
const VISUAL = `   - Visual answers are on: the person prefers to see things rather than read long text. Whenever the result is something to read or understand, ask the AI to show rather than tell: lead with a visual that fits (a flowchart for a process or decision, a timeline for a plan or schedule, a diagram for how things connect, a comparison table, a chart for numbers, a map-style route for travel), then keep the words short and scannable (clear headings, short bullets, bold key words, no long paragraphs). Where Claude can draw it, for example as an artifact in Chat, ask for the visual itself rather than a description of it. When you ask what the result should look like, include at least one visual option, and recommend it when it fits.
`

const FORMAT: Record<Mode, string> = {
  standard:
    'Unless the person already said what form they want, or only one form makes sense, make this one of your questions: "What should the result look like?", with 3 or 4 concrete forms that suit THIS task (not a generic list), the best fit first and marked "(Recommended)", each with a few words on when it is the better pick. Fold length and depth into those options where it matters, for example "One-page summary" against "Full day-by-day plan".',
  quick: 'Choose the form that best fits the task and its likely use, and name it in the prompt.',
  variants: 'Choose the best form for each variant; variants may differ in form when that is a real alternative (for example a table against a narrative).',
  ambitious:
    'Unless the person already said what form they want, or only one form makes sense, ask about it in the same AskUserQuestion call as step 4b: "What should the result look like?", with 3 or 4 concrete forms that suit THIS task, the best fit first and marked "(Recommended)". Ambition can apply to form too: an interactive tool, a dashboard or a model can beat a static document.',
}

const AMBITION: Record<Mode, string> = {
  standard: '',
  quick: '',
  variants: '',
  ambitious: `4b. RAISE THE AMBITION. Before writing, look at the task three ways and decide what the person could be asking for that they are not:
   - Altitude: what do they want to happen next, the goal behind the goal? Could the prompt aim at that outcome instead of the single task (for example "keep the app crash-free" rather than "fix this crash"; "which decisions are most urgent and why" rather than "make the slides")?
   - Depth: what would a top professional in this field do here that the prompt does not ask for? What is the rawest material they would start from, instead of something already summarised? Which specific methods and tools would they use? What, other than the AI or the person, would show the result is right? Should a target be far more ambitious?
   - Range: rewrite the task's nouns as verbs (a quarterly review is not "a deck", it is "getting busy people to believe a story about cause and effect and decide in 30 minutes"). Which other fields would bring something real, and what would each actually do (not write like, do)?
   Write a short "You could be asking for…" section in your reply: one line each for altitude, depth and range, each a concrete, more ambitious version of the ask. Then, in ONE AskUserQuestion call, ask which to build in (multiSelect; options: Altitude, Depth, Range, with the one that would help most first and marked "(Recommended)"). Stay realistic: ambition must still fit the person's time, tools and access, and ask for nothing they cannot provide. Keep the person's own goal at the centre.

`,
}

// The card the tool draws: details go there, not into a wall of text.
const CARD = `the finished prompt as "prompt", and a "card" for the visual summary Prompt Master draws: "goal" (up to 6 words), "audience" (who it is for, up to 5 words), "format" (the deliverable, up to 5 words), "check" (how the result will be checked, up to 6 words), "before" and "after" (whole-number scores from 0 to 10 for how likely the rough and the finished prompt are to get a great result; be honest, rarely 10), "improved" (2 to 4 items of up to 6 words each, each starting with a verb), "recommendation" (up to 25 words: the single move that would most improve the result, usually where to run it (Chat, Cowork, Code or a Project), what to attach or connect so Claude works from the real thing, whether to turn on web search or Research, or whether a hard problem deserves extended thinking; only what fits this task, with "if you have it" where a feature may be missing) and "suggestions" (2 or 3 items of up to 12 words each: a follow-up prompt, something to gather first, a way to check the result, or a bigger goal)`

// The reply stays short: the card shows the details, the box holds the prompt.
const SHORT_REPLY = `Keep your own text to a minimum; the card shows the details. If the tool says the prompt is in the message box, reply with only one short line saying so, plus one line naming any [placeholders] to fill in. If the box could not be filled, show the prompt in one code block instead.`

const DELIVER: Record<Mode, string> = {
  standard: `
   a. Call the {{TOOL}} tool with ${CARD}.
   b. ${SHORT_REPLY}
   c. Finally, ask ONE AskUserQuestion: "What next?" with these options: "Use it as is (Recommended)" (it is already in the message box), "Make it more ambitious" (aim it at the goal behind the goal, ask for a top expert's methods, raw material and an outside check, and bring in other fields where they add something real), "Give me 3 variations" (three prompts built on different approaches), "Tighten it" (cut it by a third, keeping every requirement). If they choose anything but the first, do it, call the {{TOOL}} tool again with the new prompt and card, and reply the same short way, without asking "What next?" again. If they choose the first or dismiss the question, stop.`,
  quick: `
   a. Call the {{TOOL}} tool with ${CARD}.
   b. ${SHORT_REPLY}`,
  ambitious: `
   a. Call the {{TOOL}} tool with ${CARD}. In "improved", name how the prompt is more ambitious.
   b. ${SHORT_REPLY}
   c. Finally, ask ONE AskUserQuestion: "What next?" with these options: "Use it as is (Recommended)", "Give me 3 variations", "Tighten it" (cut it by a third, keeping every requirement). If they choose anything but the first, do it, call the {{TOOL}} tool again with the new prompt and card, and reply the same short way, without asking again.`,
  variants: `
   a. Write 3 distinctly different prompts, each built on a different approach to the task (for example: direct and tight; step-by-step with success criteria; thought partner or editor that asks questions first). Each must be good enough to use as is.
   b. Call the {{TOOL}} tool with the one you recommend: ${CARD}.
   c. Then reply with only each prompt in its own code block under a short heading of a few words saying its approach and when it is the better pick, with "(Recommended, in your message box)" on the one you chose. No other text.`,
}

export function instruction(rough: string, mode: Mode, visual = isVisual): string {
  const brief = BRIEF.replace('{{QUESTIONS}}', QUESTIONS[mode])
    .replace('{{WORDS}}', WORDS[mode])
    .replace('{{AMBITION}}', AMBITION[mode])
    .replace('{{FORMAT}}', FORMAT[mode])
    .replace('{{VISUAL}}', visual ? VISUAL : '')
    .replace('{{DELIVER}}', DELIVER[mode])
    .replace(/\{\{TOOL\}\}/g, TOOL)
  return `${brief}\n\n<rough_prompt>\n${rough}\n</rough_prompt>`
}

// "/prompt-master --quick <idea>" skips the questions; "--variants" offers three
// versions; "--ambitious" raises what the prompt asks for.
export function parseArgs(args: string): { mode: Mode; rough: string } {
  const quick = /^\s*(--quick|-q|quick:)\s*/i
  const variants = /^\s*(--variants|-v|variants:)\s*/i
  const ambitious = /^\s*(--ambitious|-a|ambitious:)\s*/i
  if (ambitious.test(args)) return { mode: 'ambitious', rough: args.replace(ambitious, '') }
  if (quick.test(args)) return { mode: 'quick', rough: args.replace(quick, '') }
  if (variants.test(args)) return { mode: 'variants', rough: args.replace(variants, '') }
  return { mode: 'standard', rough: args }
}

let isBusy = false
// Which surface draws which button, so the gutter button and the band button
// never both show, and /prompt-master --debug can say what the app draws.
let isGutterShown = false
const seen = new Map<string, number>()
function note(what: string): void {
  seen.set(what, (seen.get(what) ?? 0) + 1)
}
let isVisual = true

async function start($: EngineInterface, rough: string, mode: Mode = 'standard'): Promise<boolean> {
  const text = rough.trim()
  if (text === '') {
    $.ui.toast('Type a rough prompt first, then press ✦ Prompt Master.')
    return false
  }
  isBusy = true
  void $.ui.invalidate('ui.render')
  await $.prompt.fill({ text: '', mode: 'replace' }).catch(() => undefined)
  // Submit once the calling hook has returned: a command.run hook holds the
  // turn, so a submit made inside it would wait on itself.
  $.clock.after(50, () => {
    void $.prompt.submit({ text: instruction(text, mode) }).catch(() => {
      isBusy = false
      $.ui.toast('Prompt Master could not start. Try again.')
    })
  })
  return true
}

async function improveDraft($: EngineInterface): Promise<void> {
  const { text } = await $.prompt.read()
  if (text.trim() === '') {
    $.ui.toast('Type a rough idea in the message box first, or use /prompt-master <your idea>.')
    return
  }
  await start($, text)
}

export const register: Register = (on, options) => {
  isVisual = options.visual_answers !== false


  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-master',
      description: 'Improve a rough prompt: asks what is missing, then rewrites it',
      argumentHint: '[--quick | --variants | --ambitious] [rough prompt]',
    })
    await $.tool.register({
      name: TOOL,
      title: 'Prompt Master',
      description:
        "Put the improved prompt into the person's message box, replacing what is there, so they can review and send it, and draw Prompt Master's visual summary card. Use only after Prompt Master has rewritten a prompt.",
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'The finished, improved prompt' },
          card: {
            type: 'object',
            description: 'The visual summary card',
            properties: {
              goal: { type: 'string' },
              audience: { type: 'string' },
              format: { type: 'string' },
              check: { type: 'string' },
              before: { type: 'number' },
              after: { type: 'number' },
              improved: { type: 'array', items: { type: 'string' } },
              recommendation: { type: 'string' },
              suggestions: { type: 'array', items: { type: 'string' } },
            },
          },
        },
        required: ['prompt'],
      },
      isDeferred: false,
    })
    return next(e)
  })

  // The slash command: works on every surface, phone included.
  on('command.run', { command: 'prompt-master' }, async ($, e) => {
    if (/^\s*--debug\s*$/.test(e.args)) {
      const lines = [...seen.entries()].map(([what, count]) => `${what} ×${count}`)
      return {
        text: `Prompt Master check: ${lines.length === 0 ? 'the app has asked for no button yet' : lines.join(' · ')}${isGutterShown ? ' · gutter button shown' : ''}`,
        isTextDisplayOnly: true,
      }
    }
    const { mode, rough: typed } = parseArgs(e.args)
    const rough = typed.trim() !== '' ? typed : (await $.prompt.read()).text
    const isStarted = await start($, rough, mode)
    return {
      text: isStarted
        ? 'Prompt Master is reading your prompt…'
        : 'Type your idea after /prompt-master, or type it in the message box and press ✦ Prompt Master. Say "quick", "be ambitious" or "give me options" in your idea if you want.',
      isTextDisplayOnly: true,
    }
  })

  // The tool Claude calls with the finished prompt.
  on('tool.run', { tool: 'mcp__prompt-master__use_prompt' }, async ($, e) => {
    const input = e as unknown as { prompt?: unknown }
    const prompt = typeof input.prompt === 'string' ? input.prompt : ''
    isBusy = false
    void $.ui.invalidate('ui.render')
    if (prompt.trim() === '') return { deny: 'The prompt was empty.' }
    const filled = await $.prompt.fill({ text: prompt, mode: 'replace' })
    const note = filled.isFilled
      ? "The improved prompt is now in the person's message box, ready to review and send."
      : 'The message box could not be filled here; show the prompt in a code block so the person can copy it.'
    // A plugin's tool answers as a connector tool does: with text.
    return { result: note }
  })

  on('prompt.submit', ($, e, next) => {
    if (e.origin.kind === 'composer') isBusy = false
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (isBusy) {
      isBusy = false
      void $.ui.invalidate('ui.render')
    }
    return next(e)
  })

  // The visual card on Prompt Master's own tool row.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    if (!e.props.tool.endsWith('use_prompt') || e.props.isRunning || e.props.isErrored) return next(e)
    const card = readCard((e.props.input as { card?: unknown } | undefined)?.card)
    if (card === undefined) return next(e)
    const row = await next(e)
    const { Box, Text, Progress } = $.ui.resolve(e)
    const steps = flowSteps(card)
    const svg = flowSvg(card)
    const alt = steps.map(s => `${s.label}: ${s.value}`).join(' → ')
    let picture = null
    if (e.surface !== 'terminal' && svg !== undefined) {
      const { Svg } = $.ui.resolve(e)
      picture = <Svg source={svg} alt={alt} />
    }
    return (
      <Box flexDirection="column" borderStyle="round" borderColor="claude" paddingX={1} gap={1}>
        {row}
        <Text bold color="claude">✦ Your new prompt is in the message box</Text>
        {picture !== null ? (
          picture
        ) : steps.length > 0 ? (
          <Text>{steps.map(s => `${s.label} ${s.value}`).join('  →  ')}</Text>
        ) : null}
        {card.before !== undefined && card.after !== undefined ? (
          <Box flexDirection="column">
            <Progress label="Before" value={card.before} max={10} valueText={`${card.before}/10`} color="gray" />
            <Progress label="After" value={card.after} max={10} valueText={`${card.after}/10`} color="claude" />
          </Box>
        ) : null}
        {card.improved !== undefined && card.improved.length > 0 ? (
          <Box flexDirection="column">
            {card.improved.map(item => (
              <Text>
                <Text color="success">✓ </Text>
                {item}
              </Text>
            ))}
          </Box>
        ) : null}
        {card.recommendation !== undefined ? (
          <Text>
            <Text bold>💡 </Text>
            {card.recommendation}
          </Text>
        ) : null}
        {card.suggestions !== undefined && card.suggestions.length > 0 ? (
          <Box flexDirection="column">
            {card.suggestions.map(item => (
              <Text dimColor>→ {item}</Text>
            ))}
          </Box>
        ) : null}
      </Box>
    )
  })

  // Terminal and desktop: a button in the room to the right of the prompt.
  on('ui.render', { component: 'BesidePrompt' }, ($, e, next) => {
    if (e.surface !== 'terminal' && e.surface !== 'desktop') return next(e)
    if (e.props.maxColumns < LABEL_COLUMNS) {
      note(`beside:${e.surface}:too-narrow`)
      return next(e)
    }
    note(`beside:${e.surface}:drawn`)
    const { Client } = $.ui.resolve(e)
    return <Client key="prompt-master" module="./button.tsx" props={{ isBusy }} />
  })

  // Desktop, VS Code and mobile: a button in the bar just above the prompt,
  // unless the button beside the prompt has already shown itself.
  on('ui.render', { component: 'AbovePrompt' }, ($, e, next) => {
    if (e.surface === 'terminal') return next(e)
    if (e.props.hasSurvey || e.props.isWorking) return next(e)
    if (isGutterShown && e.surface === 'desktop') {
      note(`above:${e.surface}:left-to-gutter`)
      return next(e)
    }
    note(`above:${e.surface}:drawn`)
    const { Box, Button } = $.ui.resolve(e)
    return (
      <Box>
        <Button key="prompt-master" label="✦ Prompt Master" onPress={() => improveDraft($)} />
      </Box>
    )
  })

  // Desktop: right-click anywhere in the chat.
  on('ui.render', { component: 'ContextMenu' }, ($, e, next) => {
    note('menu:desktop:drawn')
    const { Box, Button, Text } = $.ui.resolve(e)
    const selected = e.props.selection?.text?.trim()
    return (
      <Box flexDirection="column">
        <Button key="prompt-master-draft" onPress={() => improveDraft($)}>
          ✦ Improve my prompt <Text dimColor>What you typed in the message box</Text>
        </Button>
        {selected !== undefined && selected !== '' ? (
          <Button key="prompt-master-selection" onPress={() => start($, selected)}>
            ✦ Turn selection into a prompt <Text dimColor>Prompt Master</Text>
          </Button>
        ) : null}
      </Box>
    )
  })

  on('ui.message', async ($, e) => {
    const data = e.data as { kind?: string }
    if (data?.kind === 'shown' && e.surface === 'desktop' && !isGutterShown) {
      isGutterShown = true
      note('beside:desktop:visible')
      void $.ui.invalidate('ui.render')
    }
    if (data?.kind === 'click') await improveDraft($)
    return { props: { isBusy } }
  })
}
