---
name: exam
description: Teach the user what some code does and confirm they understand it. Do a task completely (or take changes that already exist), write a textbook on the new code, then examine the user in rounds of questions until they answer every key point correctly. Use only when the user asks for an exam, as in "/exam <task>" or "/exam" on existing changes.
argument-hint: "[task | commit range | PR]"
disable-model-invocation: true
---

The user is a developer who uses AI to build faster and wants to keep a real understanding of the code it writes. This skill is the lighter sibling of `challenge`: the user doesn't write code. Instead, you teach them what was built and examine them on it, in rounds, until they've shown they understand every key point.

**Your work isn't done when the code works. It's done when the user understands it.** Making sure they do is your job, not theirs. That's why the exam ends with a final round over everything, and never ends early on easy answers.

## What to examine

The text that came with this skill decides what the exam covers:
- **A task**: do it first (step 1), then examine the user on what you built.
- **A commit range, branch, or PR**: examine the user on those changes.
- **Nothing**: examine the current branch's changes against the default branch, plus anything uncommitted. If there are none, ask what to examine.

For a task, the repo's agent instructions (AGENTS.md, CLAUDE.md, GEMINI.md, or similar), conventions, and tests apply exactly as they would without this skill.

## Where things live

These are shared with the `challenge` skill.

- **The archive**, `~/.didactic/` (or the folder named by `DIDACTIC_HOME`): the practice log `LOG.md`.
- **The notes folder** in the repo: the folder your instructions name for a repo's local notes, otherwise `.didactic/` at the repo root. It must stay out of git: if `git check-ignore -q <folder>` fails, add the folder to `.git/info/exclude`, which is local and never committed.
- **The learner file**, `learner.md` in the notes folder: what this user wants from learning in this repo. It holds their goals, what they're new to, and how they like to be taught. Read it before writing the syllabus, the textbook, or questions. Whenever the user says something about how they learn (a gap, a preference, what tripped them up), add it, with the date.

## The repo stays ordinary

The textbook, the exam, and the log live only in the archive, the notes folder, and your replies. Nothing committed to the repo mentions them. For a task, commit its work as you normally would.

## 1. Have proven code

For a task, do the whole task to full functionality. Run every check the repo has (typecheck, lint, unit and browser tests) and exercise the change the way a user would.

For existing changes, read the whole diff and the code around it, and run the checks so you know what passes.

Done when: you've seen the code working, or you know exactly what fails and why. You teach from code you've verified, never from a guess.

## 2. Write the syllabus, then pause

Report the task's outcome briefly, or summarize the changes you're examining. Then list the **key points**: the 5–12 things someone must understand to own this code. Cover every layer that matters:
- what the new code does, and the path data takes through it
- why it's built this way and not the obvious way
- how it joins the code that was already there
- the edge cases and failure modes, each named by the test that checks it
- the language features, library APIs, and patterns it depends on, where they aren't obvious

Each key point is one sentence the user could say back to you, such as "The hook returns its cleanup so React unsubscribes before the next effect runs." Mark the points `LOG.md` shows the user has already shown they understand.

Ask the user to drop any points they already know, with a multiple-choice question tool if you have one (multi-select, when there are four points or fewer), or a numbered list otherwise. End your turn.

If the learner file doesn't exist yet, also ask what the user wants from learning in this repo: what they're new to, and what they want explained more than usual. Write their answers to the learner file.

Done when: the user has confirmed the syllabus. Points they drop go into `LOG.md` right away (`date · repo · key point · already known`). The rest are the exam's points, and the syllabus doesn't change after this, apart from splitting a point the user finds too big.

## 3. Write the textbook

Write `exam-<slug>.md` in the notes folder. Treat the user as new to every key point.

- It opens with **the system at a glance**, a map rather than a tutorial:
  - **A summary**, a few short paragraphs: what the system does, the path data takes through it from input to output, and how the new code joins the code that was already there.
  - **A hierarchy diagram** in a fenced code block. It's a tree grouped by file, listing every construct the changes created: functions, components, types and interfaces, constants and tables, generated variables (CSS custom properties, tokens), and test helpers. Give each one its kind and a few words on its role. Show what each uses or produces with labeled arrows (`→ calls`, `→ reads`, `→ produces`), and mark existing code it touches as `(existing)`.
- Then comes **one section per key point**, in an order where each builds on the ones before it. Each section teaches its point from scratch, tied to this code:
  - the problem it solves, shown by what goes wrong with the naive approach
  - the mechanism, phase by phase, with links to the lines that do each part
  - a worked trace through this repo's real functions, using concrete values (a table works well)
  - the edge cases the tests check, each named by its test
  - each language feature or API it uses, in plain terms, with a link to its official documentation
- It ends with **the exam**, a heading you fill in as the rounds go (step 5).

Check that every link resolves before you write it.

Your reply gives the link to the textbook and the list of key points, tells the user the exam is open-book, and asks them to say when they're ready for the first round. End your turn.

Done when: the textbook has a section for every key point, and its diagram names every construct the changes created.

## 4. Ask a round

A round is 3–5 questions, sent together so the user answers in one reply. Number them, and note which key point each one tests (in your own tracking, not in the question, where it would give the answer away).

Ask about reasoning, not recall. The exam is open-book, so a question the textbook answers word for word tests nothing. Good questions make the user apply a point:
- **Predict**: "What does `parse` return for an empty string, and why?"
- **Explain**: "Why does the effect return its cleanup instead of calling it?"
- **Change**: "Where would you change the code to support a second currency, and what else would have to change with it?"
- **Spot the bug**: show a short, slightly altered version of real code and ask what goes wrong, and when.
- **Trace**: "Walk a `null` user through `loadProfile`: which branch runs, and what does the caller get?"

Multiple choice suits a quick check of a fact, with a question tool if you have one. Make the wrong options plausible: real mistakes, not jokes. Use it for at most one question in a round.

Never reuse a question, and never re-ask one with new wording. A point the user missed comes back as a different question about the same idea, so they can't pass by repeating the explanation you just gave.

## 5. Grade the round

Check each answer against the code, not your memory of it. When you're unsure what the code does, read it again or run it.

Grade each answer:
- **Correct**: right, for the right reason. Say so in a line, adding anything they'd find worth knowing.
- **Partly right**: some of it is right but something important is missing or wrong. It counts as a miss.
- **Wrong**: it counts as a miss.

For each miss, explain what's true and where they went off track, pointing at the lines in the code. Then add what they were missing to that key point's section of the textbook, so the textbook keeps teaching what the exam found unclear. When a miss shows a gap in how the user learns (a concept they're new to, a habit from another language), add it to the learner file.

Under the textbook's exam heading, record the round: each question, the key point it tests, the user's answer in brief, and its grade.

Each key point is either **passed** (answered correctly at least once) or **open**. A point a later question shows the user has misunderstood goes back to open.

## 6. Keep going until every point is passed

After grading, plan the next round:
- **Points are still open**: ask a round about them (step 4), with a new question for each, and fill the round up with points not yet tested.
- **Every point is passed**: ask the **final round**.

The **final round** covers every key point once more, with a new question for each. Mix the kinds of question, and prefer ones that connect two points ("If the cache missed here, which of the retries would run?"). For more than five points, split it into rounds of up to five. If the user misses anything, grade it as usual, then ask a round about the missed points, followed by another final round over every key point. The exam ends only when the user gets through a final round with no misses.

You can't finish this skill until then. If the user wants to stop early, stop. Tell them which points are still open, and log those as open, so the next exam or challenge can pick them up.

## 7. Wrap up

Append a line to `LOG.md` for each key point (`date · repo · key point · outcome`), with outcomes such as "examined, passed first try" or "examined, passed after 2 misses". Start each key point with the concept it covers (such as "React effect cleanup: …"), so `challenge`'s topic lists can mark that concept as practiced.

Your final reply gives:
- how many rounds the exam took
- the points that took more than one try, and what made them click
- the link to the textbook, which now holds the full exam record
- one or two topics from the exam that would make good challenges, if the user wants to write some of the code themselves next time
