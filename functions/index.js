// --- v2 onCall: 你现有的函数（示例：rate & saveProfile） ---
const { onCall, onRequest } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2/options');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const admin = require('firebase-admin');

// --- 邮件发送使用的第三方库 ---
const cors = require('cors');
const nodemailer = require('nodemailer');

// 定义密钥
const emailUserSecret = defineSecret('EMAIL_USER');
const emailPassSecret = defineSecret('EMAIL_PASS');

if (!admin.apps.length) admin.initializeApp();
setGlobalOptions({ region: 'us-central1', maxInstances: 10 });
const db = admin.firestore();

/** 保留：评分 */
exports.rate = onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) throw new Error('unauthenticated');

  const itemId = request.data?.itemId;
  const stars = Number(request.data?.stars);
  if (!itemId) throw new Error('missing itemId');
  if (!(stars >= 1 && stars <= 5)) throw new Error('stars must be 1..5');

  const itemRef = db.doc(`items/${itemId}`);
  const myRef = itemRef.collection('ratings').doc(uid);

  await db.runTransaction(async (tx) => {
    const mySnap = await tx.get(myRef);
    const itemSnap = await tx.get(itemRef);

    const prev = mySnap.exists ? Number(mySnap.data().rating || 0) : null;
    const d = itemSnap.exists ? itemSnap.data() : {};
    let sum = Number(d.ratingsSum || 0);
    let cnt = Number(d.ratingsCount || 0);

    if (!mySnap.exists) {
      tx.set(myRef, { rating: stars, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
      sum += stars; cnt += 1;
    } else {
      tx.update(myRef, { rating: stars, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
      sum += (stars - (prev ?? 0));
    }

    const avg = cnt > 0 ? Number((sum / cnt).toFixed(2)) : 0;
    tx.set(itemRef, { ratingsSum: sum, ratingsCount: cnt, avgRating: avg }, { merge: true });
  });

  logger.info('rate ok');
  return { ok: true };
});

/** 保留：保存资料 */
exports.saveProfile = onCall(async (request) => {
  const uid = request.auth?.uid;
  const email = request.auth?.token?.email || '';
  if (!uid) throw new Error('unauthenticated');

  const clean = (s, max = 100) => String(s || '').replace(/[<>]/g, '').slice(0, max);
  const payload = request.data || {};

  const username = clean(payload.username, 50) || (email ? email.split('@')[0] : 'User');
  const gender = clean(payload.gender, 20) || '-';
  const inAustralia = !!payload.inAustralia;
  const goals = clean(payload.goals, 200) || '-';

  const ref = db.doc(`users/${uid}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) {
      tx.set(ref, {
        username, email, gender, inAustralia, goals, role: 'user',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } else {
      const role = (snap.data() || {}).role ?? 'user';
      tx.set(ref, {
        username, email, gender, inAustralia, goals, role,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    }
  });

  logger.info('profile saved');
  return { ok: true };
});

/** 新增：D2 邮件（Nodemailer + Gmail App Password） */
exports.sendEmail = onRequest(
  {
    secrets: [emailUserSecret, emailPassSecret],
    cors: true
  },
  async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

    try {
      const EMAIL_USER = emailUserSecret.value();
      const EMAIL_PASS = emailPassSecret.value();
      
      logger.info('Email credentials check', { 
        hasUser: !!EMAIL_USER, 
        hasPass: !!EMAIL_PASS 
      });
      
      if (!EMAIL_USER || !EMAIL_PASS) {
        logger.error('Missing EMAIL_USER or EMAIL_PASS');
        return res.status(500).json({ ok: false, error: 'Missing email credentials' });
      }

      const { to, subject, text, html, attachments } = req.body || {};
      
      logger.info('Sending email', { to, subject, hasAttachments: !!attachments?.length });

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: EMAIL_USER, pass: EMAIL_PASS }
      });

      const atts = Array.isArray(attachments)
        ? attachments.map(a => ({
            filename: a.filename,
            content: a.content,
            encoding: "base64",
            contentType: a.type || "application/octet-stream"
          }))
        : undefined;

      await transporter.sendMail({ from: EMAIL_USER, to, subject, text, html, attachments: atts });
      logger.info('Email sent successfully');
      res.status(200).json({ ok: true });
    } catch (err) {
      logger.error('sendEmail error', err);
      res.status(500).json({ ok: false, error: err?.message || 'Unknown error' });
    }
  }
);




