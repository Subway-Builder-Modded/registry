import test from "node:test";
import assert from "node:assert/strict";
import {
  applyDataQualityAnswers,
  buildCountryFloorContext,
  toCountryFloorPeer,
} from "../lib/data-quality-apply.js";
import { checkMapDataQuality } from "../lib/data-quality-check.js";
import type { DataQualityAnswers } from "../lib/data-quality.js";

const ID = "yukina-tw-tainan";

// TW pipeline answers — 0.57 raw / 0.65 weighted / high (doc §8).
const ANSWERS: DataQualityAnswers = {
  workplace_count: "physical_measured",
  workplace_granularity: "adm3",
  workplace_resolution: "exact_footprints",
  workplace_intensity: "fine_types_calibrated",
  resident_count: "working_age",
  resident_granularity: "adm4",
  resident_resolution: "mesh_125_or_adm5",
  resident_intensity: "measured_per_unit",
  od_metric: "structured_marginals",
  od_granularity: "adm3",
};

function selfReported(overrides: Record<string, unknown> = {}) {
  return {
    schema_version: 1,
    id: ID,
    answers: { ...ANSWERS },
    notes: "Submitted via the data-quality form.",
    provenance: {
      method: "self-reported",
      submitted_by: "author-login",
      reviewed_by: null,
      date: "2026-07-01",
    },
    ...overrides,
  };
}

const OPTIONS = { reviewer: "maintainer", date: "2026-07-23" };

test("confirms self-reported answers and derives the scored block", () => {
  const result = applyDataQualityAnswers(ID, selfReported(), OPTIONS);
  assert.equal(result.provenanceFlipped, true);
  assert.equal(result.answersFile.provenance.method, "reviewed");
  assert.equal(result.answersFile.provenance.reviewed_by, "maintainer");
  assert.equal(result.answersFile.provenance.date, "2026-07-23");
  // submitted_by attribution is preserved.
  assert.equal(result.answersFile.provenance.submitted_by, "author-login");
  assert.deepEqual(result.manifestBlock, {
    tier: "high",
    raw_score: 0.57,
    weighted_score: 0.65,
    rubric_version: 1,
    provenance: "reviewed",
  });
});

test("applied output passes the CI consistency check", () => {
  const result = applyDataQualityAnswers(ID, selfReported(), OPTIONS);
  const errors = checkMapDataQuality({
    id: ID,
    manifestDataQuality: result.manifestBlock,
    answersFile: result.answersFile,
  });
  assert.deepEqual(errors, []);
});

test("already-reviewed and backfill answers pass through unchanged", () => {
  const reviewed = selfReported({
    provenance: {
      method: "reviewed",
      submitted_by: "author-login",
      reviewed_by: "earlier-reviewer",
      date: "2026-07-10",
    },
  });
  const result = applyDataQualityAnswers(ID, reviewed, OPTIONS);
  assert.equal(result.provenanceFlipped, false);
  assert.equal(result.answersFile.provenance.reviewed_by, "earlier-reviewer");
  assert.equal(result.answersFile.provenance.date, "2026-07-10");

  const backfill = selfReported({
    provenance: {
      method: "backfill",
      submitted_by: "maintainer",
      reviewed_by: "maintainer",
      date: "2026-07-23",
    },
  });
  const backfillResult = applyDataQualityAnswers(ID, backfill, OPTIONS);
  assert.equal(backfillResult.manifestBlock.provenance, "backfill");
});

test("rejects a grain-carrying O/D metric with a null grain", () => {
  const file = selfReported({
    answers: { ...ANSWERS, od_granularity: null },
  });
  assert.throws(() => applyDataQualityAnswers(ID, file, OPTIONS), /set the grain/);
});

test("rejects id mismatches and invalid files", () => {
  assert.throws(
    () => applyDataQualityAnswers("some-other-map", selfReported(), OPTIONS),
    /must match the map directory/,
  );
  assert.throws(
    () => applyDataQualityAnswers(ID, { schema_version: 1 }, OPTIONS),
    /is invalid/,
  );
});

test("country floor context: no peers sets the floor", () => {
  const context = buildCountryFloorContext(
    { id: ID, country: "TW", tier: "high" },
    [],
  );
  assert.equal(context.floorViolation, false);
  assert.match(context.lines[0], /no other scored maps — this confirmation sets the floor/);
});

test("country floor context: meeting the floor lists peers best-first", () => {
  const context = buildCountryFloorContext(
    { id: ID, country: "TW", tier: "high" },
    [
      { id: "tw-low", tier: "low", weightedScore: 0.35 },
      { id: "tw-high", tier: "high", weightedScore: 0.65 },
      { id: "tw-high-2", tier: "high", weightedScore: 0.61 },
    ],
  );
  assert.equal(context.floorViolation, false);
  assert.deepEqual(context.lines, [
    "Country floor context (TW):",
    "  high (0.65)  tw-high",
    "  high (0.61)  tw-high-2",
    "  low (0.35)  tw-low",
    `${ID} (high) meets the TW floor (high, set by tw-high).`,
  ]);
});

test("country floor peer: counts scored same-country maps only", () => {
  const scored = { tier: "low", weighted_score: 0.41, raw_score: 0.2, rubric_version: 1, provenance: "reviewed" };
  assert.deepEqual(toCountryFloorPeer("muenchen", { country: "DE", data_quality: scored }, "DE"), {
    id: "muenchen",
    tier: "low",
    weightedScore: 0.41,
  });
  assert.equal(toCountryFloorPeer("vienna", { country: "AT", data_quality: scored }, "DE"), null);
  assert.equal(
    toCountryFloorPeer("berlin-x", { country: "DE", data_quality: { tier: "unknown", rubric_version: 1 } }, "DE"),
    null,
  );
  assert.equal(toCountryFloorPeer("no-block", { country: "DE" }, "DE"), null);
  assert.equal(toCountryFloorPeer("muenchen", { country: "DE", data_quality: scored }, ""), null);
});

test("country floor peer: a deprecated map no longer sets the floor", () => {
  const deprecated = {
    country: "DE",
    data_quality: { tier: "medium", weighted_score: 0.54, raw_score: 0.34, rubric_version: 1, provenance: "reviewed" },
    deprecation: { since: "2026-11-29T03:25:42.977Z", by_github_id: 19807509 },
  };
  assert.equal(toCountryFloorPeer("bremen-lod2", deprecated, "DE"), null);

  const live = { country: "DE", data_quality: { tier: "low", weighted_score: 0.41, raw_score: 0.2, rubric_version: 1, provenance: "reviewed" } };
  const peers = [
    toCountryFloorPeer("bremen-lod2", deprecated, "DE"),
    toCountryFloorPeer("muenchen", live, "DE"),
  ].filter((peer) => peer !== null);
  const context = buildCountryFloorContext({ id: "berlin-x", country: "DE", tier: "low" }, peers);
  assert.equal(context.floorViolation, false);
  assert.equal(context.lines.at(-1), "berlin-x (low) meets the DE floor (low, set by muenchen).");
});

test("country floor context: flags a violation below the country's best tier", () => {
  const context = buildCountryFloorContext(
    { id: "istanbul-mini", country: "TR", tier: "low" },
    [{ id: "istanbul-detailed", tier: "medium", weightedScore: 0.47 }],
  );
  assert.equal(context.floorViolation, true);
  const violation = context.lines.find((line) => line.startsWith("FLOOR VIOLATION"));
  assert.match(
    violation ?? "",
    /istanbul-mini confirmed at low, below the TR floor of medium \(set by istanbul-detailed\)/,
  );
  assert.match(context.lines.at(-1) ?? "", /city-specific exception may apply/);
});
