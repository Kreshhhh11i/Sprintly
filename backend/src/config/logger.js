import pino from "pino";

const logger = pino({
    redact: {
        paths: [
            "req.headers.authorization",
            "req.headers.cookie",
            'res.headers["set-cookie"]'
        ],
        censor: "[Redacted]"
    }
});
export default logger;