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

export async function sendVerificationEmail(
  email: string,
  otp: string
) {
  const from = process.env.SMTP_FROM;

  if (!from || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("Email SMTP configuration is missing");
  }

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