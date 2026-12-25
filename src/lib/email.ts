import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT || 587) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

function validateEmailConfiguration() {
  const from = process.env.SMTP_FROM;

  if (!from || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("Email SMTP configuration is missing");
  }

  return from;
}

// Existing OTP email - retained for normal registration
export async function sendVerificationEmail(
  email: string,
  otp: string
) {
  const from = validateEmailConfiguration();

  await transporter.sendMail({
    from,
    to: email,
    subject: "Verify your InfinityBytes Academy account",
    text: `Your email verification OTP is ${otp}. It expires in 5 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
        <h2 style="color: #101B3C;">InfinityBytes Academy</h2>
        <p>Thank you for registering!</p>
        <p>Use the following OTP to verify your email address:</p>
        <h1 style="letter-spacing: 8px; color: #2563EB;">${otp}</h1>
        <p>This OTP expires in <strong>5 minutes</strong>.</p>
        <p>If you did not create this account, please ignore this email.</p>
      </div>
    `,
  });
}

// New invitation email - for Admin-created students
export async function sendStudentInvitationEmail(
  email: string,
  verificationUrl: string
) {
  const from = validateEmailConfiguration();

  await transporter.sendMail({
    from,
    to: email,
    subject: "Welcome to InfinityBytes Academy - Verify Your Email",
    text: `
Welcome to InfinityBytes Academy!

Your student account has been created by the Academy administration.

Please verify your email address using the following link:

${verificationUrl}

This verification link expires in 30 minutes.

After verifying your email, you will be redirected to set your password.

If you were not expecting this invitation, please ignore this email.
    `,
    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 560px;
        margin: 20px auto;
        padding: 30px;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        color: #334155;
      ">
        <h2 style="color: #101B3C; margin-bottom: 20px;">
          InfinityBytes Academy
        </h2>

        <h3 style="color: #101B3C;">
          Welcome to InfinityBytes Academy!
        </h3>

        <p>Your student account has been created by the Academy administration.</p>

        <p>
          Please verify your email address by clicking the button below.
        </p>

        <div style="text-align: center; margin: 30px 0;">
          <a
            href="${verificationUrl}"
            style="
              display: inline-block;
              background-color: #2563EB;
              color: #ffffff;
              padding: 14px 28px;
              border-radius: 8px;
              text-decoration: none;
              font-weight: bold;
            "
          >
            Verify Email Address
          </a>
        </div>

        <p>This verification link expires in <strong>30 minutes</strong>.</p>

        <p>
          After successful verification, you will be redirected to set your password.
        </p>

        <p style="font-size: 13px; color: #64748b;">
          If the button does not work, copy and paste this link into your browser:
          <br />
          <a href="${verificationUrl}" style="color: #2563EB;">
            ${verificationUrl}
          </a>
        </p>

        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 25px 0;" />

        <p style="font-size: 12px; color: #94a3b8;">
          If you were not expecting this invitation, please ignore this email.
        </p>
      </div>
    `,
  });
}