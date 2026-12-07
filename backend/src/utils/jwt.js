
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

export const generateAccessToken = (userId) => {
    const jwtPayload = {
        sub: userId,
        jti: randomUUID(),
    }
    const jwtOptions = {
        algorithm: "HS256",
        expiresIn: process.env.ACCESS_TTL,
    }
    const accessToken = jwt.sign(jwtPayload, process.env.JWT_ACCESS_SECRET, jwtOptions);
    return accessToken;
};


export const verifyAccessToken = (token) => {
    const jwtVerification = jwt.verify(token, process.env.JWT_ACCESS_SECRET, { algorithms: ["HS256"] });
    return jwtVerification;

};
