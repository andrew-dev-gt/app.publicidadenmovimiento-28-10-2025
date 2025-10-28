import "@testing-library/jest-dom";
import { loginSchema } from "../../../../schemas/login.schema";

const validData = { email: "test@example.com", password: "password123" };
const invalidData = { email: "", password: "" };

// unit test - form validation (schema)
test("validates email and password fields", () => {
  expect(loginSchema.safeParse(validData).success).toBe(true);
  expect(loginSchema.safeParse(invalidData).success).toBe(false);
});
