import { calculateAge } from "./constants";
import type { ProfileRecord, PublicProfile } from "./types";

export interface MatchResult {
  profile: PublicProfile;
  matchedCriteria: string[];
  matchScore: number;
  relevanceLabel: "Strong Match" | "Good Match" | "Relevant";
}

/**
 * Deterministic attribute-based matchmaking engine.
 * Evaluates explicit profile attributes and partner preferences without inventing arbitrary percentages.
 */
export function evaluateMatch(
  viewer: ProfileRecord & {
    partner_preferences?: {
      min_age?: number;
      max_age?: number;
      preferred_regions?: string[];
      preferred_marital_statuses?: string[];
    };
  },
  candidate: PublicProfile & {
    mother_tongue?: string;
    location?: string;
  }
): MatchResult {
  const matchedCriteria: string[] = [];
  const prefs = viewer.partner_preferences;

  // 1. Age compatibility
  const minAge = prefs?.min_age ?? 18;
  const maxAge = prefs?.max_age ?? 60;
  if (candidate.age >= minAge && candidate.age <= maxAge) {
    matchedCriteria.push("Age within preference");
  }

  // 2. Region match
  if (
    prefs?.preferred_regions?.length
      ? prefs.preferred_regions.includes(candidate.region)
      : candidate.region === viewer.region
  ) {
    matchedCriteria.push("Region match");
  }

  // 3. Marital status compatibility
  if (
    prefs?.preferred_marital_statuses?.length
      ? prefs.preferred_marital_statuses.includes(candidate.marital_status)
      : candidate.marital_status === viewer.marital_status
  ) {
    matchedCriteria.push("Marital status match");
  }

  // 4. Religion & community match
  if (candidate.religion.toLowerCase() === viewer.religion.toLowerCase()) {
    matchedCriteria.push("Same religion");
  }
  if (
    viewer.caste &&
    candidate.caste.toLowerCase() === viewer.caste.toLowerCase()
  ) {
    matchedCriteria.push("Community match");
  }

  const matchScore = matchedCriteria.length;
  const relevanceLabel =
    matchScore >= 4
      ? "Strong Match"
      : matchScore >= 2
      ? "Good Match"
      : "Relevant";

  return {
    profile: candidate,
    matchedCriteria,
    matchScore,
    relevanceLabel,
  };
}

export function rankMatches(
  viewer: ProfileRecord,
  candidates: PublicProfile[]
): MatchResult[] {
  const viewerAge = calculateAge(viewer.dob);
  void viewerAge;
  return candidates
    .map((c) => evaluateMatch(viewer, c))
    .sort((a, b) => b.matchScore - a.matchScore);
}
