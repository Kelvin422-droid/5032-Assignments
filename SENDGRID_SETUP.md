# SendGrid Configuration Guide

## 1. Get SendGrid API Key
1. Visit https://sendgrid.com/
2. Register account (free)
3. Go to Settings > API Keys
4. Create new API Key

## 2. Verify Sender Domain/Email
1. Go to Settings > Sender Authentication
2. Verify your domain or single email address
3. Record the verified sender email

## 3. Configure Environment Variables

### Netlify Deployment:
Add in Netlify Dashboard > Site settings > Environment variables:
SENDGRID_API_KEY=your_actual_api_key_here
SENDGRID_FROM_EMAIL=your-verified@email.com

### Local Development:
Create .env file:
SENDGRID_API_KEY=your_actual_api_key_here
SENDGRID_FROM_EMAIL=your-verified@email.com

## 4. Test Email Sending
Ensure recipient email is a real and valid email address