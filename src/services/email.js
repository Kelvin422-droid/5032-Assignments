// 可从环境变量读取，或直接写死为你的云函数 URL
const SEND_EMAIL_URL = import.meta.env.VITE_SEND_EMAIL_URL
  || "https://sendemail-w2bpig3wlq-uc.a.run.app"; // 使用 Firebase Functions + Nodemailer + Gmail

export async function sendEmail(payload) {
  console.log('Sending email to:', SEND_EMAIL_URL, payload);
  const resp = await fetch(SEND_EMAIL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  
  console.log('Email response status:', resp.status);
  const responseText = await resp.text();
  console.log('Email response:', responseText);
  
  if (!resp.ok) throw new Error(responseText);
  return JSON.parse(responseText);
}



