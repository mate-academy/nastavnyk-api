import { RegistrationError, FieldErrors } from "../registration/errors";
import { userRepository } from "../users/userRepository";
import { matches, validate } from "../validation/rules";
import { EMAIL_PATTERN } from "../validation/patterns";

export function changeEmail(userId: number, newEmail: string): void {
  const email = newEmail.trim().toLowerCase();

  const fields: FieldErrors = {};
  const emailErrors = validate(email, [matches(EMAIL_PATTERN, "must be a valid email")]);
  if (emailErrors.length) fields.email = emailErrors;
  if (Object.keys(fields).length) throw new RegistrationError("INVALID_INPUT", fields);

  const existing = userRepository.findByEmail(email);
  if (existing?.id === userId) return;
  if (existing) throw new RegistrationError("EMAIL_TAKEN");

  userRepository.updateEmail(userId, email);
}
