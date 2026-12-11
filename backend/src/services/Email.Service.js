import transporter from "../config/mailer.js";

export const sendVerificationEmail = async (email, rawToken) => {
    const verificationUrl =
        `${process.env.APP_URL}/verify-email?token=${encodeURIComponent(rawToken)}`;

    const info = await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: email,
        subject: "Verify your Sprintly account",
        text: `Welcome to Sprintly!

Please verify your email address by clicking the link below:

${verificationUrl}

This verification link expires in 2 hours.

If you did not create a Sprintly account, please ignore this email.`
    });

    return info;
};

export const sendPasswordResetEmail = async (email, rawToken) => {
    const passwordResetUrl = `${process.env.APP_URL}/reset-password?token=${encodeURIComponent(rawToken)}`;
    const info = await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: email,
        subject: "Password reset email",
        text: `Please use this link ${passwordResetUrl} to reset your account password this link will expire within 30 minutes
        If you did not request a password reset, you can safely
        ignore this email.`
    });

    return info;

};