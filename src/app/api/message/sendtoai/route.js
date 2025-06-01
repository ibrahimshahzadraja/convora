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
                                            "text": text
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