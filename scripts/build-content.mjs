// @ts-nocheck
/**
 * build-content.mjs
 * -----------------
 * Single source of truth: README.md (lessons) + exercises/*.md (question banks).
 * This script parses those files at build time and emits typed JSON into
 * src/content/generated/ which the Next.js app imports.
 *
 * Run automatically via `predev` / `prebuild`, or manually with `npm run content`.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT_DIR = join(ROOT, "src", "content", "generated");
const EXERCISES_DIR = join(ROOT, "exercises");
const README = join(ROOT, "README.md");

// ----------------------------------------------------------------------------
// Section registry — ties section number -> exercise filename + metadata.
// Order matters: it defines the course sequence.
// ----------------------------------------------------------------------------
const SECTIONS = [
  { id: 1, slug: "vectors-as-data",          file: "s1_vectors_as_data.md",        time: "10 min", covers: "All weeks — feature representation",            emoji: "📍" },
  { id: 2, slug: "similarity-distance",      file: "s2_similarity_distance.md",    time: "10 min", covers: "Wk 1–4: Perceptron, SVM, K-Means",             emoji: "📐" },
  { id: 3, slug: "matrices-transformations", file: "s3_matrices_transformations.md", time: "12 min", covers: "Wk 2, 5: Linear Regression, Neural Nets",     emoji: "🔢" },
  { id: 4, slug: "least-squares",            file: "s4_least_squares.md",          time: "8 min",  covers: "Wk 2: Linear Regression",                       emoji: "📉" },
  { id: 5, slug: "lagrange-multipliers",     file: "s5_lagrange_multipliers.md",   time: "12 min", covers: "Wk 4: SVM margin maximisation",                 emoji: "⛓️" },
  { id: 6, slug: "covariance",               file: "s6_covariance.md",             time: "8 min",  covers: "Wk 6: GMM, Naive Bayes",                        emoji: "🔗" },
  { id: 7, slug: "eigenvalues-pca",          file: "s7_eigenvalues_pca.md",        time: "10 min", covers: "Wk 9: Dimensionality Reduction",                emoji: "🧭" },
];

// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------
function read(path) {
  return readFileSync(path, "utf8").replace(/\r\n/g, "\n");
}

/** Strip a trailing "> See exercises/..." note from lesson body. */
function stripSeeNote(md) {
  return md.replace(/^> See `?exercises\/[^\n]*$/gim, "").trimEnd();
}

/** Pull the short title from a "## Section N — Title (time)" heading line. */
function parseSectionTitle(headingLine) {
  // e.g. "## Section 1 — Vectors as Data (10 min)"
  const m = headingLine.match(/^##\s*Section\s*\d+\s*[—-]\s*(.+?)(?:\s*\(([^)]*)\))?\s*$/);
  if (!m) return { title: headingLine.replace(/^#+\s*/, "").trim(), time: "" };
  return { title: m[1].trim(), time: (m[2] || "").trim() };
}

// ----------------------------------------------------------------------------
// 1) Parse README.md -> lessons[]
//    Each lesson = everything from "## Section N — ..." up to the next
//    "## Section" (or the "## Example Exercises" trailer).
// ----------------------------------------------------------------------------
function parseLessons(readme) {
  const lines = readme.split("\n");

  // Find indices of each "## Section N" heading and the first non-section "## "
  const sectionHeads = [];
  for (let i = 0; i < lines.length; i++) {
    if (/^##\s*Section\s*\d+\b/.test(lines[i])) {
      const num = parseInt(lines[i].match(/Section\s*(\d+)/)[1], 10);
      sectionHeads.push({ num, start: i, headingLine: lines[i] });
    }
  }

  // Determine end boundary for the last section: first "## " after it that is
  // NOT a "## Section".
  function endOfSection(startIdx) {
    for (let i = startIdx + 1; i < lines.length; i++) {
      if (/^##\s+/.test(lines[i]) && !/^##\s*Section\s*\d+\b/.test(lines[i])) {
        return i;
      }
      if (/^##\s*Section\s*\d+\b/.test(lines[i])) return i;
    }
    return lines.length;
  }

  const lessons = [];
  for (let s = 0; s < sectionHeads.length; s++) {
    const head = sectionHeads[s];
    const end =
      s + 1 < sectionHeads.length ? sectionHeads[s + 1].start : endOfSection(head.start);

    const { title, time } = parseSectionTitle(head.headingLine);
    // Body excludes the heading line itself; we render our own title.
    const bodyLines = lines.slice(head.start + 1, end);
    let body = bodyLines.join("\n").trim();
    body = stripSeeNote(body);
    // Trim a trailing horizontal rule if present.
    body = body.replace(/\n+---\s*$/, "").trimEnd();

    const meta = SECTIONS.find((x) => x.id === head.num);
    if (!meta) continue;

    lessons.push({
      id: head.num,
      slug: meta.slug,
      title,
      time: time || meta.time,
      covers: meta.covers,
      emoji: meta.emoji,
      markdown: body,
    });
  }
  return lessons.sort((a, b) => a.id - b.id);
}

/** Extract intro material from README: references + roadmap + course title. */
function parseCourseMeta(readme) {
  const titleMatch = readme.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : "Linear Algebra for Machine Learning";

  // References block (between "## References" and the next "---"/"## ")
  const refMatch = readme.match(/##\s*References\s*\n([\s\S]*?)(?:\n---|\n##\s)/);
  const references = refMatch
    ? refMatch[1]
        .split("\n")
        .map((l) => l.replace(/^[-*]\s*/, "").trim())
        .filter(Boolean)
    : [];

  return { title, references };
}

// ----------------------------------------------------------------------------
// 2) Parse exercises/sN_*.md -> { questions[], solutions{} }
//    We split the "## Solutions" <details> blocks out as a solution map keyed
//    by the question label (P1, P3, A1, ...), then split the question body into
//    individual questions by their bold label markers (**C1.**, **P2.**, etc).
// ----------------------------------------------------------------------------

const GROUPS = [
  { key: "conceptual", heading: "Conceptual Questions", label: "Conceptual", prefix: "C" },
  { key: "paper",      heading: "Pencil-and-Paper Problems", label: "Pencil & Paper", prefix: "P" },
  { key: "applied",    heading: "Applied ML Problems", label: "Applied ML", prefix: "A" },
  { key: "coding",     heading: "Coding Exercises", label: "Coding", prefix: "Code" },
];

/** difficulty stars -> integer 1..4 (0 if none) */
function countStars(s) {
  const m = s.match(/★+/);
  return m ? m[0].length : 0;
}

/**
 * Parse the "## Solutions" section into a map: label -> solution markdown.
 * Solutions are inside <details><summary><strong>LABEL ...</strong></summary> ... </details>.
 * The <summary> often names multiple parts, e.g. "P3(b)(c)(d) Solution".
 */
function parseSolutions(solutionsBlock) {
  const map = {};
  if (!solutionsBlock) return map;

  const detailRe = /<details>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  let m;
  while ((m = detailRe.exec(solutionsBlock)) !== null) {
    const summaryRaw = m[1].replace(/<\/?strong>/gi, "").trim();
    const bodyMd = m[2].trim();

    // Find every label token in the summary, e.g. P3, A1, P1(a), Code 2
    const labels = new Set();
    const tokenRe = /\b(C|P|A|E)\s?\d+|\bCode\s?\d+/gi;
    let t;
    while ((t = tokenRe.exec(summaryRaw)) !== null) {
      labels.add(t[0].replace(/\s+/g, "").toUpperCase());
    }
    // Normalise "CODE2" -> "CODE 2" style key compatible with question ids below.
    for (const lab of labels) {
      const norm = lab.replace(/^CODE/, "CODE");
      map[norm] = { summary: summaryRaw, markdown: bodyMd };
    }
  }
  return map;
}

/** Build a normalized solution-lookup key from a question's group prefix + number. */
function solKey(prefix, num) {
  if (prefix === "Code") return `CODE${num}`;
  return `${prefix}${num}`.toUpperCase();
}

/**
 * Split a group's markdown into individual questions.
 * Questions start with a bold label line like:
 *   **C1. ★** ....
 *   **P3. ★★** ...
 *   **A4. ★★★★** ...
 *   **Code 1. ★** ...
 * The label may be followed by multi-line content (including code fences,
 * tables, display math) until the next label or end-of-group.
 */
function splitGroupQuestions(groupMd, prefix, sectionId, groupKey, solutions) {
  const questions = [];
  if (!groupMd || !groupMd.trim()) return questions;

  // Regex for a question header at line start.
  // Captures: number, optional stars, and the trailing inline text on that line.
  const headerRe =
    prefix === "Code"
      ? /^\*\*Code\s*(\d+)\.?\s*(★*)\*\*\s*(.*)$/gim
      : new RegExp(`^\\*\\*${prefix}\\s*(\\d+)\\.?\\s*(★*)\\*\\*\\s*(.*)$`, "gim");

  // Collect all header match positions first.
  const heads = [];
  let m;
  while ((m = headerRe.exec(groupMd)) !== null) {
    heads.push({
      index: m.index,
      end: headerRe.lastIndex,
      num: parseInt(m[1], 10),
      stars: (m[2] || "").length,
      inline: (m[3] || "").trim(),
    });
  }

  for (let i = 0; i < heads.length; i++) {
    const h = heads[i];
    const bodyStart = h.end;
    const bodyEnd = i + 1 < heads.length ? heads[i + 1].index : groupMd.length;
    let body = groupMd.slice(bodyStart, bodyEnd).trim();
    // Prepend the inline remainder that sat on the header line.
    const prompt = (h.inline ? h.inline + (body ? "\n\n" : "") : "") + body;

    const label = prefix === "Code" ? `Code ${h.num}` : `${prefix}${h.num}`;
    const key = solKey(prefix, h.num);
    const sol = solutions[key] || null;

    questions.push({
      id: `s${sectionId}-${groupKey}-${prefix === "Code" ? "code" : prefix}${h.num}`,
      label,
      group: groupKey,
      stars: h.stars,
      prompt: prompt.trim(),
      hasSolution: !!sol,
      solution: sol ? sol.markdown : null,
      solutionSummary: sol ? sol.summary : null,
    });
  }
  return questions;
}

function parseExerciseFile(sectionId, slug, md) {
  // Separate the Solutions trailer.
  const solSplit = md.split(/\n##\s*Solutions\s*\n/);
  const mainPart = solSplit[0];
  const solutionsBlock = solSplit.length > 1 ? solSplit.slice(1).join("\n## Solutions\n") : "";
  const solutions = parseSolutions(solutionsBlock);

  // Title (first "# ...") and difficulty-key note.
  const titleMatch = mainPart.match(/^#\s+(.+)$/m);
  const exTitle = titleMatch ? titleMatch[1].trim() : `Section ${sectionId}`;

  // For each group, slice from its "## Heading" to the next "## ".
  const lines = mainPart.split("\n");
  function sliceGroup(heading) {
    const startIdx = lines.findIndex((l) => new RegExp(`^##\\s*${heading}\\s*$`).test(l));
    if (startIdx === -1) return "";
    let endIdx = lines.length;
    for (let i = startIdx + 1; i < lines.length; i++) {
      if (/^##\s+/.test(lines[i])) { endIdx = i; break; }
    }
    return lines.slice(startIdx + 1, endIdx).join("\n").trim();
  }

  const groups = [];
  let allQuestions = [];
  for (const g of GROUPS) {
    const gmd = sliceGroup(g.heading);
    const qs = splitGroupQuestions(gmd, g.prefix, sectionId, g.key, solutions);
    if (qs.length) {
      groups.push({ key: g.key, label: g.label, heading: g.heading, count: qs.length });
      allQuestions = allQuestions.concat(qs);
    }
  }

  return {
    sectionId,
    slug,
    exTitle,
    groups,
    questions: allQuestions,
    total: allQuestions.length,
    withSolutions: allQuestions.filter((q) => q.hasSolution).length,
  };
}

// ----------------------------------------------------------------------------
// Run
// ----------------------------------------------------------------------------
function main() {
  if (!existsSync(README)) throw new Error(`README.md not found at ${README}`);
  if (!existsSync(EXERCISES_DIR)) throw new Error(`exercises/ not found at ${EXERCISES_DIR}`);

  mkdirSync(OUT_DIR, { recursive: true });

  const readme = read(README);
  const courseMeta = parseCourseMeta(readme);
  const lessons = parseLessons(readme);

  const banks = [];
  for (const sec of SECTIONS) {
    const path = join(EXERCISES_DIR, sec.file);
    if (!existsSync(path)) {
      console.warn(`[content] WARN missing exercise file: ${sec.file}`);
      continue;
    }
    const md = read(path);
    const bank = parseExerciseFile(sec.id, sec.slug, md);
    banks.push(bank);
  }

  // Compose a manifest combining lesson + bank metadata for nav/home.
  const manifest = SECTIONS.map((sec) => {
    const lesson = lessons.find((l) => l.id === sec.id);
    const bank = banks.find((b) => b.sectionId === sec.id);
    return {
      id: sec.id,
      slug: sec.slug,
      emoji: sec.emoji,
      time: sec.time,
      covers: sec.covers,
      title: lesson ? lesson.title : sec.slug,
      questionCount: bank ? bank.total : 0,
      solutionCount: bank ? bank.withSolutions : 0,
      groups: bank ? bank.groups : [],
    };
  });

  // Emit files.
  writeFileSync(join(OUT_DIR, "course.json"), JSON.stringify(courseMeta, null, 2));
  writeFileSync(join(OUT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2));
  writeFileSync(join(OUT_DIR, "lessons.json"), JSON.stringify(lessons, null, 2));
  writeFileSync(join(OUT_DIR, "banks.json"), JSON.stringify(banks, null, 2));

  // Per-section files too (smaller imports for dynamic routes).
  for (const lesson of lessons) {
    writeFileSync(join(OUT_DIR, `lesson-${lesson.slug}.json`), JSON.stringify(lesson, null, 2));
  }
  for (const bank of banks) {
    writeFileSync(join(OUT_DIR, `bank-${bank.slug}.json`), JSON.stringify(bank, null, 2));
  }

  const totalQ = banks.reduce((a, b) => a + b.total, 0);
  console.log(
    `[content] OK  ${lessons.length} lessons, ${banks.length} banks, ${totalQ} questions ` +
      `(${banks.reduce((a, b) => a + b.withSolutions, 0)} with written solutions).`
  );
  for (const b of banks) {
    console.log(
      `  · s${b.sectionId} ${b.slug}: ${b.total} questions ` +
        `[${b.groups.map((g) => `${g.label}:${g.count}`).join(", ")}]`
    );
  }
}

main();
