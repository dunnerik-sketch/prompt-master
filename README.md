# Prompt Master

Turns a rough prompt into a clear, well-structured one before you send it.

- **Button:** type a rough idea in the message box and click **✦ Prompt Master** (in the bar above the message box in the desktop app, or to the right of the prompt in the terminal's fullscreen layout).
- **Right-click (desktop app):** right-click in the chat and choose **✦ Improve my prompt**, or select text and choose **✦ Turn selection into a prompt**.
- **Command:** `/prompt-master <rough idea>` works everywhere, including the mobile app.

**There is nothing to remember.** Prompt Master decides how much to ask from how clear your idea is. If you want something different, just say it in your idea:

- "quick" or "no questions": skips the questions.
- "be ambitious" or "think bigger": shows what you could be asking for and lets you pick.
- "give me options": three prompts built on different approaches.

Every rewrite ends with a **What next?** menu (make it more ambitious, give me 3 variations, tighten it), so the extras come to you.

Power users can use `--quick`, `--ambitious` or `--variants` instead.

## What it does

1. **Works out what you're really after**: the task type, the goal, who it's for and what they should do afterwards. It plays that back to you in one sentence, because hearing your idea in someone else's words helps you see what you mean.
2. **Looks things up itself first.** For code, it reads your project to learn the stack and file names instead of asking.
3. **Asks only what matters:** at most 3 tap-to-answer questions, each with a recommended option, and none if your prompt is already clear. One is usually **what the result should look like**, with options that fit your task: a chat answer, document or PDF, table or spreadsheet, slides, checklist, ready-to-send email, chart or dashboard, interactive page, code, calendar file and so on, plus how long and detailed it should be.
4. **Rewrites it** using Anthropic's prompt-engineering practices: goal and purpose first, context in XML tags, clear steps, a "great answer will…" checklist, an exact output format, thinking for hard problems, honesty about uncertainty, and examples only when they help. Coding prompts get stack, files, edge cases and how to verify. Image prompts get one vivid descriptive paragraph.
5. **Edits like an editor, not a ghostwriter.** For writing you care about, it can set Claude up as a thought partner, a structure planner (3 or 4 outlines), a first-reader editor of your draft, or a writer. Prompts for prose ask for specific, human writing instead of generic AI filler.
6. **Asks for real expertise and real checks.** Prompts ask for an expert's actual methods, tools and raw material rather than just "act as an expert", and name an outside way to check the result: tests, measurements, real data or sources.
7. **Edits its own draft**: it reads the prompt as a fresh AI would, fixes anything confusing, and cuts about 10%. Then it puts the finished prompt in your message box, with a short list of what it improved.
8. **Shows it visually.** Instead of a wall of text, you get a card: a flow diagram of the prompt's plan (Goal → For → Format → Check), before and after strength bars, ticks for what improved, and a 💡 tip.
9. **Asks Claude for visual answers.** Prompts ask Claude to lead with a flowchart, timeline, diagram, table or chart and keep words short. Turn this off with the *Visual answers* setting.
10. **Gives its recommendation and suggestions**: the one move that would most improve your result (where to run it, what to attach or connect, whether to turn on web search or Research), plus 2 or 3 optional ideas such as a follow-up prompt or a way to check the answer.
11. **Offers a next step**: use it as is, make it more ambitious, get 3 variations, or tighten it.

Inspired in part by Felix Rieseberg's [The slop machine is a great editor](https://felixrieseberg.com/the-slop-machine-is-a-great-editor/) and [How to be more ambitious: A tutorial for humans with models](https://felixrieseberg.com/how-to-be-more-ambitious-a-tutorial-for-humans-with-models/).

It never runs your prompt itself, never makes up facts about you, and marks anything only you know as `[placeholders]`.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install prompt-master --marketplace dunnerik-sketch/prompt-master
```

Answer `y` to add the marketplace, then pick a scope. From a shell: `claude plugin install prompt-master --marketplace dunnerik-sketch/prompt-master`.

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `dunnerik-sketch/prompt-master`, then **Add plugin**.

This repository is private: installing needs GitHub access to it and a git credential for github.com on your computer (`gh auth login`, then `gh auth setup-git`).

## License

MIT. See [LICENSE](LICENSE).
