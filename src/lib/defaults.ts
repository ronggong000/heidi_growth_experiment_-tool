import type { GenerateRequest } from "@/types/experiment";

export const defaultFormValues: GenerateRequest = {
  product:
    "Heidi is a modern health app that helps people build consistent healthy habits with simple plans, daily structure, and guided accountability.",
  audience:
    "Busy professionals who want to improve sleep, movement, and daily routines without juggling complicated health programs.",
  goal:
    "Increase activation by getting more new users to complete their first meaningful action within the first 24 hours.",
  channel: "Onboarding landing screen / first-session experience",
  tone: "Clear, trustworthy, motivating, practical",
  constraints:
    "Avoid medical claims. Keep the copy punchy. Make the value concrete. No hypey language.",
  currentCopy:
    "Headline: Start your plan today\nSubheadline: Build a routine that fits your life\nCTA: Get started",
  desiredOutcome:
    "Give the growth team stronger copy options, an experiment plan, a minimal tracking checklist, and a concise before/after workflow story.",
};
