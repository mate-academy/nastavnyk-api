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

  it.each(["abc", "a".repeat(20)])("accepts a username of allowed length: %s", (username) => {
    expect(registerUser({ ...validInput, username })).toMatchObject({ username });
  });

  it.each(["ab", "a".repeat(21), "new-user", "new user", "користувач", " new_user "])(
    "rejects an invalid username: %j",
    (username) => {
      expect(() => registerUser({ ...validInput, username })).toThrow(
        expect.objectContaining({
          code: "INVALID_INPUT",
          fields: { username: expect.any(Array) },
        }),
      );
    },
  );

  it.each(["John_Doe", "john_doe", "OLENA_M"])(
    "rejects a username that is already taken: %s",
    (username) => {
      expect(() => registerUser({ ...validInput, username })).toThrow(
        expect.objectContaining({
          code: "USERNAME_TAKEN",
          message: "Username already taken",
        }),
      );
    },
  );

  it("keeps the username case as entered", () => {
    expect(registerUser({ ...validInput, username: "New_User" }).username).toBe("New_User");
  });
});
