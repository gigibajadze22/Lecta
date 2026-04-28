import express from 'express';
import { 
    getMe, 
    login, 
    register, 
    verifyOTP, 
    forgotPassword, 
    resetPassword,
    resendOTP // <-- დაამატე იმპორტი
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', resendOTP); // <-- დაამატე ეს ხაზი

router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router.get('/me', protect, getMe); 

export default router;