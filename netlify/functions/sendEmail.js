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
      from: "no-reply@yourdomain.com", // 替换成你的验证过的发信地址/域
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
