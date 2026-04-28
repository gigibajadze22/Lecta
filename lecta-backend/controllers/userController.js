import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import sendEmail from '../utils/sendMailer.js';
import { AppError } from '../middleware/errorHandler.js';

const prisma = new PrismaClient();

// დამხმარე ფუნქცია OTP-ს გაგზავნისთვის (რომ კოდი არ გავიმეოროთ)
const sendVerificationEmail = async (email, otp) => {
    await sendEmail({
        email,
        subject: 'Lecta - ვერიფიკაციის კოდი',
        message: `თქვენი ვერიფიკაციის კოდია: ${otp}`
    });
};

// 1. რეგისტრაცია
export const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existingUser) return next(new AppError('ეს მეილი უკვე დაკავებულია', 400));

        const hashedPassword = await bcrypt.hash(password, 12);
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        await prisma.user.create({
            data: {
                name,
                email: normalizedEmail,
                password: hashedPassword,
                otpCode: otp,
                otpExpires: new Date(Date.now() + 10 * 60 * 1000),
                isVerified: false
            }
        });

        await sendVerificationEmail(normalizedEmail, otp);
        res.status(201).json({ status: 'success', message: "კოდი გაიგზავნა მეილზე" });
    } catch (error) { next(error); }
};

// 2. ვერიფიკაცია
export const verifyOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;
        const normalizedEmail = email.toLowerCase().trim();
        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

        if (!user || user.otpCode?.toString() !== otp?.toString() || user.otpExpires < new Date()) {
            return next(new AppError('არასწორი ან ვადაგასული კოდი', 400));
        }

        await prisma.user.update({
            where: { email: normalizedEmail },
            data: { isVerified: true, otpCode: null, otpExpires: null }
        });

        res.status(200).json({ status: 'success', message: 'ვერიფიკაცია წარმატებულია' });
    } catch (error) { next(error); }
};

// 3. ლოგინი (შესწორებული შენი ლოგიკით)
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = email.toLowerCase().trim();
        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return next(new AppError('მეილი ან პაროლი არასწორია', 401));
        }

        // ⚡ თუ იუზერი არაა ვერიფიცირებული, ვაგენერირებთ ახალ კოდს და ვაგზავნით
        if (!user.isVerified) {
            const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
            
            await prisma.user.update({
                where: { email: normalizedEmail },
                data: {
                    otpCode: newOtp,
                    otpExpires: new Date(Date.now() + 10 * 60 * 1000)
                }
            });

            await sendVerificationEmail(normalizedEmail, newOtp);

            // ვაბრუნებთ 403 სტატუსს, რომ ფრონტმა იცოდეს გადაყვანა
            return res.status(403).json({ 
                status: 'fail', 
                message: 'გთხოვთ, გაიაროთ ვერიფიკაცია. ახალი კოდი გაიგზავნა მეილზე.',
                isVerified: false 
            });
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '30d' });
        res.status(200).json({ status: 'success', token, user: { id: user.id, name: user.name, isVerified: user.isVerified } });
    } catch (error) { next(error); }
};

// ⚡ ახალი ფუნქცია: OTP-ს ხელახლა გაგზავნა (ფრონტენდისთვის)
export const resendOTP = async (req, res, next) => {
    try {
        const { email } = req.body;
        const normalizedEmail = email.toLowerCase().trim();
        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

        if (!user) return next(new AppError('მომხმარებელი ვერ მოიძებნა', 404));

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        await prisma.user.update({
            where: { email: normalizedEmail },
            data: {
                otpCode: otp,
                otpExpires: new Date(Date.now() + 10 * 60 * 1000)
            }
        });

        await sendVerificationEmail(normalizedEmail, otp);
        res.status(200).json({ status: 'success', message: 'ახალი კოდი გაიგზავნა მეილზე' });
    } catch (error) { next(error); }
};

// ... დანარჩენი ფუნქციები (forgotPassword, resetPassword, getMe) უცვლელია
export const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        const normalizedEmail = email.toLowerCase().trim();
        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (!user) return next(new AppError('მომხმარებელი ვერ მოიძებნა', 404));

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        await prisma.user.update({
            where: { email: normalizedEmail },
            data: { otpCode: otp, otpExpires: new Date(Date.now() + 10 * 60 * 1000) }
        });

        await sendEmail({
            email: normalizedEmail,
            subject: 'Lecta - პაროლის აღდგენა',
            message: `თქვენი აღდგენის კოდია: ${otp}`
        });

        res.json({ status: 'success', message: "აღდგენის კოდი გაიგზავნა მეილზე" });
    } catch (error) { next(error); }
};

export const resetPassword = async (req, res, next) => {
    try {
        const { email, otp, newPassword } = req.body;
        const normalizedEmail = email.toLowerCase().trim();
        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

        if (user && user.otpCode?.toString() === otp?.toString() && user.otpExpires > new Date()) {
            const hashedPassword = await bcrypt.hash(newPassword, 12);
            await prisma.user.update({
                where: { email: normalizedEmail },
                data: { password: hashedPassword, otpCode: null, otpExpires: null }
            });
            res.json({ status: 'success', message: "პაროლი წარმატებით შეიცვალა" });
        } else {
            return next(new AppError('კოდი არასწორია ან ვადაგასულია', 400));
        }
    } catch (error) { next(error); }
};

export const getMe = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true, name: true, email: true, createdAt: true,
                _count: { select: { folders: true, notes: true } }
            }
        });
        if (!user) return next(new AppError('მომხმარებელი ვერ მოიძებნა', 404));
        res.status(200).json({ status: 'success', data: user });
    } catch (error) { next(error); }
};