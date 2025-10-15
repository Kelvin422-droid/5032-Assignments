const sgMail = require("@sendgrid/mail");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);

    const { to, subject, text, html, attachments } = JSON.parse(event.body || "{}");

    await sgMail.send({
      to,
      from: process.env.SENDGRID_FROM_EMAIL || "no-reply@yourdomain.com", // Read verified sender email from environment variables
      subject,
      text,
      html,
      attachments, // [{ filename, content(base64), type }]
    });

    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ ok: false, error: err.message }) };
  }
};
