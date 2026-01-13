import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, 
  },
});

export async function sendOtpEmail(toEmail, otpCode) {
  try {
    const mailOptions = {
      from: '"Sports Connect Security" <your_real_gmail@gmail.com>',
      to: toEmail,
      subject: "Your Verification Code 🔐",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #333;">Verify your Email</h2>
          <p>Your One-Time Password (OTP) for Sports Connect is:</p>
          <h1 style="color: #2563EB; letter-spacing: 5px;">${otpCode}</h1>
          <p>This code expires in 10 minutes.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Email Error:", error);
    return false;
  }
}