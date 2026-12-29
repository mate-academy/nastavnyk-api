import { RegistrationError } from "../registration/errors";
import { changeEmail } from "./changeEmail";
import { userRepository } from "./userRepository";

const JOHN = { id: 1, email: "john@example.com", username: "John_Doe" };
const OLENA = { id: 2, email: "olena@example.com", username: "olena_m" };

function catchError(action: () => unknown): unknown {
  try {
    action();
  } catch (error) {
    return error;
  }
  throw new Error("Expected the action to throw");
}

function expectUsersUnchanged(): void {
  expect(userRepository.findByEmail(JOHN.email)).toEqual(JOHN);
  expect(userRepository.findByEmail(OLENA.email)).toEqual(OLENA);
}

beforeEach(() => {
  userRepository.reset();
});

describe("changeEmail", () => {
  it("AC1: saves a new valid email and keeps id and username", () => {
    const updated = { ...JOHN, email: "new@example.com" };

    expect(changeEmail(JOHN.id, "new@example.com")).toEqual(updated);
    expect(userRepository.findByEmail("new@example.com")).toEqual(updated);
    expect(userRepository.findByEmail(JOHN.email)).toBeUndefined();
    expect(userRepository.findByEmail(OLENA.email)).toEqual(OLENA);
  });

  it("AC2: normalizes whitespace and letter case before saving", () => {
    expect(changeEmail(JOHN.id, " New@Example.COM ").email).toBe("new@example.com");
    expect(userRepository.findByEmail("new@example.com")?.id).toBe(JOHN.id);
  });

  it("AC3: rejects an invalid email and changes nothing", () => {
    const error = catchError(() => changeEmail(JOHN.id, "not-an-email"));

    expect(error).toBeInstanceOf(RegistrationError);
    expect(error).toMatchObject({
      code: "INVALID_INPUT",
      fields: { email: ["must be a valid email"] },
    });
    expectUsersUnchanged();
  });

  it.each(["olena@example.com", "Olena@Example.com"])(
    "AC4: rejects %j that belongs to another user and changes nothing",
    (email) => {
      const error = catchError(() => changeEmail(JOHN.id, email));

      expect(error).toBeInstanceOf(RegistrationError);
      expect(error).toMatchObject({ code: "EMAIL_TAKEN" });
      expectUsersUnchanged();
    },
  );

  it.each(["john@example.com", " John@Example.com "])(
    "AC5: returns the user unchanged when %j matches the current email",
    (email) => {
      expect(changeEmail(JOHN.id, email)).toEqual(JOHN);
      expectUsersUnchanged();
    },
  );
});
