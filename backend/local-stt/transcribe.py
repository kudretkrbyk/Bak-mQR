import argparse
import json
import sys

from faster_whisper import WhisperModel


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("audio_path")
    parser.add_argument("--model", default="base")
    parser.add_argument("--language", default="tr")
    parser.add_argument("--device", default="cpu")
    parser.add_argument("--compute-type", default="int8")
    parser.add_argument("--beam-size", type=int, default=5)
    parser.add_argument("--vad-min-silence-ms", type=int, default=500)
    parser.add_argument("--initial-prompt", default="")
    args = parser.parse_args()

    model = WhisperModel(args.model, device=args.device, compute_type=args.compute_type)
    segments, _ = model.transcribe(
        args.audio_path,
        language=args.language,
        vad_filter=True,
        beam_size=args.beam_size,
        vad_parameters={"min_silence_duration_ms": args.vad_min_silence_ms},
        initial_prompt=args.initial_prompt or None,
    )
    transcript = " ".join(segment.text.strip() for segment in segments).strip()
    print(json.dumps({"transcript": transcript}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)