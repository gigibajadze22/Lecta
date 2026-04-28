import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler.js';

export const protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return next(new AppError('გთხოვთ გაიაროთ ავტორიზაცია', 401));
        }

        // ტოკენის შემოწმება
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // მომხმარებლის ID-ს მიბმა რექვესთზე
        req.user = { id: decoded.id };
        next();
    } catch (error) {
        return next(new AppError('ტოკენი არასწორია ან ვადაგასული', 401));
    }
};