import { dbConnect } from "@/dbConfig/dbConfig";
import User from "@/models/User";
import ApiResponse from "@/helpers/ApiResponse";

export async function GET(req){
    await dbConnect();

    const userId = await req.cookies.get('userId')?.value;

    const user = await User.findOne({_id: userId});
    if(!user){
        return new ApiResponse("User not found", {hasUserId: false}, false, 404);
    }

    if(user.isVerified){
        return new ApiResponse("User is already verified", null, false, 400);
    }

    if (user.verifyCodeAttempts <= 0 && user.verifyCodeAttemptsResetAt > Date.now()) {
        return new ApiResponse("You have exceeded the number of attempts. Please wait before requesting a new code.", null, false, 429);
    }

    if (user.verifyCodeAttemptsResetAt < Date.now()) {
        user.verifyCodeAttempts = 3;
        user.verifyCodeAttemptsResetAt = Date.now() + 10 * 60 * 1000;
        await user.save();
    }

    if(user.verifyCodeExpiry < Date.now()) {
        try {
            await user.renewVerifyCode();
            return new ApiResponse("Verify code expired. New code has been sent...", null, false, 400);
        } catch (err) {
            return new ApiResponse(err.message, null, false, 429);
        }
    }

    try {
        await user.renewVerifyCode();
    } catch (err) {
        return new ApiResponse(err.message, null, false, 429);
    }

    return new ApiResponse("Verification code sent to your email", null, true, 200);
}