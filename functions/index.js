// --- v2 onCall: Your existing functions (example: rate & saveProfile) ---
const { onCall, onRequest } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2/options');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const admin = require('firebase-admin');

// --- Third-party libraries for email sending ---
const cors = require('cors');
const nodemailer = require('nodemailer');

// Define secrets
const emailUserSecret = defineSecret('EMAIL_USER');
const emailPassSecret = defineSecret('EMAIL_PASS');

if (!admin.apps.length) admin.initializeApp();
setGlobalOptions({ region: 'us-central1', maxInstances: 10 });
const db = admin.firestore();

/** Retained: Rating */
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

/** Retained: Save Profile */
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

/** New: D2 Email (Nodemailer + Gmail App Password) */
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

      const { to, subject, text, html, attachments, recipients, isBulk } = req.body || {};
      
      logger.info('Sending email', { to, subject, hasAttachments: !!attachments?.length, isBulk });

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

      // Handle bulk email
      if (isBulk && Array.isArray(recipients)) {
        const emailPromises = recipients.map(async (recipientEmail) => {
          const mailOptions = {
            from: EMAIL_USER,
            to: recipientEmail,
            subject: subject,
            html: html || `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
                  Mental Health App - Bulk Message
                </h2>
                <div style="margin: 20px 0; padding: 20px; background-color: #f8f9fa; border-left: 4px solid #007bff;">
                  ${text ? text.replace(/\n/g, '<br>') : ''}
                </div>
                <hr style="margin: 30px 0;">
                <p style="color: #666; font-size: 14px;">
                  This is a bulk message sent from the Mental Health App administration.
                  <br>If you have any questions, please contact our support team.
                </p>
              </div>
            `,
            attachments: atts
          };
          return transporter.sendMail(mailOptions);
        });

        await Promise.all(emailPromises);
        logger.info(`Bulk email sent to ${recipients.length} recipients`);
        return res.status(200).json({ ok: true, message: `Bulk email sent to ${recipients.length} recipients` });
      } else {
        // Single email
        await transporter.sendMail({ from: EMAIL_USER, to, subject, text, html, attachments: atts });
        logger.info('Email sent successfully');
        res.status(200).json({ ok: true });
      }
    } catch (err) {
      logger.error('sendEmail error', err);
      res.status(500).json({ ok: false, error: err?.message || 'Unknown error' });
    }
  }
);

/** New: F1 Enhanced Admin Email Function */
exports.senduseremail = onRequest(
  {
    secrets: [emailUserSecret, emailPassSecret],
    cors: true
  },
  async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

    try {
      const EMAIL_USER = emailUserSecret.value();
      const EMAIL_PASS = emailPassSecret.value();
      
      if (!EMAIL_USER || !EMAIL_PASS) {
        return res.status(500).json({ error: 'Missing email credentials' });
      }

      const { name, email, message, subject, isBulk, recipients } = req.body;

      if (!subject || !message) {
        return res.status(400).json({ error: 'Subject and message are required' });
      }

      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: EMAIL_USER, pass: EMAIL_PASS }
      });

      if (isBulk && recipients && Array.isArray(recipients)) {
        // Bulk email functionality
        const emailPromises = recipients.map(async (recipientEmail) => {
          const mailOptions = {
            from: EMAIL_USER,
            to: recipientEmail,
            subject: subject,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
                  Mental Health App - Bulk Message
                </h2>
                <div style="margin: 20px 0; padding: 20px; background-color: #f8f9fa; border-left: 4px solid #007bff;">
                  ${message.replace(/\n/g, '<br>')}
                </div>
                <hr style="margin: 30px 0;">
                <p style="color: #666; font-size: 14px;">
                  This is a bulk message sent from the Mental Health App administration.
                  <br>If you have any questions, please contact our support team.
                </p>
              </div>
            `
          };
          return transporter.sendMail(mailOptions);
        });

        await Promise.all(emailPromises);
        return res.status(200).json({
          message: `Bulk email sent successfully to ${recipients.length} recipients`,
          success: true
        });
      } else {
        // Single email functionality (original)
        if (!name || !email) {
          return res.status(400).json({ error: 'Name and email are required for single emails' });
        }

        const mailOptions = {
          from: EMAIL_USER,
          to: 'kelvinlui123@gmail.com',
          subject: subject || `New message from ${name}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
                New Contact Form Submission
              </h2>
              <div style="margin: 20px 0;">
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
              </div>
              <div style="margin: 20px 0; padding: 20px; background-color: #f8f9fa; border-left: 4px solid #007bff;">
                <h3 style="margin-top: 0; color: #333;">Message:</h3>
                <p style="line-height: 1.6;">${message}</p>
              </div>
              <hr style="margin: 30px 0;">
              <p style="color: #666; font-size: 14px;">
                This email was sent from the Mental Health App contact form.
              </p>
            </div>
          `
        };

        await transporter.sendMail(mailOptions);
        return res.status(200).json({
          message: 'Email sent successfully!',
          success: true
        });
      }
    } catch (error) {
      logger.error('Error sending email:', error);
      return res.status(500).json({
        error: 'Failed to send email',
        details: error.message
      });
    }
  }
);

/** New: F1 API Endpoints for Third-Party Access */
exports.api = onRequest(
  { cors: true },
  async (req, res) => {
    try {
      const path = req.path;
      const method = req.method;

      // Route: GET /users - Get all users (public data only)
      if (path === '/users' && method === 'GET') {
        const usersSnapshot = await db.collection('users').get();
        const users = [];
        
        usersSnapshot.forEach(doc => {
          const userData = doc.data();
          // Only return public/safe data
          users.push({
            id: doc.id,
            username: userData.username || 'Anonymous',
            role: userData.role || 'user',
            inAustralia: userData.inAustralia || false,
            createdAt: userData.createdAt,
            // Exclude sensitive data like email, personal details
          });
        });

        return res.status(200).json({
          success: true,
          data: users,
          count: users.length
        });
      }

      // Route: GET /ratings - Get all ratings
      if (path === '/ratings' && method === 'GET') {
        // Get ratings from items subcollections
        const itemsSnapshot = await db.collection('items').get();
        const ratings = [];
        
        // Collect all ratings from all items
        for (const itemDoc of itemsSnapshot.docs) {
          const ratingsSnapshot = await db.collection('items').doc(itemDoc.id).collection('ratings').get();
          ratingsSnapshot.forEach(ratingDoc => {
            const ratingData = ratingDoc.data();
            ratings.push({
              id: ratingDoc.id,
              itemId: itemDoc.id,
              rating: ratingData.rating,
              updatedAt: ratingData.updatedAt
            });
          });
        }

        // Also check the direct ratings collection (backup/legacy)
        const directRatingsSnapshot = await db.collection('ratings').get();
        directRatingsSnapshot.forEach(doc => {
          const ratingData = doc.data();
          ratings.push({
            id: doc.id,
            rating: ratingData.rating,
            feedback: ratingData.feedback,
            timestamp: ratingData.timestamp
          });
        });

        // Calculate statistics using the same logic as /stats endpoint
        let totalRatings = 0;
        let totalRatingSum = 0;

        // Use pre-calculated fields from items for consistency with /stats
        for (const itemDoc of itemsSnapshot.docs) {
          const itemData = itemDoc.data();
          const ratingsCount = itemData.ratingsCount || 0;
          const ratingsSum = itemData.ratingsSum || 0;
          
          totalRatings += ratingsCount;
          totalRatingSum += ratingsSum;
        }

        // Add direct ratings collection data
        directRatingsSnapshot.forEach(doc => {
          const rating = doc.data().rating || 0;
          totalRatings += 1;
          totalRatingSum += rating;
        });

        const stats = {
          totalRatings: totalRatings,
          averageRating: totalRatings > 0 ? Number((totalRatingSum / totalRatings).toFixed(2)) : 0
        };

        return res.status(200).json({
          success: true,
          data: ratings,
          statistics: stats
        });
      }

      // Route: GET /stats - Get general statistics
      if (path === '/stats' && method === 'GET') {
        const [usersSnapshot, itemsSnapshot] = await Promise.all([
          db.collection('users').get(),
          db.collection('items').get()
        ]);

        const users = [];
        usersSnapshot.forEach(doc => users.push({ id: doc.id, ...doc.data() }));

        // Collect ratings from items subcollections based on pre-calculated fields
        let totalRatings = 0;
        let totalRatingSum = 0;

        for (const itemDoc of itemsSnapshot.docs) {
          const itemData = itemDoc.data();
          const ratingsCount = itemData.ratingsCount || 0;
          const ratingsSum = itemData.ratingsSum || 0;
          
          totalRatings += ratingsCount;
          totalRatingSum += ratingsSum;
        }

        // Also check direct ratings collection for any legacy data
        const directRatingsSnapshot = await db.collection('ratings').get();
        directRatingsSnapshot.forEach(doc => {
          const rating = doc.data().rating || 0;
          totalRatings += 1;
          totalRatingSum += rating;
        });

        const stats = {
          totalUsers: users.length,
          australianUsers: users.filter(user => user.inAustralia).length,
          adminUsers: users.filter(user => user.role === 'admin').length,
          totalRatings: totalRatings,
          averageRating: totalRatings > 0 ? Number((totalRatingSum / totalRatings).toFixed(2)) : 0
        };

        return res.status(200).json({
          success: true,
          data: stats
        });
      }

      // Default response for unknown routes
      return res.status(404).json({
        error: 'Endpoint not found',
        availableEndpoints: [
          'GET /users - Get all users (public data)',
          'GET /ratings - Get all ratings and statistics', 
          'GET /stats - Get general application statistics'
        ]
      });

    } catch (error) {
      logger.error('API Error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        details: error.message
      });
    }
  }
);




