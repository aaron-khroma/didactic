# didactic

Skills for coding agents that keep AI-accelerated development and real understanding in balance. The agent still does the work, fast and fully tested, while the dev is given involvement that ensures their understanding of the code being written.

## Skills

### `/challenge <task>`

The agent does the task completely and proves it with the project's checks. Then it lists the concepts the work involved: the system's own mechanics, patterns, language features, library APIs, browser behavior. You pick the ones you want to learn.

For each pick, the agent censors a piece of the finished code where it sits. Comments explaining each step stay, and each code line becomes shading on the same columns:

```ts
function start() {
    /*
    ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄
    ▌████████████████████████████████████████████████▐
    ▌███ [B] Starting a timer ███████████████████████▐
    ▌████████████████████████████████████████████████▐
    ▙▄▄▄ START CHALLENGE ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▟
    TESTS: npx vitest run -t "timer"
    */

    // Call back once the delay has passed, and keep the handle so it can be cancelled.
  //▒▒▒ ▒▒▒▒▒▒ ░ ▒▒▒▒▒▒▒▒▒▒▓▒▒▒▒▒▒▒▒░ ▒▒▒▓

    /*
    ▛▀▀▀ END CHALLENGE ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▜
    ▌████████████████████████████████████████████████▐
    ▌████████████████████████████████████████████████▐
    ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
    */
}
```

The shading's **blur** sets the difficulty. The line above is `var handle = setTimeout(callback, 100)` at each level:

| Blur   | Shows                                                               | Example                                  |
| ------ | ------------------------------------------------------------------- | ---------------------------------------- |
| low    | spaces; `▓` brackets; `░` non-alphanumeric; `▒` the rest            | `▒▒▒ ▒▒▒▒▒▒ ░ ▒▒▒▒▒▒▒▒▒▒▓▒▒▒▒▒▒▒▒░ ▒▒▒▓` |
| medium | spaces; `▓` brackets; `▒` the rest                                  | `▒▒▒ ▒▒▒▒▒▒ ▒ ▒▒▒▒▒▒▒▒▒▒▓▒▒▒▒▒▒▒▒▒ ▒▒▒▓` |
| high   | spaces; `▒` everything                                              | `▒▒▒ ▒▒▒▒▒▒ ▒ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒ ▒▒▒▒` |
| bars   | `▒` everything                                                      | `▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒` |

"Brackets" are paired container symbols: `()`, `[]`, `{}`, and, in languages with generics or tags (TypeScript, JSX, Java, Rust, C++, HTML, …), `<>`. A `<` or `>` counts as a bracket only when it touches its contents (`Array<T>`, `<div>`) and pairs up; comparisons like `x < y` stay `░`.

**Tokens** are the names the hidden code invents for itself, such as its variables and parameters. They spare you from guessing the agent's naming conventions. The agent picks a mode for each challenge, and you can ask for another:

| Token mode | Shows                                                        | `const stopProbing = probe(wire, wirePath);` at high blur |
| ---------- | ------------------------------------------------------------ | -------------------------------------------------------- |
| unblur     | tokens as written                                            | `▒▒▒▒▒ stopProbing ▒ ▒▒▒▒▒▒wire▒ ▒▒▒▒▒▒▒▒▒▒`              |
| list       | tokens shaded, and listed in the block's `TOKENS:` line      | `▒▒▒▒▒ ▒▒▒▒▒▒▒▒▒▒▒ ▒ ▒▒▒▒▒▒▒▒▒▒▒ ▒▒▒▒▒▒▒▒▒▒`              |
| cross      | tokens' letters and digits as `x`, capitals as `X`           | `▒▒▒▒▒ xxxxXxxxxxx ▒ ▒▒▒▒▒▒xxxx▒ ▒▒▒▒▒▒▒▒▒▒`              |
| blur       | tokens shaded like any code                                  | `▒▒▒▒▒ ▒▒▒▒▒▒▒▒▒▒▒ ▒ ▒▒▒▒▒▒▒▒▒▒▒ ▒▒▒▒▒▒▒▒▒▒`              |

Each block's `TESTS:` line is the check that goes from red to green when your code is right. A brief in the repo's notes folder teaches each concept: the problem it solves, how it works phase by phase, a trace through the real code, the official docs, and hints from gentle to strong. When you're done, the agent reviews your code like a senior colleague, logs what you practiced, and cleans the blocks out before committing. Commits read as ordinary project work.

### `/exam [task | commit range | PR]`

The lighter sibling of `/challenge`: you don't write any code. The agent does the task, or takes changes that already exist (with nothing named, the current branch's changes), and lists the key points someone must understand to own that code. You drop any you already know.

It then writes a textbook for the changes in the repo's notes folder: the system at a glance, with a map of every construct the changes created, and a section teaching each key point from scratch, with a trace through the real code and links to official docs.

Then the exam starts. It's open-book, so the questions ask you to reason rather than recall: predict what the code does with an input, explain why it's built this way, find the bug in an altered version, say where a new feature would go. The agent checks each answer against the code, explains every miss, and adds what you were missing to the textbook. A missed point comes back in a later round as a new question. Once every point has been answered correctly, a final round covers all of them again, and the exam ends only when you get through it without a miss. What you learned goes in the same log as challenges.

## Install

The skills need Node 20 or newer.

**Claude Code**

```sh
claude plugin marketplace add aaron-khroma/didactic
claude plugin install didactic@didactic
```

The skills run as `/didactic:challenge <task>` and `/didactic:exam [task]`.

**Gemini CLI**

```sh
gemini extensions install https://github.com/aaron-khroma/didactic
```

The extension adds the skills and the `/challenge <task>` and `/exam [task]` commands. Update with `gemini extensions update didactic`.

**Antigravity and other agents** that read [Agent Skills](https://agentskills.io): copy or symlink `skills/challenge` and `skills/exam` into the agent's skills folder, such as `.agents/skills/` in a project or `~/.gemini/skills/`. Antigravity can also import the installed Claude Code plugin with `agy plugin import claude`.

## Settings

Your practice archive lives in `~/.didactic/` (or the folder named by `DIDACTIC_HOME`): saved reference solutions, `LOG.md` of what you've practiced, and an optional `config.json`:

```json
{ "width": 50, "blur": "high", "tokenMode": "unblur", "tabWidth": "auto" }
```

- **`width`**: the block markers' width in columns, or `"auto"` to end them at the project's line length (the editor's first ruler, `.editorconfig`'s `max_line_length`, or Prettier's `printWidth`).
- **`blur`**: the default difficulty, for challenges where the agent can't judge how familiar you are with the topic. Otherwise it picks each challenge's blur: low for new or complex concepts, high for familiar patterns put to new use, with both kinds mixed in a round. Ask for a different blur on any challenge, or to lower one as a hint.
- **`tokenMode`**: the default token mode, for challenges where the agent can't judge. Otherwise it picks `unblur` for new concepts, and `list`, `cross`, or `blur` for familiar ones.
- **`tabWidth`**: how wide a tab looks in your editor, so shading lines up with the code it hides. `"auto"` reads `.editorconfig` and VS Code's settings.

On the first run in a repo, the agent also asks what you want from challenges there. By default you just take part in writing the code, but you can name specific goals: a language you're new to, or what you want explained more than usual. Your answers go in `learner.md` in the repo's notes folder, which stays out of git, and the agent adds to it as you give feedback.

## The block tool

`skills/challenge/scripts/blocks.mjs` does the censoring. It has no dependencies.

```sh
node blocks.mjs censor <file> --lines 38-73 --id C --title "..." --tests "..." [--blur low] [--tokens a,b] [--token-mode unblur] [--save <file>] [--placeholder <code>]
node blocks.mjs restyle <file> [--id C] [--blur C=low] [--tokens C=a,b] [--token-mode C=cross] [--solution C=<file>]
node blocks.mjs list <file>...
node blocks.mjs clean <file>
```

Run its tests with `npm test`.

## License

MIT
