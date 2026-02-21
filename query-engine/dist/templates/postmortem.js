"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postmortemInstructions = void 0;
exports.postmortemInstructions = `Produce a structured postmortem with the following sections:
1. Summary (2-3 sentences)
2. Timeline (chronological bullet list with timestamps if available)
3. Root Cause
4. Remediation / Action Items (owner + status if provided)
5. Lessons Learned
6. Outstanding Risks

Reference context sources using [source-id] tags.`;
