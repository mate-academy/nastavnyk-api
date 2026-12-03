import { FieldErrors } from "../registration/errors";

export type ProfileErrorCode = "USER_NOT_FOUND" | "INVALID_INPUT" | "EMAIL_TAKEN";

export const PROFILE_MESSAGES: Record<ProfileErrorCode, string> = {
  USER_NOT_FOUND: "User not found",
  INVALID_INPUT: "Please check the highlighted fields",
  EMAIL_TAKEN: "Email already in use",
};

export class ProfileError extends Error {
  constructor(
    public readonly code: ProfileErrorCode,
    public readonly fields: FieldErrors = {},
  ) {
    super(PROFILE_MESSAGES[code]);
    this.name = "ProfileError";
  }
}
