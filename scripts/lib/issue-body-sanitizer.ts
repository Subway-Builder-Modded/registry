/**
 * Issue-form body sanitizer.
 *
 * GitHub issue forms render each field as an `### <label>` heading, and the
 * downstream parser (stefanbuck/github-issue-parser) treats EVERY h3 line as a
 * field boundary. An `### ...` line inside a free-text field value therefore
 * truncates that field and silently drops everything up to the next known
 * heading (see daegu-4, #11151: `### TAE · v0.3.1` inside the description
 * reduced it to `# Daegu`).
 *
 * The fix is lossless: before parsing, demote any h3 line whose title is NOT
 * one of the template's field labels to an h4 (`#### ...`). Known field
 * headings are left untouched, so parsing is unchanged for well-formed bodies.
 *
 * The parser also reads any paragraph starting with `- [` as a checkbox list,
 * turning a free-text field into a nested array (us-generic, #16616:
 * `- [BETA only feature] ...`). Outside checkbox fields, such a line gets a
 * second space after the dash, which renders identically in markdown.
 */

import YAML from "yaml";

const H3_LINE = /^###(?!#)[ \t]*(.*?)[ \t]*$/;

function collectFieldLabels(node: unknown, labels: Set<string>): void {
  if (Array.isArray(node)) {
    for (const item of node) collectFieldLabels(item, labels);
    return;
  }
  if (node === null || typeof node !== "object") return;
  const attributes = (node as Record<string, unknown>).attributes;
  if (attributes !== null && typeof attributes === "object") {
    const label = (attributes as Record<string, unknown>).label;
    if (typeof label === "string" && label.trim() !== "") labels.add(label.trim());
  }
  for (const value of Object.values(node)) collectFieldLabels(value, labels);
}

/**
 * Extracts the field labels (`attributes.label`, the text GitHub renders as each
 * field's `### ` heading) from an issue-template YAML. Parsed as YAML, not
 * scanned line by line: the generated templates fold long double-quoted labels
 * across lines (generate-map-templates.ts, lineWidth 92), and a missed label
 * demotes a real field heading and merges its answer into the previous field.
 */
export function extractTemplateLabels(templateYaml: string): Set<string> {
  const labels = new Set<string>();
  collectFieldLabels(YAML.parse(templateYaml), labels);
  return labels;
}

export interface SanitizedIssueBody {
  body: string;
  /** Titles of the h3 lines that were demoted to h4. */
  demoted: string[];
  /** Number of free-text `- [` lines that would have parsed as checkboxes. */
  escaped: number;
}

/** Labels of the template's checkbox fields, whose `- [` lines must be kept. */
export function extractCheckboxLabels(templateYaml: string): Set<string> {
  const body = (YAML.parse(templateYaml) as { body?: unknown }).body;
  const labels = new Set<string>();
  if (!Array.isArray(body)) return labels;
  for (const field of body as Array<{ type?: string; attributes?: { label?: string } }>) {
    if (field.type === "checkboxes" && field.attributes?.label) {
      labels.add(field.attributes.label.trim());
    }
  }
  return labels;
}

/** True when the parser's blank-line split would start a paragraph at `index`. */
function startsParagraph(lines: readonly string[], index: number): boolean {
  for (let i = index - 1; i >= 0 && lines[i].trim() === ""; i--) {
    if (lines[i].replace(/\r$/, "") === "") return true;
  }
  return false;
}

/**
 * Demotes every `### <title>` line whose title is not a known field label to
 * `#### <title>`. Exact-label headings (the real field boundaries) and all
 * other content pass through byte-identical.
 */
export function sanitizeIssueBody(
  body: string,
  labels: ReadonlySet<string>,
  checkboxLabels: ReadonlySet<string> = new Set(),
): SanitizedIssueBody {
  const demoted: string[] = [];
  let escaped = 0;
  let inCheckboxField = false;
  const source = body.split("\n");
  const lines = source.map((line, index) => {
    const match = line.replace(/\r$/, "").match(H3_LINE);
    if (match) {
      if (labels.has(match[1])) {
        inCheckboxField = checkboxLabels.has(match[1]);
        return line;
      }
      demoted.push(match[1]);
      return `#${line}`;
    }
    if (!inCheckboxField && line.trimStart().startsWith("- [") && startsParagraph(source, index)) {
      escaped++;
      return line.replace("- [", "-  [");
    }
    return line;
  });
  return { body: lines.join("\n"), demoted, escaped };
}
