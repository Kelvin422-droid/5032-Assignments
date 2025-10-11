# SendGrid 配置指南

## 1. 获取SendGrid API Key
1. 访问 https://sendgrid.com/
2. 注册账号（免费）
3. 进入 Settings > API Keys
4. 创建新的API Key

## 2. 验证发信域名/邮箱
1. 进入 Settings > Sender Authentication
2. 验证您的域名或单个邮箱地址
3. 记录验证后的发信邮箱

## 3. 配置环境变量

### Netlify 部署：
在 Netlify Dashboard > Site settings > Environment variables 添加：
SENDGRID_API_KEY=your_actual_api_key_here
SENDGRID_FROM_EMAIL=your-verified@email.com

### 本地开发：
创建 .env 文件：
SENDGRID_API_KEY=your_actual_api_key_here
SENDGRID_FROM_EMAIL=your-verified@email.com

## 4. 测试邮件发送
确保收件人邮箱是真实有效的邮箱地址