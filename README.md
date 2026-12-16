# Video studio

Makes one short vertical video a week from a list of topics, then posts it.

## How it works

1. Add topics to [WEEKLY-VIDEOS.md](WEEKLY-VIDEOS.md), which also holds the settings.
2. Every Monday a Claude scheduled task follows [automation/weekly-video.md](automation/weekly-video.md): script, ElevenLabs voiceover, WhisperX word timings, Remotion animation, render, then posting through Postiz.
3. Finished videos land in `out/weekly/` (not committed).

`automation/weekly-video.md` is a copy for reference. The live task is edited in the Claude app.

## Setup on a new computer

Needs Node.js 22.19+, Python 3.12 and FFmpeg. `scripts/finish.mjs` expects FFmpeg installed on Windows with `winget install Gyan.FFmpeg`.

```powershell
npm install
python -m venv .venv
.venv\Scripts\pip install whisperx auto-editor
```

Connect the ElevenLabs and Postiz MCP servers in Claude Code, and set a `POSTIZ_API_KEY` user environment variable. Never commit keys.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Preview videos in Remotion Studio |
| `.venv/Scripts/python scripts/transcribe.py <audio> <json>` | Word-by-word captions |
| `node scripts/finish.mjs <CompositionId> <slug>` | Render, fix loudness, save check frames |
| `node scripts/upload.mjs <mp4>` | Upload to the Postiz library (does not post) |

Remotion is free for individuals and teams of up to 3. Larger companies need a [licence](https://www.remotion.dev/license).
