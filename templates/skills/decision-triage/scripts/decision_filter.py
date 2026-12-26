#!/usr/bin/env python3
"""Generic zero-output-token batch filter using Gemini Decisions API (gemini-decision-2).

Input JSONL format (one JSON object per line):
  {"id": "row-1", "text": "..."}

Rubric JSON format:
  {
    "question_key": {
      "type": "noul",
      "instructions": "Clear yes/no evaluation criterion."
    }
  }

Requirements:
  - Python venv with `google-genai>=3.8.0`
  - `GEMINI_API_KEY` set in environment
"""
import argparse
import concurrent.futures
import json
import os
import sys

DEFAULT_RUBRIC = {
    "priority_match": {
        "type": "noul",
        "instructions": "Does this item require priority attention or concrete action?",
    }
}


def score_item(client, item: dict, questions: dict) -> dict:
    resp = client.decisions.create(
        model="gemini-decision-2",
        input=str(item.get("text", "")),
        questions=questions,
    )
    scores = {}
    for qid, ans in (resp.answers or {}).items():
        scores[qid] = {
            "p_yes": round(float(getattr(ans, "noul", 0.0)), 4),
            "confidence": round(float(getattr(ans, "confidence", 0.0)), 4),
        }
    return {"id": item.get("id"), "scores": scores}


def main() -> int:
    parser = argparse.ArgumentParser(description="Zero-output-token batch filter via gemini-decision-2")
    parser.add_argument("--input", required=True, help="Path to JSONL file with {id, text} rows")
    parser.add_argument("--rubric", help="Path to rubric JSON file (defaults to a single priority_match question)")
    parser.add_argument("--threshold", type=float, default=0.70, help="Keep items where max p_yes >= threshold")
    parser.add_argument("--workers", type=int, default=8, help="Concurrent API workers")
    args = parser.parse_args()

    if not os.environ.get("GEMINI_API_KEY"):
        sys.stderr.write("Error: GEMINI_API_KEY is not set.\n")
        return 2

    try:
        from google import genai
    except ImportError:
        sys.stderr.write("Error: install google-genai>=3.8.0 in a dedicated virtual environment.\n")
        return 2

    questions = DEFAULT_RUBRIC
    if args.rubric:
        with open(args.rubric, "r", encoding="utf-8") as rf:
            questions = json.load(rf)

    client = genai.Client(http_options={"api_version": "v1beta"})

    with open(args.input, "r", encoding="utf-8") as f:
        items = [json.loads(line) for line in f if line.strip()]

    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = [pool.submit(score_item, client, it, questions) for it in items]
        for fut in concurrent.futures.as_completed(futs):
            res = fut.result()
            max_p = max((v["p_yes"] for v in res["scores"].values()), default=0.0)
            res["hot"] = max_p >= args.threshold
            results.append(res)

    results.sort(key=lambda r: max((v["p_yes"] for v in r["scores"].values()), default=0.0), reverse=True)
    hot = [r for r in results if r["hot"]]
    print(json.dumps({"total": len(results), "hot_count": len(hot), "hot": hot}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
