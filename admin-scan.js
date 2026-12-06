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
    parseJsonBody: parseJsonBody
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.AdminScan = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
