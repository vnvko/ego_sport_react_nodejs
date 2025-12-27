const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

// Send email
const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"EGO Sport" <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email error:', error);
    return { success: false, error: error.message };
  }
};

// Send welcome email
const sendWelcomeEmail = async (user) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; }
        .button { display: inline-block; padding: 12px 30px; background: #f97316; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Chào mừng đến với EGO Sport!</h1>
        </div>
        <div class="content">
          <p>Xin chào <strong>${user.name}</strong>,</p>
          <p>Cảm ơn bạn đã đăng ký tài khoản tại EGO Sport - Nơi cung cấp giày thể thao chính hãng với giá tốt nhất!</p>
          <p>Bạn có thể bắt đầu mua sắm ngay bây giờ:</p>
          <center>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" class="button">Khám phá sản phẩm</a>
          </center>
          <p>Nếu bạn có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ với chúng tôi!</p>
          <p>Trân trọng,<br><strong>Đội ngũ EGO Sport</strong></p>
        </div>
        <div class="footer">
          <p>© 2025 EGO Sport. All rights reserved.</p>
          <p>Email: ${process.env.EMAIL_USER}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: user.email,
    subject: '🎉 Chào mừng đến với EGO Sport!',
    html
  });
};

// Send order confirmation email
const sendOrderConfirmationEmail = async (order) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; }
        .order-info { background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .item { padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
        .total { font-size: 18px; font-weight: bold; color: #f97316; margin-top: 20px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Đơn hàng đã được đặt thành công!</h1>
        </div>
        <div class="content">
          <p>Xin chào <strong>${order.customer_name}</strong>,</p>
          <p>Cảm ơn bạn đã đặt hàng tại EGO Sport! Đơn hàng của bạn đã được xác nhận.</p>
          
          <div class="order-info">
            <p><strong>Mã đơn hàng:</strong> ${order.order_number}</p>
            <p><strong>Ngày đặt:</strong> ${new Date().toLocaleDateString('vi-VN')}</p>
            <p><strong>Địa chỉ giao hàng:</strong><br>${order.shipping_address}, ${order.shipping_district}, ${order.shipping_city}</p>
          </div>

          <h3>Chi tiết đơn hàng:</h3>
          ${order.items.map(item => `
            <div class="item">
              <p><strong>${item.product_name}</strong> ${item.size ? `(Size: ${item.size})` : ''}</p>
              <p>Số lượng: ${item.quantity} x ${item.price.toLocaleString('vi-VN')}₫</p>
            </div>
          `).join('')}

          <p class="total">Tổng cộng: ${order.total.toLocaleString('vi-VN')}₫</p>

          <p>Chúng tôi sẽ liên hệ với bạn sớm để xác nhận đơn hàng.</p>
          <p>Trân trọng,<br><strong>Đội ngũ EGO Sport</strong></p>
        </div>
        <div class="footer">
          <p>© 2025 EGO Sport. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: order.customer_email,
    subject: `✅ Xác nhận đơn hàng #${order.order_number}`,
    html
  });
};

// Send order status update email
const sendOrderStatusEmail = async (order, status) => {
  const statusMessages = {
    processing: 'đang được xử lý',
    completed: 'đã hoàn thành',
    cancelled: 'đã bị hủy'
  };

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f97316; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📦 Cập nhật đơn hàng</h1>
        </div>
        <div class="content">
          <p>Xin chào <strong>${order.customer_name}</strong>,</p>
          <p>Đơn hàng <strong>#${order.order_number}</strong> của bạn ${statusMessages[status]}.</p>
          <p>Cảm ơn bạn đã tin tưởng EGO Sport!</p>
          <p>Trân trọng,<br><strong>Đội ngũ EGO Sport</strong></p>
        </div>
        <div class="footer">
          <p>© 2025 EGO Sport. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: order.customer_email,
    subject: `📦 Cập nhật đơn hàng #${order.order_number}`,
    html
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendOrderConfirmationEmail,
  sendOrderStatusEmail
};