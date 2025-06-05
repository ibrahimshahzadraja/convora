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

    if(user.verifyCodeExpiry < Date.now()){
        await user.renewVerifyCode();
        return new ApiResponse("Verify code expired. New code has been sent to your email.", null, false, 400);
    }

    await user.renewVerifyCode();
    return new ApiResponse("Verify code sent to your email", null, true, 200);
}