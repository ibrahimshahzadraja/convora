import { dbConnect } from "@/dbConfig/dbConfig";
import User from "@/models/User";
import ApiResponse from "@/helpers/ApiResponse";
import { generateAccessAndRefreshToken } from "@/utils/generateTokens";

export async function POST(req) {
    await dbConnect();

    const {verifyCode} = await req.json();
    const userId = await req.cookies.get('userId')?.value;

    if(!verifyCode){
        return new ApiResponse("Verify code is required", null, false, 400);
    }

    const user = await User.findOne({_id: userId});
    if(!user){
        return new ApiResponse("User not found", {hasUserId: false}, false, 404);
    }

    if(user.isVerified){
        return new ApiResponse("User is already verified", null, false, 400);
    }

    if(user.verifyCodeExpiry < Date.now()){
        await user.renewVerifyCode(true);
        return new ApiResponse("Verify code expired. New code has been sent to your email.", null, false, 400);
    }

    if (user.verifyCodeAttemptsResetAt < Date.now()) {
        user.verifyCodeAttempts = 3;
        user.verifyCodeAttemptsResetAt = Date.now() + 10 * 60 * 1000;
        await user.save();
    }

    if (user.verifyCodeAttempts <= 0) {
        return new ApiResponse("Verify code attempts exceeded. Please try again after 10 minutes.", null, false, 429);
    }

    const isVerifyCodeCorrect = await user.isVerifyCodeCorrect(verifyCode);
    if(!isVerifyCodeCorrect){
        user.verifyCodeAttempts -= 1;
        await user.save();
        return new ApiResponse("Verify code is incorrect. Please try again!", null, false, 400);
    }
    
    user.isVerified = true;
    user.verifyCodeAttempts = 3;
    user.verifyCodeAttemptsResetAt = null;
    const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id);
    await user.save();

    const response = new ApiResponse("User verified successfully", null, true, 200);
    response.cookies.set('accessToken', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'strict',
        maxAge: 3 * 24 * 60 * 60,
    });
    
    response.cookies.set('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    sameSite: 'lax',
    maxAge: 365 * 24 * 60 * 60
    });
    
    response.cookies.set('userId', "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    sameSite: 'strict',
    maxAge: 0
    });

    return response;
}