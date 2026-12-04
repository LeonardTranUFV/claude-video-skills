---
name: parallel-lanes
description: Run a big or multi-part job faster and with less wasted context - map which steps depend on each other, run the independent ones at the same time in separate fresh sessions or subagents, and start each dependent step fresh when the one it needs is done. Use when the user gives several tasks at once, a job likely to take more than about 30 minutes, or says "run these in parallel", "split this into lanes", "work faster" or "save tokens".
---

# Parallel lanes

One long session re-reads its whole history on every step. Short fresh sessions avoid that. Running them side by
side saves time. It does not make the work free: several lanes use up the usage limit faster in the same hour.

Skip lanes for small jobs, or when every step edits the same file.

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

## 4. Dependent steps
Mark them "waits on <lane>". When that lane reports and its result checks out, start the next step as a NEW
session with the result file's path in the brief.

## 5. Lead stays thin
The main chat plans, starts, checks and merges. It does not redo a lane's work or keep polling. A new request
mid-run becomes one more lane. Stop only processes your own lane started; never kill programs by name.

## 6. Close
Check each result yourself before calling it done. Give one short status: done, failed, not verified, and what
needs the user. If a lane learned something reusable, update the matching skill (new rules only).
