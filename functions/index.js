// functions/index.js  —— v2 写法（firebase-functions ^6，admin ^12）
const { onCall } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2/options');
const logger = require('firebase-functions/logger');
const admin = require('firebase-admin');

if (!admin.apps.length) admin.initializeApp(); // 本地 Emulator & 线上都适用
const db = admin.firestore();

// 按需改区域；本地 Emulator 不受影响
setGlobalOptions({ region: 'us-central1', maxInstances: 10 });

/**
 * rate(data: { itemId: string, stars: number })
 * - 仅已登录用户可调（onCall 会把 auth 注入）
 * - 事务：写/改自己的 ratings 子文档，同时聚合到父文档
 */
exports.rate = onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) throw new Error('unauthenticated');

  const itemId = request.data?.itemId;
  const stars = Number(request.data?.stars);
  if (!itemId) throw new Error('missing itemId');
  if (!(stars >= 1 && stars <= 5)) throw new Error('stars must be 1..5');

  const itemRef = db.doc(`items/${itemId}`);
  const myRef   = itemRef.collection('ratings').doc(uid);

  await db.runTransaction(async (tx) => {
    const mySnap   = await tx.get(myRef);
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

  logger.info(`rate ok uid=${uid} item=${itemId} stars=${stars}`);
  return { ok: true };
});

/**
 * saveProfile(data: { username?, gender?, inAustralia?, goals? })
 * - 仅已登录用户可调
 * - 创建/更新 users/{uid}（role 只在首次设为 'user'，之后保持原值）
 */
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
        username, email, gender, inAustralia, goals,
        role: 'user',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } else {
      const cur = snap.data() || {};
      const role = cur.role ?? 'user'; // 不允许前端改角色
      tx.set(ref, {
        username, email, gender, inAustralia, goals, role,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    }
  });

  logger.info(`profile saved uid=${uid}`);
  return { ok: true };
});

/* 如需：只有已是 admin 的调用者才能授予别人 admin（可选）
exports.setAdmin = onCall(async (request) => {
  if (request.auth?.token?.admin !== true) throw new Error('permission-denied');
  const targetUid = request.data?.uid;
  if (!targetUid) throw new Error('uid required');
  await admin.auth().setCustomUserClaims(targetUid, { admin: true });
  return { ok: true };
});
*/

