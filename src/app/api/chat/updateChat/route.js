import { dbConnect } from "@/dbConfig/dbConfig";
import ApiResponse from "@/helpers/ApiResponse";
import User from "@/models/User";
import mongoose from "mongoose";
import auth from "@/helpers/auth";
import { uploadOnCloudinary } from "@/lib/uploadOnCloudinary";
import Chat from "@/models/Chat";
import fileSchema from "@/schemas/fileSchema";
import Message from "@/models/Message";

export async function POST(req){
    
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

    const formData = await req.formData();
    const convoname = formData.get('convoname');
    const password = formData.get('password');
    const profilePicture = formData.get('profilePicture');
    const description = formData.get('description');
    const chatname = formData.get('chatname');

    let isChatnameChanged = false;
    let isProfilePictureChanged = false;
    let isDescriptionChanged = false;

    const user = await User.findOne({_id: new mongoose.Types.ObjectId(userId)});

    if(!user){
        return new ApiResponse("User not found", null, false, 400)
    }
    
    const chat = await Chat.findOne({chatname});
    
    if(!chat){
        return new ApiResponse("Chat not found", null, false, 400)
    }
    
    if(!(chat.owner.toString() == userId || chat.admins.includes(new mongoose.Types.ObjectId(userId)))){
        return new ApiResponse("Access denied", {isAuthorized: false}, false, 400)
    }

    if(convoname){
        if(typeof convoname !== 'string'){
            return new ApiResponse("Chatname must be a string", null, false, 400);
        }
        if(convoname.length < 6 || convoname.length > 20){
            return new ApiResponse("Chatname must be between 6 and 20 characters", null, false, 400);
        }
        const chatWithSameName = await Chat.findOne({chatname: convoname, _id: {$ne: chat._id}});
        if(chatWithSameName){
            return new ApiResponse("Chat with this name already exists", null, false, 400)
        }
        isChatnameChanged = true;
    }

    if(description){
        if(typeof description !== 'string'){
            return new ApiResponse("Description must be a string", null, false, 400);
        }
        if(description.length > 200){
            return new ApiResponse("Description cannot exceed 200 characters", null, false, 400);
        }
        chat.description = description;
        isDescriptionChanged = true;
    }

    let url;
    if(profilePicture.size){
        let error = fileSchema(profilePicture, 3, "Image");
        if(error){
            return new ApiResponse(error, null, false, 500);
        }
        url = await uploadOnCloudinary(profilePicture, 'image');
        isProfilePictureChanged = true;
    }

    if(isChatnameChanged){
        chat.chatname = convoname;
    }
    if(isProfilePictureChanged){
        chat.profilePicture = url;
    }
    if(password){
        if(typeof password !== 'string'){
            return new ApiResponse("Password must be a string", null, false, 400);
        }
        if(password.length < 8 || password.length > 20){
            return new ApiResponse("Password must be between 8 and 20 characters", null, false, 400);
        }
        chat.password = password;
    }

    await chat.save();

    let text;

    if(isChatnameChanged && isProfilePictureChanged && isDescriptionChanged){
        text = `${authData.username} updated chat profile`
    } else if(isChatnameChanged){
        text = `${authData.username} changed chatname from ${chatname} to ${convoname}`
    } else if(isProfilePictureChanged){
        text = `${authData.username} updated chat profile picture`
    } else if(isDescriptionChanged){
        text = `${authData.username} updated chat description`
    } else{
        text = `${authData.username} updated chat profile`
    }

    const message = new Message({
        text,
        id: "NULL",
        isSystemMessage: true,
        sendTo: chat._id,
        sendBy: new mongoose.Types.ObjectId(userId)
    });
    await message.save();

    const response = new ApiResponse("Chat updated successfully", {chatname: chat.chatname, profilePicture: chat.profilePicture, user: user.username, isProfilePictureChanged, isChatnameChanged, isDescriptionChanged}, true, 200);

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