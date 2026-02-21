export const confidenceFromScores = (scores: number[]): number => {
  if (!scores.length) {
    return 0;
  }
  const mean = scores.reduce((sum, val) => sum + val, 0) / scores.length;
  // Map similarity scores (typically 0-1) to a confidence heuristic.
  const confidence = Math.min(1, Math.max(0, (mean - 0.2) / 0.6));
  return Number(confidence.toFixed(2));
};
