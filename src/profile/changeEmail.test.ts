import { changeEmail } from "./changeEmail";
import { userRepository } from "../users/userRepository";

const JOHN = { id: 1, email: "john@example.com", username: "John_Doe" };
const OLENA = { id: 2, email: "olena@example.com", username: "olena_m" };

beforeEach(() => {
  userRepository.reset();
});

describe("changeEmail", () => {
  it("updates the email and keeps other fields", () => {
    const user = changeEmail(JOHN.id, "  John.New@Example.com ");

    expect(user).toEqual({ ...JOHN, email: "john.new@example.com" });
    expect(userRepository.findByEmail("john.new@example.com")).toEqual(user);
    expect(userRepository.findByEmail(JOHN.email)).toBeUndefined();
  });

  it("rejects an invalid email and keeps the current one", () => {
    expect(() => changeEmail(JOHN.id, "not-an-email")).toThrow(
      expect.objectContaining({
        code: "INVALID_INPUT",
        fields: { email: ["must be a valid email"] },
      }),
    );
    expect(userRepository.findById(JOHN.id)).toEqual(JOHN);
  });

  it.each([OLENA.email, " Olena@Example.COM "])(
    "rejects another user's email %j and changes neither user",
    (taken) => {
      expect(() => changeEmail(JOHN.id, taken)).toThrow(
        expect.objectContaining({ code: "EMAIL_TAKEN" }),
      );
      expect(userRepository.findById(JOHN.id)).toEqual(JOHN);
      expect(userRepository.findById(OLENA.id)).toEqual(OLENA);
    },
  );

  it.each([JOHN.email, " John@Example.COM "])("changes nothing for the current email %j", (same) => {
    const update = jest.spyOn(userRepository, "updateEmail");

    expect(changeEmail(JOHN.id, same)).toEqual(JOHN);
    expect(update).not.toHaveBeenCalled();
    update.mockRestore();
  });

  it("fails for an unknown user", () => {
    expect(() => changeEmail(999, "new@example.com")).toThrow("User not found");
  });
});
