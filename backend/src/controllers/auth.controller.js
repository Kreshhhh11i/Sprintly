import { changePasswordService, forgotPasswordService, loginUserService, logoutAllSessionsService, logoutCurrentSessionService, refreshAccessTokenService, registerUserService, resendVerificationEmailService, resetPasswordService, verifyEmailService } from "../services/Auth.Service.js";

export const registerUserController = async (req, res) => {
    const result = await registerUserService(req.validated.body);
    return res.status(201).json({
        success: true,
        message: result.message,
        data: {
            id: result.id,
            emailSent: result.emailSent
        }
    })

};

export const verifyEmailController = async (req, res) => {

    const result = await verifyEmailService(req.validated.body);
    return res.status(200).json({
        success: true,
        message: result.message,
    });
};

export const resendVerificationEmailController = async (req, res) => {
    const result = await resendVerificationEmailService(req.validated.body);

    return res.status(200).json({
        success: true,
        message: result.message
    });
};


export const loginUserController = async (req, res, next) => {
    try {
        const result = await loginUserService(req.validated.body);
        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/v1/auth"
        };
        res.cookie("refreshToken", result.refreshToken, cookieOptions);
        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: result.user,
                accessToken: result.accessToken
            }
        });

    } catch (error) {
        next(error);
    }
};


export const getCurrentUserController = (req, res) => {
    const user = req.user;
    return res.status(200).json({
        success: true,
        message: "current user fetched successfully",
        data: {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            }
        }
    })
};


export const refreshAccessTokenController = async (req, res, next) => {
    try {
        const rawRefreshToken = req.cookies?.refreshToken;
        const result = await refreshAccessTokenService(rawRefreshToken)
        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/v1/auth"
        };
        res.cookie("refreshToken", result.refreshToken, cookieOptions);


        return res.status(200).json({
            success: true,
            message: "Access token refreshed successfully",
            data: {
                accessToken: result.accessToken,
            }
        })

    } catch (error) {
        next(error);
    }
};


export const logoutCurrentSessionController = async (req, res) => {
    const rawRefreshToken = req.cookies?.refreshToken;
    const result = await logoutCurrentSessionService(rawRefreshToken);

    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/v1/auth"
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully",

    })

};


export const logoutAllSessionsController = async (req, res) => {
    const userId = req.user.id;
    const result = await logoutAllSessionsService(userId);
    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/v1/auth"
    });
    return res.status(200).json({
        success: true,
        message: "Logged out from all devices successfully",
        data: {
            revokedCount: result.revokedCount,
        }
    })

};

export const forgotPasswordController = async (req, res) => {
    const result = await forgotPasswordService(req.validated.body);

    return res.status(200).json({
        success: true,
        message: result
    });
};

export const resetPasswordController = async (req, res) => {
    const result = await resetPasswordService(req.validated.body);

    return res.status(200).json({
        success: true,
        message: result
    });

};

export const changePasswordController = async (req, res) => {
    const userId = req.user.id;
    const refreshToken = req.cookies?.refreshToken;

    const result = await changePasswordService({
        data: req.validated.body,
        userId,
        refreshToken
    });
    return res.status(200).json({
        success: true,
        message: result
    });

};



