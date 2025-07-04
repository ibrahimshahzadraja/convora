import Message from "@/models/Message";
import { dbConnect } from "@/dbConfig/dbConfig";
import ApiResponse from "@/helpers/ApiResponse";
import mongoose from "mongoose";
import Chat from "@/models/Chat";
import auth from "@/helpers/auth";
import User from "@/models/User";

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

    const { text, chatname, replyId, id, replyUsername } = await req.json();

    if(!text){
        return new ApiResponse("Message body is required", null, false, 400);
    }

    if(!chatname){
        return new ApiResponse("Chatname is required", null, false, 400);
    }

    if(!id){
        return new ApiResponse("Message id is required", null, false, 400);
    }

    const chat = await Chat.aggregate([
        {
            $match: {chatname}
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "ownerDetails"
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "members",
                foreignField: "_id",
                as: "membersArray"
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "banned",
                foreignField: "_id",
                as: "bannedArray"
            }
        },
        {
            $addFields: {
                isOwner: { $eq: ["$owner", new mongoose.Types.ObjectId(userId)] },
                isMember: { $in: [new mongoose.Types.ObjectId(userId), "$members"] },
                isBanned: { $in: [new mongoose.Types.ObjectId(userId), "$banned"] }
            }
        },
        {
            $addFields: {
                memberUsernames: {
                    $concatArrays: [
                        [{ $arrayElemAt: ["$ownerDetails.username", 0] }],
                        "$membersArray.username"
                    ]
                },
                bannedUsernames: "$bannedArray.username",
            },
        },
        {
            $project:{
                _id: 1,
                isOwner: 1,
                isMember: 1,
                isBanned: 1,
                memberUsernames: 1,
                bannedUsernames: 1
            }
        }
    ]).then(res => res[0]);

    if(!(chat.isOwner || chat.isMember) || chat.isBanned){
        return new ApiResponse("You cannot message in this chat", null, false, 400);
    }

    let message;

    if(replyId){
        if(!chat.memberUsernames.includes(replyUsername) || chat.bannedUsernames.includes(replyUsername)){
            return new ApiResponse("You cannot reply to a person that does not exists", null, false, 400);
        }
        message = new Message({
            id,
            text,
            replyTo: replyId,
            replyUsername,
            sendTo: chat._id,
            sendBy: new mongoose.Types.ObjectId(userId)
        });
    } else{
        message = new Message({
            id,
            text,
            replyUsername,
            sendTo: chat._id,
            sendBy: new mongoose.Types.ObjectId(userId)
        });
    }

    await message.save();

    const response = new ApiResponse("Message sent successfully", null, true, 200);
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