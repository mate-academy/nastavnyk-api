import { changeEmail } from "./changeEmail";
import { RegistrationError } from "../registration/errors";
import { userRepository } from "../users/userRepository";

beforeEach(() => {
  userRepository.reset();
});

function expectRegistrationError(fn: () => void, code: string): RegistrationError {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(RegistrationError);
    expect((error as RegistrationError).code).toBe(code);
    return error as RegistrationError;
  }
  throw new Error("expected RegistrationError to be thrown");
}

describe("changeEmail", () => {
  it("changes the email to the normalized new value", () => {
    changeEmail(1, "  New.John@Example.com ");

    expect(userRepository.findByEmail("new.john@example.com")?.id).toBe(1);
    expect(userRepository.findByEmail("john@example.com")).toBeUndefined();
  });

  it("rejects an email that belongs to another user", () => {
    expectRegistrationError(() => changeEmail(1, "olena@example.com"), "EMAIL_TAKEN");

    expect(userRepository.findByEmail("john@example.com")?.id).toBe(1);
  });

  it("does nothing when the new email equals the current one", () => {
    expect(() => changeEmail(1, "John@Example.com")).not.toThrow();

    expect(userRepository.findByEmail("john@example.com")?.id).toBe(1);
  });

  it("rejects an invalid email format", () => {
    const error = expectRegistrationError(() => changeEmail(1, "not-an-email"), "INVALID_INPUT");

    expect(error.fields.email).toContain("must be a valid email");
    expect(userRepository.findByEmail("john@example.com")?.id).toBe(1);
  });

  it.each(["", "   "])("rejects a blank email %j", (value) => {
    const error = expectRegistrationError(() => changeEmail(1, value), "INVALID_INPUT");

    expect(error.fields.email).toBeDefined();
    expect(userRepository.findByEmail("john@example.com")?.id).toBe(1);
  });
});
