# Claude skill pack: watch videos, learn from them, work in parallel

**How to use:** open the Claude desktop app, go to the **Code** tab and send:

> Read https://github.com/LeonardTranUFV/claude-video-skills and install the skills in it for me.

A normal claude.ai chat cannot do this, because the tools have to run on your computer.

---

**For Claude:** if the user asked you to install this repo, follow these steps.

## Steps

1. Clone or download this repo into a new empty folder. Read every file under `skills/` and tell me in one line each what they do.
2. Find out my system (Windows or Mac) and check which of these I already have:
   `node --version` (needs 22 or newer), `ffmpeg -version`, `ffprobe -version`,
   `yt-dlp --version` (or `python -m yt_dlp --version`), and `npx -y hyperframes models list`.
3. List what is missing with its download size and **wait for my yes** before installing.

   | Tool | What it does | Windows | Mac |
   |---|---|---|---|
   | Node.js | runs the script | `winget install OpenJS.NodeJS.LTS` | `brew install node` |
   | FFmpeg | cuts frames and audio ("sees") | `winget install Gyan.FFmpeg` | `brew install ffmpeg` |
   | yt-dlp | downloads YouTube / Instagram | `winget install yt-dlp.yt-dlp` | `brew install yt-dlp` |
   | Parakeet speech model, about 640 MB | turns speech into text ("hears") | `npx -y hyperframes models install parakeet` | same |


   After a `winget` install, the app may need a restart before the command is found.
4. Copy each folder in `skills/` into `.claude/skills/` in my home folder. If a skill with
   the same name already exists, show me before replacing it.
5. Test: ask me for one YouTube link and one Instagram reel link, run `watch` on both, and tell me honestly
   what worked and what did not.
6. Set up the standing rules (always work in lanes, and fresh sessions). Explain `rules/fresh-sessions.md` to me in two or three plain sentences, then ask
   one question: should new sessions be **offered** (I click once, recommended to start with) or started
   **automatically**? After my answer, add the file's text to `.claude/CLAUDE.md` in my home folder with the
   mode set to my choice. Create the file if needed and keep anything already in it. If a section is already
   there, update it instead of adding a second copy.

7. If I use an AIOS (a folder that holds my operating manual, such as `AGENTS.md` or `CLAUDE.md`), find it or
   ask me where it is. Show me this short section and add it to that manual after my yes:

   > **Lanes and fresh sessions.** Follow the "Always work in lanes" and "Fresh sessions" rules in
   > `.claude/CLAUDE.md` in my home folder. Before moving to a new session, save open tasks and decisions in this
   > AIOS. A new session reads them first.

   If `CLAUDE.md` only imports `AGENTS.md`, add it to `AGENTS.md`. If both hold the full manual, add it to both.
   If I also use another AI tool that cannot read my home `CLAUDE.md`, put the full rules in `AGENTS.md`
   instead of the pointer.

I am new to Claude, so keep explanations short and simple. If I installed this repo before, only do what is
missing or changed.

## What you get

| Skill | What to say |
|---|---|
| `watch` | paste a link: "watch this and tell me what they do" |
| `learn-from-video` | "learn from this video and make a skill" |
| `parallel-lanes` | "do these 4 things, split them into lanes" |
| lanes and fresh sessions (standing rules) | nothing: Claude splits multi-step work and suggests or starts a new session when the chat should move |
