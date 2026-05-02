import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    // დიზაინის შაბლონი
    const htmlLayout = `
    <div style="background-color: #f4f7ff; padding: 50px 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
        <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); overflow: hidden; border: 1px solid #eef2f6;">
            
            <!-- Header -->
            <div style="background-color: #2563eb; padding: 30px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 26px; letter-spacing: 2px; font-weight: bold;">LECTA</h1>
            </div>

            <!-- Body -->
            <div style="padding: 40px; text-align: center;">
                <h2 style="color: #1e293b; margin-bottom: 20px; font-size: 20px;">${options.subject}</h2>
                <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                    Hello, <br>
                    Please use the following security code for your request. 
                    <strong>This code is valid for 10 minutes.</strong>
                </p>
                
                <!-- OTP Display -->
                <div style="margin: 30px 0; padding: 20px; background-color: #f8fafc; border: 2px dashed #2563eb; border-radius: 10px;">
                    <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #2563eb;">
                        ${options.message.replace(/\D/g, '')}
                    </span>
                </div>

                <p style="color: #94a3b8; font-size: 13px; margin-top: 25px;">
                    If you did not request this code, please ignore this email or contact support.
                </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #f1f5f9;">
                <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                    &copy; ${new Date().getFullYear()} Lecta App. All rights reserved.
                </p>
            </div>
        </div>
    </div>
    `;

    const mailOptions = {
        from: `Lecta App <${process.env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        text: options.message, 
        html: htmlLayout // აქ ჩაჯდა ჩვენი დიზაინი
    };

    await transporter.sendMail(mailOptions);
};

export default sendEmail;