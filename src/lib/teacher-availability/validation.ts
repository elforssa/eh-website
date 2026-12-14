import "server-only";

import {
  AGE_GROUPS,
  CLASS_CODES,
  NONE_OF_THE_ABOVE,
  REQUIRED_MESSAGE,
  SHORT_TEXT_MAX_LENGTH,
  TERM,
  TEXT_MAX_LENGTH,
  type AgeGroup,
  type ClassCode,
} from "./constants";

export type TeacherAvailabilityRow = {
  term: string;
  full_name: string;
  age_groups: AgeGroup[];
  classes: Array<ClassCode | typeof NONE_OF_THE_ABOVE>;
  open_slots: string | null;
  hours_per_week: string;
  substitution: string | null;
  online: boolean;
  one_to_one: boolean;
  media_consent: boolean;
  media_optout_reason: string | null;
  can_invoice: boolean;
  collab_agreement: boolean | null;
  term_commitment: boolean;
  commitment_notes: string | null;
};

type Result =
  | { ok: true; row: TeacherAvailabilityRow }
  | { ok: false; error: string; field?: string };

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function bool(value: unknown) {
  return value === true ? true : value === false ? false : null;
}

function stringList(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

export function validateTeacherAvailability(body: Record<string, unknown>): Result {
  const fullName = text(body.fullName, SHORT_TEXT_MAX_LENGTH);
  if (fullName.length < 2) return { ok: false, error: REQUIRED_MESSAGE, field: "fullName" };

  const requestedAgeGroups = new Set(stringList(body.ageGroups));
  const ageGroups = AGE_GROUPS.map((group) => group.value).filter((value) => requestedAgeGroups.has(value));
  if (ageGroups.length === 0) return { ok: false, error: REQUIRED_MESSAGE, field: "ageGroups" };

  const requestedClasses = new Set(stringList(body.classes));
  let classes: TeacherAvailabilityRow["classes"];
  if (requestedClasses.has(NONE_OF_THE_ABOVE)) {
    if (requestedClasses.size !== 1) return { ok: false, error: "Choose either classes or “None of the above”, not both.", field: "classes" };
    classes = [NONE_OF_THE_ABOVE];
  } else {
    classes = CLASS_CODES.filter((code) => requestedClasses.has(code));
    if (classes.length === 0) return { ok: false, error: REQUIRED_MESSAGE, field: "classes" };
  }

  const hoursPerWeek = text(body.hoursPerWeek, SHORT_TEXT_MAX_LENGTH);
  if (!hoursPerWeek) return { ok: false, error: REQUIRED_MESSAGE, field: "hoursPerWeek" };

  const online = bool(body.online);
  if (online === null) return { ok: false, error: REQUIRED_MESSAGE, field: "online" };

  const oneToOne = bool(body.oneToOne);
  if (oneToOne === null) return { ok: false, error: REQUIRED_MESSAGE, field: "oneToOne" };

  const mediaConsent = bool(body.mediaConsent);
  if (mediaConsent === null) return { ok: false, error: REQUIRED_MESSAGE, field: "mediaConsent" };
  const mediaOptoutReason = mediaConsent ? "" : text(body.mediaOptoutReason, TEXT_MAX_LENGTH);
  if (!mediaConsent && !mediaOptoutReason) return { ok: false, error: REQUIRED_MESSAGE, field: "mediaOptoutReason" };

  const canInvoice = bool(body.canInvoice);
  if (canInvoice === null) return { ok: false, error: REQUIRED_MESSAGE, field: "canInvoice" };
  const collabAgreement = canInvoice ? null : bool(body.collabAgreement);
  if (!canInvoice && collabAgreement === null) return { ok: false, error: REQUIRED_MESSAGE, field: "collabAgreement" };

  const termCommitment = bool(body.termCommitment);
  if (termCommitment === null) return { ok: false, error: REQUIRED_MESSAGE, field: "termCommitment" };
  const commitmentNotes = termCommitment ? "" : text(body.commitmentNotes, TEXT_MAX_LENGTH);
  if (!termCommitment && !commitmentNotes) return { ok: false, error: REQUIRED_MESSAGE, field: "commitmentNotes" };

  return {
    ok: true,
    row: {
      term: TERM,
      full_name: fullName,
      age_groups: ageGroups,
      classes,
      open_slots: text(body.openSlots, TEXT_MAX_LENGTH) || null,
      hours_per_week: hoursPerWeek,
      substitution: text(body.substitution, TEXT_MAX_LENGTH) || null,
      online,
      one_to_one: oneToOne,
      media_consent: mediaConsent,
      media_optout_reason: mediaOptoutReason || null,
      can_invoice: canInvoice,
      collab_agreement: collabAgreement,
      term_commitment: termCommitment,
      commitment_notes: commitmentNotes || null,
    },
  };
}
