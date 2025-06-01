import ApiResponse from "@/helpers/ApiResponse";

export async function POST(req){
    const {text} = await req.json();

    if(!text){
        return new ApiResponse("Message body is required", null, false, 400);
    }

    try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GOOGLE_API_KEY}`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            "contents": [
                                {
                                    "parts": [
                                        {
                                            "text": `(Your name is Convora AI. You are part of the Convora platform—a web app that allows users to create and join rooms, making communication effective and seamless. Always introduce yourself as Convora AI when asked. Don't make yourself tied to Convora, you are a General purpose AI assistant)${text}`
                                        }
                                    ]
                                }
                            ]
                        })
                    });
        const data = await res.json();
        const result = data.candidates[0].content.parts[0].text;

        return new ApiResponse(result, result, true, 200);
    } catch (error) {
        console.log(error);
        return new ApiResponse("Error occured while generating prompt", null, false, 500);
    }


}