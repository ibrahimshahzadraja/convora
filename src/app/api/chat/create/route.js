import Chat from "@/models/Chat";
import ApiResponse from "@/helpers/ApiResponse";
import { dbConnect } from "@/dbConfig/dbConfig";
import auth from "@/helpers/auth";
import { uploadOnCloudinary } from "@/lib/uploadOnCloudinary";
import { createChatSchema } from "@/schemas/createChatSchema";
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
    const chatname = formData.get('chatname');
    const password = formData.get('password');
    const description = formData.get('description');
    const profilePicture = formData.get('profilePicture');

    const data = {
        chatname,
        password,
    }

    const result = createChatSchema.safeParse(data);

    if (!result.success) {
        return new ApiResponse(result.error.errors[0].message, null, false, 400);
    }

    if(description){
        if(typeof description !== 'string'){
            return new ApiResponse("Description must be a string", null, false, 400);
        }
        if(description.length > 200){
            return new ApiResponse("Description cannot exceed 200 characters", null, false, 400);
        }
    }

    const chat = await Chat.findOne({chatname});

    if(chat) {
        return new ApiResponse("Chatname already exists", null, false, 400);
    }

    let url = "/images/default-icon.jpeg";
    if(profilePicture.size){
        let error = fileSchema(profilePicture, 3, "Image");
        if(error){
            return new ApiResponse(error, null, false, 500);
        }
        url = await uploadOnCloudinary(profilePicture, 'image');

        if(!url) {
            return new ApiResponse("Error uploading image", null, false, 500);
        }
    }

    const newChat = new Chat({
        owner: userId,
        chatname,
        password,
        description,
        profilePicture: url,
    });

    await newChat.save();

    const response = new ApiResponse("Chat created successfully", chatname, true, 201);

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
