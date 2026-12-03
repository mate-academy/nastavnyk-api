import { updateProfileEmail } from "./updateProfileEmail";
import { ProfileError } from "./errors";
import { userRepository } from "../users/userRepository";

beforeEach(() => {
  userRepository.reset();
});

afterEach(() => {
  jest.restoreAllMocks();
});

function catchError(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  throw new Error("Expected function to throw");
}

describe("updateProfileEmail", () => {
  it("updates the email when the new email is valid and free", () => {
    const result = updateProfileEmail(1, "  John.New@Example.COM ");

    expect(result).toMatchObject({ email: "john.new@example.com" });
    expect(result).toEqual({ id: 1, email: "john.new@example.com", username: "John_Doe" });
    expect(userRepository.findById(1)?.email).toBe("john.new@example.com");
    expect(userRepository.findByEmail("john@example.com")).toBeUndefined();
  });

  it("rejects an invalid email and keeps the current one", () => {
    const error = catchError(() => updateProfileEmail(1, "not-an-email"));

    expect(error).toBeInstanceOf(ProfileError);
    expect(error).toMatchObject({
      code: "INVALID_INPUT",
      message: "Please check the highlighted fields",
      fields: { email: ["must be a valid email"] },
    });
    expect(userRepository.findById(1)?.email).toBe("john@example.com");
  });

  it("rejects an email that belongs to another user", () => {
    const error = catchError(() => updateProfileEmail(1, "Olena@Example.com"));

    expect(error).toBeInstanceOf(ProfileError);
    expect(error).toMatchObject({ code: "EMAIL_TAKEN", message: "Email already in use" });
    expect(userRepository.findById(1)?.email).toBe("john@example.com");
    expect(userRepository.findById(2)?.email).toBe("olena@example.com");
  });

  it("returns the current user without writing when the email is unchanged", () => {
    const updateSpy = jest.spyOn(userRepository, "updateEmail");

    const result = updateProfileEmail(1, " JOHN@example.com ");

    expect(result).toEqual(userRepository.findById(1));
    expect(result.email).toBe("john@example.com");
    expect(updateSpy).not.toHaveBeenCalled();
  });

  it("throws USER_NOT_FOUND for an unknown user id", () => {
    const error = catchError(() => updateProfileEmail(999, "a@b.co"));

    expect(error).toBeInstanceOf(ProfileError);
    expect(error).toMatchObject({ code: "USER_NOT_FOUND", message: "User not found" });
  });
});
