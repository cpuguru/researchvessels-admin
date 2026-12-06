(function (root) {
  var SEVERITY = {
    looks_fine: { label: "Looks fine", token: "text-bg-success" },
    needs_closer_look: { label: "Needs a closer look", token: "text-bg-warning" },
    likely_junk: { label: "Likely junk", token: "text-bg-danger" },
    not_scanned: { label: "Not scanned", token: "text-bg-secondary" }
  };

  function normalizeSeverity(scan) {
    if (!scan || typeof scan !== "object") {
      return "not_scanned";
    }
    var kind = scan.combined_severity;
    if (kind && SEVERITY[kind]) {
      return kind;
    }
    return "not_scanned";
  }

  function severityLabel(scanOrKind) {
    var kind = typeof scanOrKind === "string" ? scanOrKind : normalizeSeverity(scanOrKind);
    return (SEVERITY[kind] || SEVERITY.not_scanned).label;
  }

  function severityToken(scanOrKind) {
    var kind = typeof scanOrKind === "string" ? scanOrKind : normalizeSeverity(scanOrKind);
    return (SEVERITY[kind] || SEVERITY.not_scanned).token;
  }

  function queueQuery(held, severity) {
    var parts = [];
    if (held) {
      parts.push("held=true");
    }
    if (severity) {
      parts.push("severity=" + encodeURIComponent(severity));
    }
    return parts.length ? "?" + parts.join("&") : "";
  }

  function queuePath(held, severity) {
    return "/api/admin/submissions" + queueQuery(held, severity);
  }

  function shouldFallbackQueue(status) {
    return status === 400 || status === 404 || status === 405;
  }

  function shouldHideOverruleForStatus(status) {
    return status === 404 || status === 405;
  }

  function hasScan(scan) {
    return !!(scan && typeof scan === "object");
  }

  function canShowOverruleForm(scan, overruleUnsupported) {
    return hasScan(scan) && !overruleUnsupported;
  }

  function reasonText(scan) {
    if (!hasScan(scan)) {
      return "Not scanned";
    }
    return scan.reason ? String(scan.reason) : "";
  }

  function flagLine(flag) {
    if (!flag || typeof flag !== "object") {
      return "";
    }
    var parts = [];
    if (flag.code) {
      parts.push(String(flag.code));
    }
    if (flag.field) {
      parts.push(String(flag.field));
    }
    if (flag.detail) {
      parts.push(String(flag.detail));
    }
    return parts.join(" · ");
  }

  function overruleWhoWhen(scan) {
    if (!hasScan(scan) || !scan.overruled_at) {
      return "";
    }
    var who = scan.overruled_by ? String(scan.overruled_by) : "an admin";
    var line = "Overruled by " + who + " at " + String(scan.overruled_at) + ".";
    if (scan.overrule_note) {
      line += " Note: " + String(scan.overrule_note);
    }
    return line;
  }

  function parseJsonBody(text) {
    if (!text) {
      return null;
    }
    try {
      return JSON.parse(text);
    } catch (err) {
      return null;
    }
  }

  var EXAMPLE_SCAN = {
    id: "77777777-7777-4777-8777-777777777777",
    combined_severity: "likely_junk",
    reason: "Name changed and public notes include markup.",
    rule_flags: [
      { code: "html_markup", field: "notes_public", detail: "Contains HTML tags." },
      { code: "name_mismatch", field: "name", detail: "Proposed name does not match the current ship name." }
    ],
    field_diff: [
      { field: "name", current: "Atlantis", proposed: "Not Atlantis" },
      { field: "notes_public", current: "WHOI vessel.", proposed: "<script>alert(1)</script>" }
    ],
    ai_status: "disabled",
    scan_version: "rules-1",
    scanned_at: "2026-12-03T12:00:00.000Z",
    held: true,
    overruled_by: null,
    overruled_at: null,
    overrule_note: null
  };

  var EXAMPLE_SUBMISSIONS = [
    {
      id: "33333333-3333-4333-8333-333333333333",
      entity_kind: "ship",
      kind: "update",
      status: "pending",
      submitted_at: "2026-12-03T12:00:00.000Z",
      name: "Atlantis",
      operator: "Woods Hole Oceanographic Institution",
      spam: false,
      scan: EXAMPLE_SCAN
    },
    {
      id: "44444444-4444-4444-8444-444444444444",
      entity_kind: "ship",
      kind: "create",
      status: "needs_info",
      submitted_at: "2026-12-02T09:30:00.000Z",
      name: "Example ship",
      operator: "Example operator",
      spam: false,
      scan: null
    }
  ];

  var EXAMPLE_DETAIL = {
    id: EXAMPLE_SUBMISSIONS[0].id,
    entity_kind: "ship",
    kind: "update",
    status: "pending",
    submitted_at: EXAMPLE_SUBMISSIONS[0].submitted_at,
    payload_version: "1",
    claim_text: "I operate this ship.",
    contact: {
      name: "Example reviewer",
      email: "example@oceandata.org",
      role: "operator",
      organization: "Woods Hole Oceanographic Institution"
    },
    payload: {
      name: "Not Atlantis",
      notes_public: "<script>alert(1)</script>"
    },
    scan: EXAMPLE_SCAN
  };

  var api = {
    normalizeSeverity: normalizeSeverity,
    severityLabel: severityLabel,
    severityToken: severityToken,
    queueQuery: queueQuery,
    queuePath: queuePath,
    shouldFallbackQueue: shouldFallbackQueue,
    shouldHideOverruleForStatus: shouldHideOverruleForStatus,
    hasScan: hasScan,
    canShowOverruleForm: canShowOverruleForm,
    reasonText: reasonText,
    flagLine: flagLine,
    overruleWhoWhen: overruleWhoWhen,
    parseJsonBody: parseJsonBody,
    EXAMPLE_SUBMISSIONS: EXAMPLE_SUBMISSIONS,
    EXAMPLE_DETAIL: EXAMPLE_DETAIL
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.AdminScan = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
