// Shared by the /teacher-availability form (client) and the API route (server).
// Teacher availability & preference form, first used for Term 2 (Jan–Mar 2027).
// The class list is term-specific: update CLASS_GROUPS, TERM and TERM_DATES for the next term
// (and the classes check constraint in the database).

export const TERM = "T2 2026-27";
export const TERM_DATES_LONG = "January 5th to March 13th, 2027";
export const TERM_DATES_SHORT = "Jan 5th – March 13th, 2027";

export const AGE_GROUPS = [
  { value: "young_learners", label: "Young Learners (5 to 9 years old)" },
  { value: "juniors", label: "Juniors (10 to 16 years old)" },
  { value: "adults", label: "Adults (17+ years old)" },
] as const;

export type AgeGroup = (typeof AGE_GROUPS)[number]["value"];

export const CLASS_GROUPS = [
  {
    heading: "Tuesdays (18h00 – 20h00):",
    classes: [
      { value: "tue_child1", label: "Child 1 – Pre-A1 (5 to 6 y/o)" },
      { value: "tue_child3", label: "Child 3 – A1 (8 to 9 y/o)" },
      { value: "tue_child5", label: "Child 5 – A2 (10 to 11 y/o)" },
    ],
  },
  {
    heading: "Wednesdays:",
    classes: [
      { value: "wed_child1", label: "Child 1 – Pre-A1 (5 to 7 y/o) | 16h00 – 18h00" },
      { value: "wed_junior7", label: "Junior 7 – A2 (12 to 13 y/o) | 18h00 – 20h00" },
      { value: "wed_junior9", label: "Junior 9 – B1 (14 to 15 y/o) | 18h00 – 20h00" },
    ],
  },
  {
    heading: "Fridays (18h00 – 20h00):",
    classes: [
      { value: "fri_child3", label: "Child 3 – A1 (8 to 9 y/o)" },
      { value: "fri_child5", label: "Child 5 – A2 (10 to 11 y/o)" },
    ],
  },
] as const;

export const NONE_OF_THE_ABOVE = "none";

export type ClassCode = (typeof CLASS_GROUPS)[number]["classes"][number]["value"];
export const CLASS_CODES: readonly ClassCode[] = CLASS_GROUPS.flatMap((group) => group.classes.map((item) => item.value));

export const TEXT_MAX_LENGTH = 2000;
export const SHORT_TEXT_MAX_LENGTH = 120;

export const REQUIRED_MESSAGE = "This field is required.";
export const RATE_LIMIT_MESSAGE = "Too many attempts. Please try again in a few minutes.";
