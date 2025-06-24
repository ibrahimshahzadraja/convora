import { dbConnect } from "@/dbConfig/dbConfig";
import ApiResponse from "@/helpers/ApiResponse";
import auth from "@/helpers/auth";
import Message from "@/models/Message";
import Chat from "@/models/Chat";
import { uploadOnCloudinary } from "@/lib/uploadOnCloudinary";
import mongoose from "mongoose";
import fileSchema from "@/schemas/fileSchema";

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

    const formData = await req.formData();
    const file = formData.get('file');
    const chatname = formData.get('chatname');
    const id = formData.get('id');
    const replyId = formData.get('replyId');
    const replyUsername = formData.get('replyUsername');
    const type = formData.get('type');
    let image = "", voice = "", fileUrl = "", video = "";

    if(!file){
        return new ApiResponse("File not found", null, false, 400);
    }

    if (!type || !['image', 'voice', 'file', 'video'].includes(type)) {
        return new ApiResponse("Invalid type", null, false, 400);
    }

    if(!chatname){
        return new ApiResponse("Chatname is required", null, false, 400);
    }
    
    if(!id){
        return new ApiResponse("Message Id is missing", null, false, 400);
    }
    
    if(type == "image"){
        let error = fileSchema(file, 3, "Image");
        if(error){
            return new ApiResponse(error, null, false, 400);
        }
        image = await uploadOnCloudinary(file, type);
    } else if(type == "video"){
        let error = fileSchema(file, 20, "Video");
        if(error){
            return new ApiResponse(error, null, false, 400);
        }
        video = await uploadOnCloudinary(file, type);
    } else if(type == "voice"){
        let error = fileSchema(file, 10, "Audio");
        if(error){
            return new ApiResponse(error, null, false, 400);
        }
        voice = await uploadOnCloudinary(file, type);
    } else if(type == "file"){
        if(file.size){
            if(file.size > 10 * 1024 * 1024){
                return new ApiResponse("File size must be less than 10MB", null, false, 400);
            }
            if(!file.type.startsWith("application/") && !file.type.startsWith("text/") && !file.type.startsWith("image/") && !file.type.startsWith("video/") && !file.type.startsWith("audio/")){
                return new ApiResponse("File type not supported", null, false, 400);
            }
        }
        fileUrl = await uploadOnCloudinary(file, type);
    }
    

    if(!image && !voice && !fileUrl && !video) {
        return new ApiResponse("Error uploading file", null, false, 500);
    }

    const chat = await Chat.findOne({chatname});

    if(type == "voice"){
        const message = new Message({
            id,
            replyTo: replyId,
            replyUsername,
            voice,
            sendTo: chat._id,
            sendBy: new mongoose.Types.ObjectId(userId)
        });
        await message.save();
    } else if(type == "video"){
        const message = new Message({
            id,
            replyTo: replyId,
            replyUsername,
            video: {videoUrl: video, videoName: file.name},
            sendTo: chat._id,
            sendBy: new mongoose.Types.ObjectId(userId)
        });
        await message.save();
    } else if(type == "file"){
        const message = new Message({
            id,
            replyTo: replyId,
            replyUsername,
            file: {fileUrl, fileName: file.name},
            sendTo: chat._id,
            sendBy: new mongoose.Types.ObjectId(userId)
        });
        await message.save();
    } else if(type == "image"){
        const message = new Message({
            id,
            replyTo: replyId,
            replyUsername,
            image: {imageUrl: image, imageName: file.name},
            sendTo: chat._id,
            sendBy: new mongoose.Types.ObjectId(userId)
        });
        await message.save();
    }

    let uploadedUrl = image || voice || fileUrl || video;

    const response = new ApiResponse("File sent successfully", {fileUrl: uploadedUrl, fileName: file.name}, true, 200);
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