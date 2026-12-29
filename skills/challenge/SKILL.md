---
name: challenge
description: Do a task completely, then let the user pick the concepts they want to learn from it and censor pieces of the working code into coding challenges that teach them, with explanatory comments, from-scratch documentation, and official docs. Use only when the user asks for a challenge, as in "/challenge <task>".
argument-hint: <any task>
disable-model-invocation: true
---

The user is a developer who uses AI to build faster and wants to keep a real understanding of the code it writes. They learn by writing that code themselves. This skill wraps any task: do the task, let the user choose which concepts in it they want to learn, then turn pieces of the finished, proven code into **challenges** that teach those concepts, guided toward the best-practice solution you already wrote.

The task is the text that came with this skill. Its standards are the usual ones: the repo's agent instructions (AGENTS.md, CLAUDE.md, GEMINI.md, or similar), conventions, and tests apply exactly as they would without this skill.

Treat the user as **new to every topic they pick**. Each brief teaches the concept from the ground up before asking them to write it.

## Where things live

- **The archive**, `~/.didactic/` (or the folder named by `DIDACTIC_HOME`): reference solutions under `challenges/`, the practice log `LOG.md`, and `config.json` for the block settings.
- **The notes folder** in the repo: the folder your instructions name for a repo's local notes, otherwise `.didactic/` at the repo root. It must stay out of git: if `git check-ignore -q <folder>` fails, add the folder to `.git/info/exclude`, which is local and never committed.
- **The learner file**, `learner.md` in the notes folder: what this user wants from challenges in this repo. It holds their goals, what they're new to, and how they like to be taught. Read it before offering topics, writing briefs, or reviewing. Whenever the user says something about how they learn (a gap, a preference, what tripped them up), add it, with the date.
- **The block tool**, `scripts/blocks.mjs` in this skill's folder, run with Node 20 or newer. Run it with the full path to this skill's folder; it's written `blocks.mjs` below.

## The repo stays ordinary

Everything committed to the repo reads as normal work by the project's own developers: code, comments, tests, docs, branch names, commit messages, and PR text all describe the software and its behavior, in the project's usual voice. Any test you add is named for the behavior it checks.

The learning layer (briefs, reference solutions, hints, the log) lives only in the archive, the notes folder, and your replies.

Before every commit, scan the diff for anything that mentions challenges, exercises, hints, reference solutions, this skill, or learning, and reword it as plain project language.

## 1. Finish the task, proven

Do the whole task to full functionality. Run every check the repo has (typecheck, lint, unit and browser tests) and exercise the change the way a user would.

Done when: everything passes and you have seen the change working. Challenges are made from code that is already **green**, never from a guess.

## 2. Offer topics, maybe setup questions, then pause

Report the task's outcome briefly. Then list the **topics** the work involves, and wait for the user's choice before censoring anything.

Topics span every layer the work touches:
- how the system itself works (its state model, data flow, invariants, algorithms)
- the patterns it uses
- language features
- library or framework APIs
- browser behavior

For framework-free code, the system's own mechanics are usually the richest topics.

For each topic, give:
- one plain line on what it is
- the piece or pieces of code that would teach it
- whether `LOG.md` shows the user has practiced it before

With four topics or fewer, ask with a multiple-choice question tool if you have one (multi-select). Otherwise, give a numbered list and end your turn.

If `config.json` doesn't exist yet, this is the user's first run: along with the topics, explain the blur levels, showing one line of this task's code at each (`low` keeps spaces, `▓` brackets and `░` punctuation; `medium` drops the punctuation; `high` keeps only spaces; `bars` hides everything), and ask which to use by default. Explain the token modes too (see step 3), with the same line, and ask for a default. Write their choices to `config.json` as `{ "blur": "<level>", "tokenMode": "<mode>" }`; if they don't pick, write `low` and `unblur`. Later runs skip this, and the user can still ask for a different blur or token mode on any challenge.

If the learner file doesn't exist yet, ask what the user wants from challenges in this repo. The default is **taking part**: writing pieces of the code to keep a real understanding of it. Some users also have **learning goals**: a language, framework, or skill they're building, or a background that leaves gaps (years of untyped code before a typed language, say). Ask what they're new to and what they want explained more than usual. Write the answers to the learner file. If they only want to take part, write that as the goal.

Done when: the user has picked their topics (and, on a first run, a default blur and their goals). Topics the user says they already know go into `LOG.md` right away, with the outcome "already known, no challenge", so later lists mark them as practiced.

## 3. Choose the pieces

Plan as many challenges as the chosen topics need, one per piece. A big topic can take several pieces, and one piece can serve two topics. Each piece is one contiguous stretch of the code you wrote, 5–40 lines: a function body, a hook, a CSS rule block, a config section, or a test. A good piece:

- **Teaches its topic directly**, not as a side detail.
- **Goes red without it**: removing it makes a test fail, a type error appear, or a visible behavior break. That gives the user a **red/green** signal for knowing when they're done. If no existing check covers it, write one first, and prove it green as in step 1.
- **Stands alone**: everything around it stays in place, so the challenge is the concept, not reconstructing the surroundings.
- **Sits where a comment can**: in statement or declaration position, not inside JSX children or a string.

Glue code, secrets, and anything whose only "right" answer is memorized trivia make poor challenges. Order the challenges so each one builds on the ones before it, and give each a letter (`A`, `B`, …) and a short name.

**Choose each challenge's blur** from how familiar the user is with what the piece asks of them, judged from `LOG.md`, the learner file, and what you've seen of their work in this session:
- **New or complex concepts** take `low`, or `medium` for a new idea in familiar syntax: the shading shows the code's shape, so the effort goes into the idea.
- **Familiar patterns** take `high`, or `bars` for code the user has written many times: they know the parts, so working out the structure is the challenge.
- **When you can't tell,** use `config.json`'s default, and say so in the brief and your reply, so the user can correct you.

Mix both kinds in a round. Besides the low-blur challenges that teach new topics, plan some high-blur ones: familiar concepts put to unfamiliar use for the project's goals, where the code's structure is newer than its parts. A blur the user asks for on a challenge overrides your choice.

**List each challenge's tokens**: the names the piece invents for itself, which the user can't know in advance. These are its local variables and constants, parameters, inner functions, destructured bindings, and loop variables. Names the piece gets from elsewhere stay shaded: imports, the surrounding code's names, and names an API dictates (a method, an option key, a property the library defines). Those are part of what the user is learning, or they can find them by reading around the block. Tokens spare the user from guessing your naming conventions, so the effort goes into what the code does with the data.

**Text strings are never blurred**: test names, error and log messages, UI copy, and any other quoted text with a space in it. Their exact wording can't be worked out from the code, and guessing it teaches nothing. The block tool shows them as written at every blur and token mode, so you don't list them as tokens. If one holds a comment closer (`*/`, `-->`), it would end the comment that carries the shading, so the tool shades it: move that text to a constant above the block while shaping the piece in step 4.

**Choose the token mode** the same way as the blur:
- **`unblur`** leaves tokens as written in the shading. It shows what data each line handles and where. Use it with new or complex concepts.
- **`list`** shades tokens like any code and lists them in the block's header. The user knows the names but has to work out where each one goes.
- **`cross`** replaces each token's letters and digits with `x`, and its capitals with `X`: `stopProbing` becomes `xxxxXxxxxxx`. The user sees where names go and how long they are, and invents their own, so the tests and the code around the block are their only guide.
- **`blur`** shades tokens like any code, with no list. The user works out the names along with everything else. Use it, or `cross`, with familiar patterns.

When you can't tell, use `config.json`'s `tokenMode` (`unblur` if unset). A mode the user asks for overrides your choice.

## 4. Shape the pieces

Reshape each piece for reading, and prove it green again. Spread it into small functional steps, one idea each (a declaration, a guard, a call, a returned cleanup), with a blank line between steps. Above each step, write a comment explaining what it does and why, as well-written finished code would: generous enough that a reader new to the topic can follow the reasoning, without spelling out the syntax.

Run the project's formatter now, while the code is still whole. Formatters re-indent comments, which moves censored lines off their columns, so nothing formats a file again until its blocks are gone.

## 5. Censor the challenges

Censor each piece with the block tool. It saves the piece as the reference solution, replaces each code line with shading on the same columns, and frames the piece in block markers:

```sh
node blocks.mjs censor <file> --lines 38-73 --id C --title "Installing during render" \
  --tests 'npx vitest run -t "Device"' \
  --save ~/.didactic/challenges/<repo>/<YYYY-MM-DD>-<slug>/solution.<ext> \
  [--blur low|medium|high|bars] [--tokens 'name,name'] [--token-mode blur|list|unblur|cross] \
  [--placeholder '<code>']
```

- **`--tests`**: the check command that turns this block green.
- **`--blur`**: how much the shading gives away. `bars` shades every character `▒`; `high` keeps spaces; `medium` also shows brackets as `▓`; `low` also shows operators and punctuation as `░`. Text strings show as written at every level (see step 3). Brackets are `()`, `[]`, `{}`, and, in languages with generics or tags, `<>` pairs; comparisons and shifts stay operators. Use the blur chosen for the challenge in step 3.
- **`--tokens`** and **`--token-mode`**: the tokens and mode chosen in step 3. Tokens match whole words only, so `wire` doesn't touch `wirePath`. The tool saves the blur and tokens to `block.json` beside the solution, so a later `restyle` shades the block the same way.
- **`--placeholder`**: the smallest code that keeps the file compiling and the check red (a stub `const` of the right type, a `throw`). The tool puts it at the bottom of the block under a comment saying to delete it once the code above is written. Leave it out when the code around the block already compiles.
- **Title**: the tool rejects one too long for the block's width; shorten it.

Comments and blank lines stay exactly as written, so the user sees the piece's whole shape and spends their effort on what each line says. The tool prints the block's line range for the brief's links; `blocks.mjs list <file>` prints every block's range again.

To change a block after the user has started it (a new width, a new blur, a format change), use `blocks.mjs restyle <file> [--id C] [--blur C=low] [--tokens C=<name,name>] [--token-mode C=unblur] --solution C=<solution file>`. Settings you don't pass come from `block.json`. It redraws the markers and re-places or re-shades only the censored lines; the user's own code stays as they left it. If a formatter has run over a block, pass its `--solution` so each censored line gets its column back.

Settings: `--width <columns|auto>` (default 50) and `--tab-width <columns|auto>` (default `auto`, read from `.editorconfig` and the editor's settings), with defaults from `config.json`, such as `{ "width": 50, "blur": "low", "tokenMode": "unblur", "tabWidth": "auto" }`. Width `auto` ends the markers at the project's line length.

Then create `brief.md` next to each saved solution: that challenge's brief from step 6, plus the file path, the line range, the blur, the tokens and their mode, and the check command. References live outside the repo, so they never get committed. If a file you're censoring is already committed, tell the user that `git diff` would reveal the answer.

Run the checks again. Done when: they fail exactly where the censored blocks are (the **red** signal), and nowhere else.

Leave the challenge files uncommitted. Commit the rest of the task's work as you normally would, if the task called for commits.

## 6. Brief the user

Write one file, `challenge-<slug>.md` in the notes folder, with a heading for **every** topic from step 2, chosen or not:
- It opens with **the system at a glance**, so the user knows what was built before any challenge asks them to write part of it. Treat it as a map, not a tutorial. It has two parts:
  - **A summary**, a few short paragraphs. What the system does, the path data takes through it from input to output, and how the new code joins the code that was already there.
  - **A hierarchy diagram** in a fenced code block. It's a tree grouped by file, listing every construct the task created: functions, components, types and interfaces, constants and tables, generated variables (CSS custom properties, tokens), and test helpers. Give each one its kind and a few words on its role. Show what each uses or produces with labeled arrows (`→ calls`, `→ reads`, `→ produces`), and mark existing code it touches as `(existing)`. Mark each construct that holds a challenge with that challenge's letter, so the user can find their pieces on the map.
- Then comes a short status (what was built, what's committed, what's red), a note on reading a block (the shading at each blur and token mode in use, and that the file isn't formatted until its blocks are cleaned, because a formatter moves leftover shading onto code lines), and a table of the challenges in order, with links, checks, blur, and token mode, plus a few words on why each (or that it's the default, because the user's familiarity was unclear).
- Chosen topics get a full brief, in the planned order.
- Each topic the user didn't choose gets its own heading too, placed where it helps (a topic a later challenge builds on goes just before that challenge). It explains the concepts and summarizes what was built to handle that concern, with links to the code and official docs. When the user asked a question about a topic, the section answers it.

Each brief has these parts:

1. **The challenge**: the file and lines (as a clickable link), and what the code must do, in one or two sentences.
2. **How it works**: documentation that teaches the topic from scratch, tied to this code. Cover:
   - the problem it solves, shown by what goes wrong with the naive approach
   - the mechanism, phase by phase
   - a worked trace through this repo's real functions, using concrete values (a table works well)
   - the edge cases and failure modes the tests check, each named by its test
   - prior art in well-known libraries, where it exists
3. **Concepts**: each language feature or API the user needs, explained in plain terms, with how it applies here. Link the official documentation for each.
4. **What best practice looks like here**: the qualities the solution should have (for example, "derives the value instead of storing it", "cleans up its subscription"), never the code.
5. **Hints**, numbered from gentle to strong, under a line telling the user to read them only if stuck. The block already shows the code's shape, so hints are about what the lines say: which value, which call, which argument. The strongest hint still stops short of the answer.
6. **How to check**: the command that turns green, and what to look at in the running app.

Check that every link resolves before you write it.

Done when: the file opens with the system at a glance, its diagram names every construct the task created, it has a section for every topic, and every saved `brief.md` matches its section.

Your reply then gives:
- the link to the file
- one line per challenge: its name, link, blur and token mode and the reasons for them, and check command
- the order to do them in

## 7. Review the user's solution

When the user says they're done or asks for a check, run the checks and compare their code with the reference:

- **Green**: say so, then review it like a senior colleague. Note what's idiomatic, and explain any difference from the reference and why one might be preferred. Different but equally good is a pass; say that too.
- **Still red**: show which check fails and what it means, and offer the next hint. If the user is stuck on the concept itself, expand that topic's **How it works** section in both copies of the brief rather than only answering in chat. A lower blur (`restyle --blur`), or tokens unblurred (`restyle --token-mode`), is a stronger hint the user can ask for. Reveal the reference only when they ask.

For each finished challenge, append a line to `LOG.md` (`date · repo · concept · outcome`), so future challenges build on what the user has practiced. Once every challenge in a file is green, run `blocks.mjs clean <file>`, which removes the markers, any leftover censored lines, and the placeholder. `clean` finds a censored line only when it's on a line of its own. If the file was formatted first, a formatter may have moved leftover shading to the end of a code line (`cond ? //▒▒▒`), so search the file for the shading characters and remove what's left. Then pare the step comments down to the ones that explain something non-obvious, run the formatter, and commit if the task called for commits.
