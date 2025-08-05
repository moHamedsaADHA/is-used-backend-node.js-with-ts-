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
            host: process.env.EMAIL_HOST || 'smtp-relay.brevo.com',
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
     * Send item sold notification email
     */
    async sendItemSoldNotification(to, sellerName, itemTitle, buyerName) {
        const subject = `Your item "${itemTitle}" has been sold!`;
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Congratulations! Your item has been sold!</h2>
        <p>Hello ${sellerName},</p>
        <p>Great news! Your item <strong>"${itemTitle}"</strong> has been purchased by ${buyerName}.</p>
        <p>Please coordinate with the buyer for payment and delivery details.</p>
        <p>Thank you for using Is-Used Marketplace!</p>
        <p>Best regards,<br>The Is-Used Marketplace Team</p>
      </div>
    `;
        const text = `
      Congratulations! Your item has been sold!
      
      Hello ${sellerName},
      
      Great news! Your item "${itemTitle}" has been purchased by ${buyerName}.
      
      Please coordinate with the buyer for payment and delivery details.
      
      Thank you for using Is-Used Marketplace!
      
      Best regards,
      The Is-Used Marketplace Team
    `;
        return this.sendEmail({ to, subject, html, text });
    }
    /**
     * Send purchase confirmation email
     */
    async sendPurchaseConfirmation(to, buyerName, itemTitle, sellerName) {
        const subject = `Purchase Confirmation - "${itemTitle}"`;
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Purchase Confirmation</h2>
        <p>Hello ${buyerName},</p>
        <p>Thank you for your purchase! You have successfully bought <strong>"${itemTitle}"</strong> from ${sellerName}.</p>
        <p>The seller will contact you soon to arrange payment and delivery.</p>
        <p>Thank you for using Is-Used Marketplace!</p>
        <p>Best regards,<br>The Is-Used Marketplace Team</p>
      </div>
    `;
        const text = `
      Purchase Confirmation - "${itemTitle}"
      
      Hello ${buyerName},
      
      Thank you for your purchase! You have successfully bought "${itemTitle}" from ${sellerName}.
      
      The seller will contact you soon to arrange payment and delivery.
      
      Thank you for using Is-Used Marketplace!
      
      Best regards,
      The Is-Used Marketplace Team
    `;
        return this.sendEmail({ to, subject, html, text });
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