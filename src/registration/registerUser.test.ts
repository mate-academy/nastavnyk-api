import { registerUser } from "./registerUser";
import { userRepository } from "../users/userRepository";

const validInput = {
  email: "new.user@example.com",
  username: "new_user",
  password: "s3cret-pass",
};

beforeEach(() => {
  userRepository.reset();
});

describe("registerUser", () => {
  it("registers a user with valid data", () => {
    const user = registerUser(validInput);

    expect(user).toMatchObject({ email: "new.user@example.com" });
    expect(userRepository.findByEmail("new.user@example.com")).toBeDefined();
  });

  it("rejects an invalid email", () => {
    expect(() => registerUser({ ...validInput, email: "not-an-email" })).toThrow(
      "Please check the highlighted fields",
    );
  });

  it("rejects a password shorter than 8 characters", () => {
    expect(() => registerUser({ ...validInput, password: "short" })).toThrow(
      "Please check the highlighted fields",
    );
  });

  it("rejects an email that is already registered", () => {
    expect(() => registerUser({ ...validInput, email: "John@Example.com" })).toThrow(
      "Email already registered",
    );
  });

  it.each(["abc", "a".repeat(20), "Anna_2024"])("accepts username %p", (username) => {
    expect(registerUser({ ...validInput, username }).username).toBe(username);
  });

  it.each(["ab", "a".repeat(21), "new user", " new_user ", "new-user", "користувач", "new_user\n"])(
    "rejects username %p",
    (username) => {
      expect(() => registerUser({ ...validInput, username })).toThrow(
        expect.objectContaining({
          code: "INVALID_INPUT",
          fields: { username: expect.any(Array) },
        }),
      );
    },
  );

  it.each(["John_Doe", "john_doe", "JOHN_DOE"])("rejects taken username %p", (username) => {
    expect(() => registerUser({ ...validInput, username })).toThrow(
      expect.objectContaining({ code: "USERNAME_TAKEN", message: "Username already taken" }),
    );
    expect(userRepository.findByEmail(validInput.email)).toBeUndefined();
  });

  it("rejects a username taken by a newly registered user in another case", () => {
    registerUser({ ...validInput, username: "Anna_2024" });

    expect(() =>
      registerUser({ ...validInput, email: "anna@example.com", username: "anna_2024" }),
    ).toThrow("Username already taken");
  });

  it("reports the email first when both email and username are taken", () => {
    expect(() =>
      registerUser({ ...validInput, email: "john@example.com", username: "john_doe" }),
    ).toThrow("Email already registered");
  });
});
