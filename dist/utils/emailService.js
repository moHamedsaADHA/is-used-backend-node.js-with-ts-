"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer_1 = __importDefault(require("nodemailer"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
class EmailService {
    constructor() {
        this.transporter = nodemailer_1.default.createTransport({
            host: process.env.EMAIL_HOST || '-relay.brevo.com',
            port: parseInt(process.env.EMAIL_PORT || '587'),
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });
    }
    /**
     * Send email
     */
    async sendEmail(options) {
        try {
            const mailOptions = {
                from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
                to: options.to,
                subject: options.subject,
                html: options.html,
                text: options.text || '',
            };
            const info = await this.transporter.sendMail(mailOptions);
            console.log('Email sent successfully:', info.messageId);
            return true;
        }
        catch (error) {
            console.error('Error sending email:', error);
            return false;
        }
    }
    /**
     * Send welcome email to new users
     */
    async sendWelcomeEmail(to, name) {
        const subject = 'Welcome to Is-Used Marketplace!';
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to Is-Used Marketplace!</h2>
        <p>Hello ${name},</p>
        <p>Thank you for joining our marketplace community! You can now:</p>
        <ul>
          <li>Browse and purchase used items</li>
          <li>List your own items for sale</li>
          <li>Connect with buyers and sellers</li>
        </ul>
        <p>If you have any questions, feel free to contact our support team.</p>
        <p>Happy trading!</p>
        <p>Best regards,<br>The Is-Used Marketplace Team</p>
      </div>
    `;
        const text = `
      Welcome to Is-Used Marketplace!
      
      Hello ${name},
      
      Thank you for joining our marketplace community! You can now:
      - Browse and purchase used items
      - List your own items for sale
      - Connect with buyers and sellers
      
      If you have any questions, feel free to contact our support team.
      
      Happy trading!
      
      Best regards,
      The Is-Used Marketplace Team
    `;
        return this.sendEmail({ to, subject, html, text });
    }
    /**
     * Send password reset email
     */
    async sendPasswordResetEmail(to, name, resetToken) {
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
        const subject = 'Password Reset Request - Is-Used Marketplace';
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset Request</h2>
        <p>Hello ${name},</p>
        <p>You have requested to reset your password for your Is-Used Marketplace account.</p>
        <p>Click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" 
             style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p>Or copy and paste this link in your browser:</p>
        <p style="word-break: break-all; color: #666;">${resetUrl}</p>
        <p><strong>This link will expire in 10 minutes.</strong></p>
        <p>If you didn't request this password reset, please ignore this email.</p>
        <p>Best regards,<br>The Is-Used Marketplace Team</p>
      </div>
    `;
        const text = `
      Password Reset Request - Is-Used Marketplace
      
      Hello ${name},
      
      You have requested to reset your password for your Is-Used Marketplace account.
      
      Click this link to reset your password: ${resetUrl}
      
      This link will expire in 10 minutes.
      
      If you didn't request this password reset, please ignore this email.
      
      Best regards,
      The Is-Used Marketplace Team
    `;
        return this.sendEmail({ to, subject, html, text });
    }
    /**
     * Send email verification email
     */
    async sendEmailVerificationEmail(to, name, verificationToken) {
        const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
        const subject = 'Verify Your Email - Is-Used Marketplace';
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Verify Your Email Address</h2>
        <p>Hello ${name},</p>
        <p>Thank you for registering with Is-Used Marketplace! Please verify your email address to complete your registration.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" 
             style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Verify Email
          </a>
        </div>
        <p>Or copy and paste this link in your browser:</p>
        <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
        <p>If you didn't create this account, please ignore this email.</p>
        <p>Best regards,<br>The Is-Used Marketplace Team</p>
      </div>
    `;
        const text = `
      Verify Your Email Address - Is-Used Marketplace
      
      Hello ${name},
      
      Thank you for registering with Is-Used Marketplace! Please verify your email address to complete your registration.
      
      Click this link to verify your email: ${verificationUrl}
      
      If you didn't create this account, please ignore this email.
      
      Best regards,
      The Is-Used Marketplace Team
    `;
        return this.sendEmail({ to, subject, html, text });
    }
    /**
     * Send item sold notification to seller
     */
    async sendItemSoldNotification(sellerEmail, sellerName, itemTitle, buyerName) {
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #28a745;">تم بيع منتجك!</h2>
        
        <p>مرحباً ${sellerName},</p>
        
        <p>نود إعلامك بأن منتجك "<strong>${itemTitle}</strong>" قد تم بيعه بنجاح!</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #495057; margin-top: 0;">تفاصيل البيع:</h3>
          <p><strong>المنتج:</strong> ${itemTitle}</p>
          <p><strong>المشتري:</strong> ${buyerName}</p>
          <p><strong>تاريخ البيع:</strong> ${new Date().toLocaleDateString('ar-SA')}</p>
        </div>
        
        <p>يمكنك الآن التواصل مع المشتري لترتيب تسليم المنتج.</p>
        
        <p>شكراً لاستخدامك منصة Is-Used!</p>
        
        <hr style="border: none; border-top: 1px solid #dee2e6; margin: 30px 0;">
        <p style="color: #6c757d; font-size: 12px;">
          هذا إشعار تلقائي من منصة Is-Used للبيع والشراء
        </p>
      </div>
    `;
        return this.sendEmail({
            to: sellerEmail,
            subject: `تم بيع منتجك: ${itemTitle}`,
            html,
            text: `تم بيع منتجك "${itemTitle}" للمشتري ${buyerName}`
        });
    }
    /**
     * Send purchase confirmation to buyer
     */
    async sendPurchaseConfirmation(buyerEmail, buyerName, itemTitle, sellerName) {
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #007bff;">تأكيد الشراء</h2>
        
        <p>مرحباً ${buyerName},</p>
        
        <p>تأكيد شرائك للمنتج "<strong>${itemTitle}</strong>" تم بنجاح!</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #495057; margin-top: 0;">تفاصيل الشراء:</h3>
          <p><strong>المنتج:</strong> ${itemTitle}</p>
          <p><strong>البائع:</strong> ${sellerName}</p>
          <p><strong>تاريخ الشراء:</strong> ${new Date().toLocaleDateString('ar-SA')}</p>
        </div>
        
        <p>سيتواصل معك البائع قريباً لترتيب استلام المنتج.</p>
        
        <p>نشكرك لاستخدام منصة Is-Used!</p>
        
        <hr style="border: none; border-top: 1px solid #dee2e6; margin: 30px 0;">
        <p style="color: #6c757d; font-size: 12px;">
          هذا إشعار تلقائي من منصة Is-Used للبيع والشراء
        </p>
      </div>
    `;
        return this.sendEmail({
            to: buyerEmail,
            subject: `تأكيد شراء: ${itemTitle}`,
            html,
            text: `تم تأكيد شرائك للمنتج "${itemTitle}" من البائع ${sellerName}`
        });
    }
    /**
     * Test email configuration
     */
    async testConnection() {
        try {
            await this.transporter.verify();
            console.log('Email service is ready to send emails');
            return true;
        }
        catch (error) {
            console.error('Email service configuration error:', error);
            return false;
        }
    }
}
exports.default = new EmailService();
//# sourceMappingURL=emailService.js.map