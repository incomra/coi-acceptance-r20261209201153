// Extraction preconditions (C11, B19): the approved extraction model is recorded and the Export phase has merged.
// It reads only the group config and GitHub, never content/, so a failed preflight reads no exported page.
import { missingExtractionPreconditions } from "../lib/group-config.mjs";
import { loadPhaseIssues, phaseStatus } from "../gate/tracking.mjs";

/**
 * Names the missing preconditions for an extraction phase, reading only the config and GitHub, never content/ (B19, and B26 from Task 57).
 * For Vocabulary:
 * - modelApprovalReference must be set;
 * - the Export sub-issue must be done.
 * @param {{config: import("../lib/group-config.mjs").GroupConfig, gh: import("../lib/gh.mjs").Gh, phase: "Vocabulary"|"Graph"}} input Config, wrapper and phase.
 * @returns {Promise<string[]>} Each missing precondition as a sentence; empty when extraction may start.
 */
export async function checkExtractionPreconditions({ config, gh, phase }) {
  const missing = missingExtractionPreconditions(config).map(
    (field) => `${field} is empty in confluence-import.json: record the approved extraction model's decision reference first.`,
  );
  if (phase === "Vocabulary") {
    const issues = await loadPhaseIssues(gh);
    const exportIssue = issues.Export;
    if (phaseStatus(exportIssue) !== "done") {
      missing.push(exportIssue
        ? `The Export pull request has not merged (Export sub-issue #${exportIssue.number} is ${exportIssue.state}).`
        : "The Export pull request has not merged (Export has no sub-issue).");
    }
  }
  return missing;
}
