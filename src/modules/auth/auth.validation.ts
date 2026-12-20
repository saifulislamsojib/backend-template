import { z } from "zod";

const passwordSchema = (field = "Password") => {
  return z
    .string()
    .trim()
    .refine((password) => password.length >= 8, {
      error: `${field} must be at least 8 characters long`,
    })
    .refine((password) => /[A-Z]/.test(password), {
      error: `${field} must contain at least one uppercase letter`,
    })
    .refine((password) => /[a-z]/.test(password), {
      error: `${field} must contain at least one lowercase letter`,
    })
    .refine((password) => /\d/.test(password), {
      error: `${field} must contain at least one digit`,
    })
    .refine((password) => /[!@/$%^&*(),.?":{}|<>]/.test(password), {
      error: `${field} must contain at least one special character`,
    });
};

const newPasswordSchema = (field = "Password") =>
  passwordSchema(field)
    .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
      error: `${field} must be at most 72 UTF-8 bytes`,
    })
    .describe("After trimming, the maximum is 72 UTF-8 bytes.");

const emailSchema = z.email().toLowerCase();

const registerUserSchema = z.object({
  name: z.string().trim().min(1).max(255),
  email: emailSchema,
  password: newPasswordSchema(),
});

const loginUserSchema = z.object({ email: emailSchema, password: passwordSchema() });

const changePasswordSchema = z.object({
  currentPassword: passwordSchema("Current Password"),
  newPassword: newPasswordSchema("New Password"),
});

export type LoginPayload = z.infer<typeof loginUserSchema>;
export type RegisterPayload = z.infer<typeof registerUserSchema>;
export type ChangePasswordPayload = z.infer<typeof changePasswordSchema>;

export default { registerUserSchema, loginUserSchema, changePasswordSchema };
