const nodemailer = require("nodemailer");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({
  path: path.resolve(process.cwd(), ".env.local"),
});

module.exports = async function handler(req, res) {
  // 1. Accept POST requests only
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed.",
    });
  }

  try {
    const { name, email, subject, message, website } = req.body || {};

    // 2. Honeypot spam protection
    if (website) {
      return res.status(200).json({
        success: true,
        message: "Your message has been received.",
      });
    }

    // 3. Validate required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    // 4. Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // 5. Limit input lengths
    if (
      name.length > 100 ||
      email.length > 254 ||
      subject.length > 150 ||
      message.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
    }

    // 6. Check server environment variables
    const { GMAIL_USER, GMAIL_APP_PASSWORD, CONTACT_TO } = process.env;

    if (!GMAIL_USER || !GMAIL_APP_PASSWORD || !CONTACT_TO) {
      console.error("Contact form environment variables are missing.");

      return res.status(500).json({
        success: false,
        message: "The contact service is not configured yet.",
      });
    }

    // 7. Configure Gmail SMTP
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD,
      },
    });

    // 8. Send the enquiry
    await transporter.sendMail({
      from: `"DANOVA Portfolio" <${GMAIL_USER}>`,
      to: CONTACT_TO,
      replyTo: email.trim(),
      subject: `Portfolio enquiry: ${subject.trim()}`,
      text: `
              Name: ${name.trim()}
              Email: ${email.trim()}
              Subject: ${subject.trim()}

              Message:
              ${message.trim()}
      `,
    });

    // 9. Return success
    return res.status(200).json({
      success: true,
      message: "Your message has been sent successfully!",
    });
  } catch (error) {
    console.error("Contact form error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
  }
};
