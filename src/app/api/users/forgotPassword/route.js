import ApiResponse from "@/helpers/ApiResponse"
import User from "@/models/User"
import { dbConnect } from "@/dbConfig/dbConfig";
import { sendEmail } from "@/lib/resend";

export async function POST(req) {

    await dbConnect();

    const { email } = await req.json();

    if (!email) {
        return new ApiResponse("Email is required", null, false, 400);
    }

    const user = await User.findOne({ email });

    if (!user) {
        return new ApiResponse("User not found", null, false, 404);
    }

    const verifyCode = Math.floor(100000 + Math.random() * 900000);

    await sendEmail(user.email, verifyCode);

    user.verifyCode = verifyCode;
    user.isVerified = false;
    await user.save();

    const response = new ApiResponse("Verification code sent to email", { email: user.email }, true, 200);

    response.cookies.set('userId', user._id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'strict',
        maxAge: 3600
    });

    return response;

}