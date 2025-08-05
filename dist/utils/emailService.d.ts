interface EmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}
declare class EmailService {
    private transporter;
    constructor();
    /**
     * Send email
     */
    sendEmail(options: EmailOptions): Promise<boolean>;
    /**
     * Send welcome email to new users
     */
    sendWelcomeEmail(to: string, name: string): Promise<boolean>;
    /**
     * Send password reset email
     */
    sendPasswordResetEmail(to: string, name: string, resetToken: string): Promise<boolean>;
    /**
     * Send email verification email
     */
    sendEmailVerificationEmail(to: string, name: string, verificationToken: string): Promise<boolean>;
    /**
     * Send item sold notification to seller
     */
    sendItemSoldNotification(sellerEmail: string, sellerName: string, itemTitle: string, buyerName: string): Promise<boolean>;
    /**
     * Send purchase confirmation to buyer
     */
    sendPurchaseConfirmation(buyerEmail: string, buyerName: string, itemTitle: string, sellerName: string): Promise<boolean>;
    /**
     * Test email configuration
     */
    testConnection(): Promise<boolean>;
}
declare const _default: EmailService;
export default _default;
//# sourceMappingURL=emailService.d.ts.map