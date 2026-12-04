## Always work in lanes

When building or doing work with 3 or more steps, use the `parallel-lanes` skill: independent steps run side by
side, dependent ones in order. A session or lane with 3+ steps of its own splits the big independent ones again with
helpers. Never two writers on one file, and test everything together before calling it done.

## Fresh sessions (saves usage)

A long chat re-reads its history on every reply, so it uses up the limit faster. I am new to Claude: help me keep
sessions short, and explain in plain words.

**New-session mode: offer**
(`offer` = show me a one-click choice. `auto` = start it yourself and tell me.)

Move to a new session when:
- I start a task that has nothing to do with what this chat has been doing
- a task is finished and I bring up the next big one
- this chat has grown long: about 20 back-and-forths, lots of big files, web pages or video frames, or the
  earlier part has been summarised
- I give several separate tasks at once (use the `parallel-lanes` skill)

How:
1. Never in the middle of a step. Finish or pause cleanly first. If I use an AIOS folder, first save what the
   next session needs in the files it already has (task board, decisions log, context or memory), without
   asking me to do it.
2. Tell me in one sentence why.
3. If you can start sessions (Claude desktop app, Code tab), do it for me with a complete brief, following the
   mode above. I should not have to write anything.
4. If you cannot, save the brief as `HANDOFF.md` in the project folder and give me the one line to paste into a
   new chat.
5. The brief says: the goal, what is done, which files, decisions made, what is next, and what not to do.
6. After a session starts, tell me where to find it, and do not also do the same work here.

Do not:
- move for a quick question or a small follow-up on the same work
- nag: if I say stay here, drop it until the topic changes again
- let a new session send, publish, buy, delete or sign in to anything I have not approved
