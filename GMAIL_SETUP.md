# Gmail + Nodemailer Configuration Guide

## 📧 Your Completed Configuration
✅ Firebase Functions deployed
✅ EMAIL_USER set to Firebase Secret Manager
✅ EMAIL_PASS set to Firebase Secret Manager
✅ Frontend pointing to Firebase Functions endpoint

## 🔑 Gmail App Password Setup Steps

### 1. Enable Gmail Two-Step Verification
1. Visit https://myaccount.google.com/
2. Click "Security" on the left side
3. Find "2-Step Verification"
4. Follow prompts to enable two-step verification

### 2. Generate App Password
1. In security settings, find "App passwords"
2. Click "Select app" → Select "Mail"
3. Click "Select device" → Select "Custom name"
4. Enter name: FIT5032-Project
5. Click "Generate"
6. Copy the generated 16-digit password (format like: abcd efgh ijkl mnop)

### 3. Confirm Firebase Secret Settings
You have just set via command line:
- EMAIL_USER: Your Gmail email address
- EMAIL_PASS: The 16-digit App Password just generated

## ✅ Test Email Sending
After configuration is complete, you can:
1. Enter recipient email on Email page
2. Fill in subject and content
3. Click Send to test

## 🔧 Troubleshooting
If you encounter errors:
1. Confirm two-step verification is enabled
2. Confirm App Password is correctly entered (no spaces)
3. Confirm EMAIL_USER is complete Gmail address
4. Check Firebase Functions logs

## 📝 Notes
- App Password is shown only once, please save it properly
- Do not use Gmail login password, must use App Password
- Ensure Gmail account can send external emails