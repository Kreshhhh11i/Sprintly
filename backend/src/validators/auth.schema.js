import { z } from "zod";

export const registerSchema = z.object({

    name: z.string().trim().min(1, "Name should be atleast one character").max(50, "Name should not exceed more then 50 characters"),
    email: z.string()
        .trim()
        .toLowerCase()
        .pipe(z.email()),
    password: z.string().min(8, "Password must be atleast 8 characters long").max(72, "Password must not exceed 72 characters"),
}).refine(
    (data) => data.password.toLowerCase() !== data.email,
    {
        message: "Password must not be the same as email",
        path: ["password"]
    }
);
export const verifyEmailSchema = z.object({
    token: z.string().regex(
        /^[a-f0-9]{64}$/,
        "Invalid verification token format"
    ),
});

export const resendVerificationSchema = z.object({
    email: z.string()
        .trim()
        .toLowerCase()
        .pipe(z.email())
});

export const loginSchema = z.object({
    email: z.string()
        .trim()
        .toLowerCase()
        .pipe(z.email()),

    password: z.string()
        .min(1, "Password is required")
});

export const forgotPasswordSchema = z.object({
    email: z.string()
        .trim()
        .toLowerCase()
        .pipe(z.email())
});

export const resetPasswordSchema = z.object({
    token: z.string().regex(
        /^[a-f0-9]{64}$/,
        "Invalid password reset token format"
    ),

    newPassword: z.string()
        .min(8, "Password must be at least 8 characters long")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password must not exceed 72 bytes"
        )
});


export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, "Password cannot be empty"),

    newPassword: z.string()
        .min(8, "Password must be at least 8 characters long")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password must not exceed 72 bytes"
        )

});