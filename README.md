# 2-Minute Wins

![2-Minute Wins banner](brand/banner.png)

An automated page that makes one AI-generated short video a week.

**Niche:** tiny habits that take two minutes or less, for people whose to-do list keeps growing.
**Page identity:** flat bright colours, a stopwatch with a tick, one narrator, captions in a dark box. The art is in [brand/](brand).
**Every video:** a hook, one idea, concrete examples, a payoff, then a question to the viewer.

## Videos

| Video | Length | How it was made |
| --- | --- | --- |
| [The two-minute rule](output/two-minute-rule.mp4) | 20 s | Made with Claude Code while building the pipeline |
| [Plan tomorrow tonight](output/plan-tomorrow-tonight.mp4) | 23 s | Made by the one command below, in 7.4 minutes with no manual steps |

## Make a video with one command

```powershell
npm run make -- "Why you should plan tomorrow tonight"
```

This goes from the topic to a finished MP4 in `output/`: script, voiceover, captions, animation and render. It does not post. Leave the topic out to use the next one in the list, and add `--post` to post it too. It runs through Claude Code, so finish the setup below first.

## Weekly schedule

1. Add topics to [WEEKLY-VIDEOS.md](WEEKLY-VIDEOS.md), which also holds the settings.
2. Every Monday a Claude scheduled task follows [automation/weekly-video.md](automation/weekly-video.md): script, ElevenLabs voiceover, WhisperX word timings, Remotion animation, render, then posting through Postiz.
3. Finished videos land in `output/`.

`automation/weekly-video.md` is a copy for reference. The live task is edited in the Claude app.

## Setup on a new computer

Needs Node.js 22.19+, Python 3.12 and FFmpeg. `scripts/finish.mjs` expects FFmpeg installed on Windows with `winget install Gyan.FFmpeg`.

```powershell
npm install
python -m venv .venv
.venv\Scripts\pip install whisperx auto-editor
```

Connect the ElevenLabs and Postiz MCP servers in Claude Code, then copy `.env.example` to `.env` and add your Postiz API key (only needed for posting). `.env` is ignored by Git. ElevenLabs uses a browser login, so it needs no key.

## Commands

| Command | What it does |
| --- | --- |
| `npm run make -- "topic"` | Topic to finished video |
| `npm run dev` | Preview videos in Remotion Studio |
| `.venv/Scripts/python scripts/transcribe.py <audio> <json>` | Word-by-word captions |
| `node scripts/finish.mjs <CompositionId> <slug>` | Render, fix loudness, save check frames |
| `node scripts/upload.mjs <mp4>` | Upload to the Postiz library (does not post) |

Remotion is free for individuals and teams of up to 3. Larger companies need a [licence](https://www.remotion.dev/license).
