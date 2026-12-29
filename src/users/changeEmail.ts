import { RegistrationError } from "../registration/errors";
import { normalizeEmail, validateEmail } from "../validation/email";
import { userRepository, User } from "./userRepository";

export function changeEmail(userId: number, newEmail: string): User {
  const email = normalizeEmail(newEmail);

  const emailErrors = validateEmail(email);
  if (emailErrors.length) throw new RegistrationError("INVALID_INPUT", { email: emailErrors });

  const owner = userRepository.findByEmail(email);
  if (owner?.id === userId) return owner;
  if (owner) throw new RegistrationError("EMAIL_TAKEN");

  return userRepository.updateEmail(userId, email);
}
