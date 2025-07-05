import ApiResponse from "@/helpers/ApiResponse";
import { dbConnect } from "@/dbConfig/dbConfig";
import Chat from "@/models/Chat";
import auth from "@/helpers/auth";
import mongoose from "mongoose";
import Message from "@/models/Message";

export async function POST(req) {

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

    const { chatname, password } = await req.json();

    if(!chatname){
        return new ApiResponse("Chatname is required", null, false, 400);
    }

    if(!password){
        return new ApiResponse("Password is required", null, false, 400);
    }
    
    const chat = await Chat.findOne({chatname});
    
    if(!chat){
        return new ApiResponse("Chat not found", null, false, 400);
    }

    const isPasswordCorrect = await chat.comparePassword(password);

    if(!isPasswordCorrect){
        return new ApiResponse("Wrong password", null, false, 400);
    }

    if(chat.members.includes(userId) || chat.owner.toString() == userId){
        return new ApiResponse("Already a member", null, false, 400);
    }
    
    if(chat.banned.includes(new mongoose.Types.ObjectId(userId))){
        return new ApiResponse("User is banned", null, false, 400);
    }

    chat.members.push(userId);
    await chat.save();

    const message = new Message({
        text: `${authData.username} joined the chat`,
        id: "NULL",
        isSystemMessage: true,
        sendTo: chat._id,
        sendBy: new mongoose.Types.ObjectId(userId)
    });
    await message.save();

    const response = new ApiResponse("Room joined successfully", {profilePicture: chat.profilePicture}, true, 200);

    if(authData.tokenChanged){
		response.cookies.set('accessToken', authData.accessToken, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			path: '/',
			sameSite: 'strict',
			maxAge: 3 * 24 * 60 * 60,
		});
		
		response.cookies.set('refreshToken', authData.refreshToken, {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		path: '/',
		sameSite: 'lax',
		maxAge: 365 * 24 * 60 * 60
		});
	}

    return response;

}