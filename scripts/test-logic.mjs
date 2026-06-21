// Standalone logic test for the quiz state machine + content integrity.
// Mirrors the pure logic in useProgress.ts / QuizEngine.tsx without React/DOM,
// then validates it against the REAL generated question banks.
import banks from "../src/content/generated/banks.json" with { type: "json" };

let pass = 0,
  fail = 0;
function assert(cond, msg) {
  if (cond) {
    pass++;
  } else {
    fail++;
    console.error("  ✗ FAIL:", msg);
  }
}

// --- replicate summarize() ---
function summarize(graded, total) {
  const answered = Object.keys(graded).length;
  const got = Object.values(graded).filter((g) => g === "got").length;
  const review = answered - got;
  return {
    answered,
    got,
    review,
    total,
    remaining: Math.max(0, total - answered),
    done: total > 0 && answered >= total,
    pct: total > 0 ? Math.round((answered / total) * 100) : 0,
  };
}

// --- replicate "advance to next ungraded" + "resume" logic ---
function firstUngraded(questions, graded) {
  return questions.findIndex((q) => !graded[q.id]);
}

console.log("1) Content integrity across all 7 banks");
const EXPECTED = {
  "vectors-as-data": 15,
  "similarity-distance": 16,
  "matrices-transformations": 15,
  "least-squares": 16,
  "lagrange-multipliers": 17,
  "covariance": 16,
  "eigenvalues-pca": 18,
};
let grandTotal = 0;
for (const b of banks) {
  assert(b.questions.length === b.total, `${b.slug}: questions array matches total`);
  assert(b.total === EXPECTED[b.slug], `${b.slug}: expected ${EXPECTED[b.slug]} got ${b.total}`);
  // every question has the required fields
  for (const q of b.questions) {
    assert(typeof q.id === "string" && q.id.length > 0, `${b.slug} ${q.label}: has id`);
    assert(typeof q.label === "string" && q.label.length > 0, `${b.slug}: has label`);
    assert(typeof q.prompt === "string" && q.prompt.trim().length > 0, `${b.slug} ${q.label}: non-empty prompt`);
    assert(["conceptual", "paper", "applied", "coding"].includes(q.group), `${b.slug} ${q.label}: valid group`);
    assert(q.stars >= 0 && q.stars <= 4, `${b.slug} ${q.label}: stars in range`);
    assert(q.hasSolution === (q.solution != null && q.solution.length > 0), `${b.slug} ${q.label}: hasSolution consistent`);
  }
  // ids unique within a bank
  const ids = new Set(b.questions.map((q) => q.id));
  assert(ids.size === b.questions.length, `${b.slug}: question ids unique`);
  grandTotal += b.total;
}
assert(grandTotal === 113, `grand total questions == 113 (got ${grandTotal})`);

console.log("2) Quiz state machine — exhaust the full set");
{
  const b = banks.find((x) => x.slug === "vectors-as-data");
  const qs = b.questions;
  let graded = {};
  // resume on fresh = start at 0
  assert(firstUngraded(qs, graded) === 0, "fresh quiz resumes at index 0");
  // grade them all in order, simulating the engine's auto-advance
  let steps = 0;
  while (true) {
    const i = firstUngraded(qs, graded);
    if (i === -1) break;
    graded[qs[i].id] = i % 3 === 0 ? "review" : "got";
    steps++;
    if (steps > 1000) { assert(false, "infinite loop guard"); break; }
  }
  const s = summarize(graded, b.total);
  assert(steps === b.total, `graded exactly ${b.total} questions (took ${steps} steps)`);
  assert(s.done === true, "quiz reports done after all graded");
  assert(s.answered === b.total, "answered == total");
  assert(s.got + s.review === b.total, "got + review == total");
  assert(s.remaining === 0, "no remaining");
  assert(s.pct === 100, "pct == 100");
}

console.log("3) Resume mid-way jumps to first ungraded (not index 0)");
{
  const b = banks.find((x) => x.slug === "least-squares");
  const qs = b.questions;
  const graded = {};
  // grade first 5
  for (let i = 0; i < 5; i++) graded[qs[i].id] = "got";
  assert(firstUngraded(qs, graded) === 5, "resumes at first ungraded (index 5)");
  const s = summarize(graded, b.total);
  assert(s.remaining === b.total - 5, "remaining reflects ungraded count");
  assert(s.done === false, "not done with 5/16");
}

console.log("4) Re-grading a question changes tally but not count");
{
  const graded = { a: "got", b: "review", c: "got" };
  let s = summarize(graded, 3);
  assert(s.got === 2 && s.review === 1, "initial tally 2 got / 1 review");
  graded.b = "got"; // change review -> got
  s = summarize(graded, 3);
  assert(s.got === 3 && s.review === 0, "after re-grade 3 got / 0 review");
  assert(s.answered === 3, "answered unchanged after re-grade");
}

console.log("5) Each bank has at least the 4 question groups represented");
for (const b of banks) {
  const groups = new Set(b.questions.map((q) => q.group));
  assert(groups.has("conceptual"), `${b.slug}: has conceptual`);
  assert(groups.has("paper"), `${b.slug}: has paper`);
  assert(groups.has("applied"), `${b.slug}: has applied`);
  assert(groups.has("coding"), `${b.slug}: has coding`);
}

console.log("");
console.log(`RESULT: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
