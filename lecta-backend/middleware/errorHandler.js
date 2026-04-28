// 1. Custom Error კლასი, რომელიც აფართოებს სტანდარტულ Error-ს
export class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true; // მიუთითებს, რომ ეს ჩვენივე გამოწვეული (მოსალოდნელი) შეცდომაა

        // აშორებს კონსტრუქტორის გამოძახებას stack trace-დან უფრო სუფთა ერორებისთვის
        Error.captureStackTrace(this, this.constructor);
    }
}

// 2. გლობალური Error Handler (ეს მიდლვეარი server.js-ის ბოლოში უნდა იყოს)
export const errorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    // დეველოპმენტის დროს გვინდა ბევრი ინფორმაცია, პროდაქშენში - მხოლოდ მესიჯი
    if (process.env.NODE_ENV === 'development') {
        res.status(err.statusCode).json({
            status: err.status,
            error: err,
            message: err.message,
            stack: err.stack
        });
    } else {
        // Production Mode: თუ ერორი "საოპერაციოა" (ჩვენი დაწერილი), გამოგვაქვს მესიჯი
        if (err.isOperational) {
            res.status(err.statusCode).json({
                status: err.status,
                message: err.message
            });
        } else {
            // თუ ერორი უცნობია (მაგ. სინტაქსური შეცდომა ან ბაზის გათიშვა)
            console.error('ERROR 💥', err);
            res.status(500).json({
                status: 'error',
                message: 'რაღაც ძალიან აირია სერვერზე!'
            });
        }
    }
};

// 3. Not Found Handler (როცა იუზერი არასწორ მისამართზე შედის)
export const notFound = (req, res, next) => {
    next(new AppError(`გვერდი ვერ მოიძებნა - ${req.originalUrl}`, 404));
};