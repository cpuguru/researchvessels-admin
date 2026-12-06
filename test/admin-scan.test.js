var assert = require("assert");
var scan = require("../admin-scan.js");

assert.strictEqual(scan.severityLabel(null), "Not scanned");
assert.strictEqual(scan.severityLabel(undefined), "Not scanned");
assert.strictEqual(scan.severityLabel({}), "Not scanned");
assert.strictEqual(scan.severityLabel({ combined_severity: "looks_fine" }), "Looks fine");
assert.strictEqual(scan.severityLabel({ combined_severity: "needs_closer_look" }), "Needs a closer look");
assert.strictEqual(scan.severityLabel({ combined_severity: "likely_junk" }), "Likely junk");
assert.strictEqual(scan.severityLabel("looks_fine"), "Looks fine");
assert.strictEqual(scan.severityToken("likely_junk"), "text-bg-danger");
assert.strictEqual(scan.severityToken(null), "text-bg-secondary");
assert.ok(!scan.severityToken("looks_fine").includes("#"));

assert.strictEqual(scan.queueQuery(false, ""), "");
assert.strictEqual(scan.queueQuery(true, ""), "?held=true");
assert.strictEqual(scan.queueQuery(false, "looks_fine"), "?severity=looks_fine");
assert.strictEqual(
  scan.queuePath(true, "needs_closer_look"),
  "/api/admin/submissions?held=true&severity=needs_closer_look"
);

assert.strictEqual(scan.shouldFallbackQueue(200), false);
assert.strictEqual(scan.shouldFallbackQueue(400), true);
assert.strictEqual(scan.shouldFallbackQueue(404), true);
assert.strictEqual(scan.shouldFallbackQueue(405), true);
assert.strictEqual(scan.shouldHideOverruleForStatus(404), true);
assert.strictEqual(scan.shouldHideOverruleForStatus(405), true);
assert.strictEqual(scan.shouldHideOverruleForStatus(400), false);

assert.strictEqual(scan.hasScan(null), false);
assert.strictEqual(scan.hasScan(undefined), false);
assert.strictEqual(scan.canShowOverruleForm(null, false), false);
assert.strictEqual(scan.canShowOverruleForm({ id: "1" }, true), false);
assert.strictEqual(scan.canShowOverruleForm({ id: "1" }, false), true);

assert.strictEqual(scan.reasonText(null), "Not scanned");
assert.strictEqual(scan.reasonText({ reason: "Markup found." }), "Markup found.");
assert.strictEqual(
  scan.flagLine({ code: "html_markup", field: "notes_public", detail: "Contains HTML tags." }),
  "html_markup · notes_public · Contains HTML tags."
);

assert.strictEqual(scan.overruleWhoWhen({ overruled_at: null }), "");
assert.strictEqual(
  scan.overruleWhoWhen({
    overruled_by: "11111111-1111-4111-8111-111111111111",
    overruled_at: "2026-12-04T08:00:00.000Z",
    overrule_note: "Known operator."
  }),
  "Overruled by 11111111-1111-4111-8111-111111111111 at 2026-12-04T08:00:00.000Z. Note: Known operator."
);

assert.deepStrictEqual(scan.parseJsonBody(""), null);
assert.deepStrictEqual(scan.parseJsonBody("not-json"), null);
assert.deepStrictEqual(scan.parseJsonBody("{\"ok\":true}"), { ok: true });

["Looks fine", "Needs a closer look", "Likely junk", "Not scanned"].forEach(function (label) {
  assert.ok(label.indexOf("\u2013") === -1);
  assert.ok(label.indexOf("\u2014") === -1);
});

var heldScan = {
  id: "77777777-7777-4777-8777-777777777777",
  combined_severity: "likely_junk",
  reason: "Name changed and public notes include markup.",
  rule_flags: [
    { code: "html_markup", field: "notes_public", detail: "Contains HTML tags." }
  ],
  field_diff: [
    { field: "name", current: "Atlantis", proposed: "Not Atlantis" }
  ],
  held: true,
  overruled_at: null
};
assert.strictEqual(scan.normalizeSeverity(heldScan), "likely_junk");
assert.strictEqual(scan.severityLabel(heldScan), "Likely junk");
assert.strictEqual(scan.reasonText(heldScan), "Name changed and public notes include markup.");
assert.ok(heldScan.rule_flags.length > 0);
assert.ok(heldScan.field_diff.length > 0);
assert.strictEqual(scan.canShowOverruleForm(heldScan, false), true);
assert.strictEqual(scan.canShowOverruleForm(null, false), false);

console.log("admin-scan tests passed");
