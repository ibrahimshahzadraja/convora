import User from "@/models/User";
import auth from "@/helpers/auth";
import ApiResponse from "@/helpers/ApiResponse";
import { dbConnect } from "@/dbConfig/dbConfig";

export async function DELETE(req){
    await dbConnect();

    const authData = await auth(req);
    const userId = req.userId;
    
    if(!authData.isAuthorized || !userId) {
        let response = new ApiResponse("Unauthorized", null, false, 401);

        response.cookies.set('accessToken', '', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            sameSite: 'strict',
            maxAge: 0,
        });
        
        response.cookies.set('refreshToken', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
        maxAge: 0
        });
        return response;
    }

    const user = await User.findByIdAndDelete(userId);

    if(!user){
        return new ApiResponse("User not found", null, false, 400)
    }

    const response = new ApiResponse("User account deleted successfully", null, true, 200);

    response.cookies.set('accessToken', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'strict',
        expires: new Date(0),
    });

    response.cookies.set('refreshToken', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'strict',
        expires: new Date(0),
    });

    return response;

}