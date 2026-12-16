"""Transcribe audio with WhisperX and write word-level captions as Remotion Caption JSON.

Usage: .venv/Scripts/python scripts/transcribe.py public/voiceover.mp3 src/captions.json
"""
import json
import sys

import whisperx

audio_path, out_path = sys.argv[1], sys.argv[2]
device = "cpu"

audio = whisperx.load_audio(audio_path)
model = whisperx.load_model("small.en", device, compute_type="int8", language="en")
result = model.transcribe(audio, batch_size=4)
align_model, metadata = whisperx.load_align_model(language_code="en", device=device)
aligned = whisperx.align(result["segments"], align_model, metadata, audio, device)

captions = []
for word in aligned["word_segments"]:
    if "start" not in word:
        # Words without alignable characters (e.g. bare digits) have no timing: join to the previous one.
        if captions:
            captions[-1]["text"] += " " + word["word"]
        continue
    start, end = round(word["start"] * 1000), round(word["end"] * 1000)
    captions.append({
        "text": " " + word["word"],
        "startMs": start,
        "endMs": end,
        "timestampMs": (start + end) // 2,
        "confidence": round(float(word.get("score", 0)), 3),
    })

# Start a new caption after punctuation so phrases never run across sentences.
for c in captions:
    if c["text"][-1] in ".,?!:;":
        c["pageBreakAfter"] = True

with open(out_path, "w", encoding="utf-8") as f:
    json.dump(captions, f, indent=2, ensure_ascii=False)
print(f"{len(captions)} words -> {out_path}")
for c in captions:
    print(f"{c['startMs']:>6} {c['endMs']:>6} {c['text']}")
