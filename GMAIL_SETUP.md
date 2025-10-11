# Gmail + Nodemailer 配置指南

## 📧 您已完成的配置
✅ Firebase Functions已部署
✅ EMAIL_USER 已设置到Firebase Secret Manager
✅ EMAIL_PASS 已设置到Firebase Secret Manager
✅ 前端已指向Firebase Functions端点

## 🔑 Gmail App Password 设置步骤

### 1. 启用Gmail两步验证
1. 访问 https://myaccount.google.com/
2. 点击左侧 "Security" (安全性)
3. 找到 "2-Step Verification" (两步验证)
4. 按提示启用两步验证

### 2. 生成App Password
1. 在安全设置中找到 "App passwords" (应用专用密码)
2. 点击 "Select app" → 选择 "Mail"
3. 点击 "Select device" → 选择 "Custom name"
4. 输入名称：FIT5032-Project
5. 点击 "Generate"
6. 复制生成的16位密码 (格式类似: abcd efgh ijkl mnop)

### 3. 确认Firebase密钥设置
您刚才已经通过命令行设置了：
- EMAIL_USER: 您的Gmail邮箱地址
- EMAIL_PASS: 刚生成的16位App Password

## ✅ 测试邮件发送
配置完成后，您可以：
1. 在Email页面输入收件人邮箱
2. 填写主题和内容
3. 点击Send测试

## 🔧 故障排除
如果遇到错误：
1. 确认两步验证已启用
2. 确认App Password正确输入（无空格）
3. 确认EMAIL_USER是完整的Gmail地址
4. 检查Firebase Functions日志

## 📝 注意事项
- App Password只显示一次，请妥善保存
- 不要使用Gmail登录密码，必须使用App Password
- 确保Gmail邮箱可以发送外部邮件