---
name: parallel-lanes
description: Run a big or multi-part job faster and with less wasted context - map which steps depend on each other, run the independent ones at the same time in separate fresh sessions or subagents, and start each dependent step fresh when the one it needs is done. Use when building or doing work with 3 or more steps, also inside a session or lane whose own plan has 3+ steps, when the user gives several tasks at once, or says "run these in parallel", "split this into lanes", "work faster" or "save tokens".
---

# Parallel lanes

One long session re-reads its whole history on every step. Short fresh sessions avoid that. Running them side by
side saves time. It does not make the work free: several lanes use up the usage limit faster in the same hour.

Map every job with 3 or more steps. Skip the split for small steps, or when every step edits the same file.

## 1. Map (cheaply)
Number the steps. For each: what "done" looks like, how to test it, and which other step it needs.
Read only enough to split the work; deep reading belongs to the lane. Show the user the map in a few lines.

## 2. Start the independent lanes together
- Claude desktop app: one fresh session per task, all started in one message, when the user wants sessions they
  can open and steer. Otherwise use subagents.
- Start about 2 or 3 at once. Fewer on a smaller plan or a weak laptop.
- Lanes that edit code get their own git worktree and branch. Two lanes never edit the same file.
- Cheaper model for browsing, lookups and checks. Strongest model for planning, hard bugs, design and taste.

## 3. Brief each lane (it knows nothing else)
- Goal, and why
- Exact files and notes to read first
- Numbered steps
- Do NOT list: send, post, publish, deploy, buy, delete, sign in (unless the user approved that exact thing)
- Done = a named result file or branch, plus how it was checked
- End with a summary of a few lines
- If it has 3 or more steps: "use parallel-lanes, section Lanes inside a lane"

## Lanes inside a lane
A lane with 3+ steps of its own splits once more, after its first reading step and before it changes anything.
- **Map first:** next to each step, the files it changes and the step it waits on. Not sure? Keep them in order.
- **Split only when it pays:** the side chain shares no files, needs no result from the current step, and is big
  (about 10+ tool calls). Every helper has to read its way in, so small steps stay in the lane.
- **Helpers, not more chats:** a cheaper subagent for read-only work (bug hunts, research, checks) that returns a
  short list; a subagent or second coding agent in its own git worktree for self-contained changes.
- **Limits:** at most 2 helpers per lane, one level deep (helpers start no helpers).
- **Safe:** one writer per file. Commit before cutting a helper's worktree and check it starts from the lane's
  latest commit. Only the lane merges, commits to its branch, pushes and builds packages. Helpers never push,
  deploy, send, buy or sign in.
- **Last, alone:** merge the helpers in, run one combined test and a secret scan, then commit, push or package.
- **Report:** what ran side by side and what each helper returned, or why there was no split.

Example, fixing bugs before a handover: read the reports first. Fix wrong text then the listed bugs in the lane
(same files). At the same time one helper adds missing fonts and a read-only helper hunts for more bugs. The lane
fixes what the hunt finds, then tests, commits and packages.

## 4. Dependent steps
Mark them "waits on <lane>". When that lane reports and its result checks out, start the next step as a NEW
session with the result file's path in the brief.

## 5. Lead stays thin
The main chat plans, starts, checks and merges. It does not redo a lane's work or keep polling. A new request
mid-run becomes one more lane. Stop only processes your own lane started; never kill programs by name.

## 6. Close
Check each result yourself before calling it done. Give one short status: done, failed, not verified, and what
needs the user. If a lane learned something reusable, update the matching skill (new rules only).
