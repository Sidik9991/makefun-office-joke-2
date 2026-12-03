// One-line office joke entry — make.fun "One-Line Office Joke Laugh-Off"
// Picks the best of 9 candidate lines by scoring each 0-2 on the judge brief's
// criteria (in the brief's own order), writes the winner to /output/entry.txt,
// then re-reads and validates the gate (1-200 chars, one line, non-blank).
// All lines written fresh in this session. None reuses the sibling entry's
// lines from the 24-hour sprint ("per my last email" will; HR resignation;
// performance review; fire drill; Slack status; out-of-office; calendar
// waiting list; pizza party; office plant; team builds a case for WFH) or
// any house reference text from the kit. No printer, Monday, or
// "meeting could have been an email" punchline anywhere in the set.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Judge brief criteria, in order. Weights follow the brief's priority:
// (1) one-line office joke centred on meeting/manager/deadline/cubicle/
// commute — the gate; (2) earns a real laugh on first read — heaviest;
// (3) fresh twist, not recycled; (4) one tight line, every word works;
// (5) lands for anyone who has sat in an open-plan office this year.
const WEIGHTS = { centre: 3, funny: 3, fresh: 2, tight: 2, lands: 1 };

type Cand = { id: string; text: string; centre: number; funny: number; fresh: number; tight: number; lands: number; note: string };

const CANDIDATES: Cand[] = [
  { id: "A", text: "My calendar finally has a free slot, so I booked a meeting to celebrate it.", centre: 2, funny: 2, fresh: 1, tight: 2, lands: 2,
    note: "Self-defeating turn (free slot -> fill it with a meeting), but the 'free slot' irony is a known shape; loses freshness." },
  { id: "D", text: "My manager calls it a quick sync; my calendar calls it the rest of my day.", centre: 2, funny: 2, fresh: 2, tight: 1, lands: 2,
    note: "Manager at the centre, 'quick sync' is fresh framing; two-clause structure costs tightness (criterion 4)." },
  { id: "I", text: "My deadline moved so often I put it on my calendar as a recurring event.", centre: 2, funny: 2, fresh: 2, tight: 2, lands: 2,
    note: "Deadline at the centre (criterion 1 names it); moving deadline escalated to a recurring event is a clean, flat turn." },
  { id: "K", text: "I asked for a standing desk and got a standing meeting instead.", centre: 2, funny: 2, fresh: 2, tight: 2, lands: 2,
    note: "Standing-desk / standing-meeting wordplay, one sentence, shortest of the set; the turn lands in the last two words." },
  { id: "M", text: "The only deadline we never miss is the one for booking annual leave.", centre: 2, funny: 1, fresh: 1, tight: 2, lands: 2,
    note: "Relatable irony, but states the complaint rather than landing a punchline; weak payoff (criterion 2)." },
  { id: "N", text: "I joined the meeting from the car park and still got asked to turn my camera on.", centre: 2, funny: 2, fresh: 2, tight: 1, lands: 2,
    note: "Most specific modern detail (camera on, from the car park); two beats make it the loosest line of the set." },
  // --- Second pass: 3 challengers re-judged against the same brief. ---
  { id: "S1", text: "I told my manager I need a mental health day and he scheduled it for Q3.", centre: 2, funny: 2, fresh: 2, tight: 2, lands: 2,
    note: "Ties the leaders on points (22): manager at the centre, Q3 scheduling of a rest day is a fresh dark turn. Loses the tie-break — 72 chars vs K's 63." },
  { id: "S2", text: "I finally reached inbox zero; it was my last day.", centre: 1, funny: 2, fresh: 2, tight: 2, lands: 2,
    note: "Shortest line of the set (49 chars) and a clean last-word turn, but the inbox is not one of the brief's five centres (criterion 1), so it scores 1 there." },
  { id: "S3", text: "Our team offsite is in the office next door, so nobody has to pretend to travel.", centre: 2, funny: 1, fresh: 2, tight: 1, lands: 2,
    note: "Dry offsite irony, but the payoff is mild and the line is long; loses on criteria 2 and 4." },
];

function score(c: Cand): number {
  return c.centre * WEIGHTS.centre + c.funny * WEIGHTS.funny + c.fresh * WEIGHTS.fresh + c.tight * WEIGHTS.tight + c.lands * WEIGHTS.lands;
}

// Shrink-to-fit: never fail on content. A line over 200 chars is cut at the
// last space inside the limit; a blank line falls back to the shortest
// candidate. The program exits non-zero only on a real I/O failure.
function fit(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length === 0) {
    return [...CANDIDATES].sort((a, b) => a.text.length - b.text.length)[0].text;
  }
  if ([...flat].length <= 200) return flat;
  const cut = flat.slice(0, 200);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trim();
}

const ranked = [...CANDIDATES].sort((a, b) => score(b) - score(a) || a.text.length - b.text.length);
for (const c of ranked) {
  console.log(`${c.id} score=${score(c)} len=${[...c.text].length} :: ${c.text}  // ${c.note}`);
}
const winner = ranked[0];
console.log(`WINNER: ${winner.id} (${[...winner.text].length} chars)`);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", fit(winner.text), "utf8");

// Gate validation: re-read and confirm 1-200 chars, one line, non-blank.
const out = readFileSync("/output/entry.txt", "utf8");
const chars = [...out].length;
if (chars < 1 || chars > 200) throw new Error(`GATE FAIL: ${chars} chars (need 1-200)`);
if (out.trim().length === 0 || out.includes("\n")) throw new Error("GATE FAIL: blank or multi-line");
console.log(`GATE OK: ${chars} chars, one line, non-blank`);
