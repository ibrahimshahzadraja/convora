import User from "@/models/User";
import { generateAccessAndRefreshToken } from "@/utils/generateTokens";
import jwt from "jsonwebtoken";
import { dbConnect } from "@/dbConfig/dbConfig";
import { NextResponse } from 'next/server';

export async function GET(req) {
    await dbConnect();

    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) {
        return NextResponse.json({ message: "Refresh token is required", success: false }, { status: 400 });
    }

    try {
        const decodedToken = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
        const user = await User.findById(decodedToken?._id);
        
        if (!user) {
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

        const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);

        const response = NextResponse.json({
            message: "Token refreshed successfully",
            success: true,
            accessToken: accessToken,
            refreshToken: refreshToken
        }, { status: 200 });
        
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
            sameSite: 'strict',
            maxAge: 365 * 24 * 60 * 60,
        });
        
        return response;
        

    } catch (error) {
        console.error("Token verification failed", error);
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
}
