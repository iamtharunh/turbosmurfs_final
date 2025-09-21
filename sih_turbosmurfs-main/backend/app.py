import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import google.generativeai as genai
from dotenv import load_dotenv
from fastapi.staticfiles import StaticFiles

load_dotenv()  # Load environment variables from .env file

app = FastAPI()



# Allow CORS for frontend during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change to your frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Get Gemini API key from environment variable
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY environment variable not set")

# Configure Gemini API client
genai.configure(api_key=GEMINI_API_KEY)

# Initialize Gemini model
model = genai.GenerativeModel('gemini-1.5-flash')

@app.post("/chat")
async def chat(request: Request):
    data = await request.json()
    message = data.get("message", "").strip()
    if not message:
        return {"reply": "Please provide a non-empty message."}

    education_context = (
    "You are an expert education mentor assistant. "
    "Answer only questions related to education, skills, courses, academic progress, and career guidance. "
    "If asked questions outside this domain, politely say you only discuss education topics. " 
    "Complete the answer in 2 to 3 Sentences."
    )

    prompt = f"{education_context}\nUser says: {message}\nReply as an education mentor:"

    try:
        response = model.generate_content(prompt)
        reply = response.text
        # Optionally trim output length here if needed
        reply = ' '.join(reply.split()[:100])
    except Exception as e:
        reply = f"Error: {str(e)}"

    return {"reply": reply}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
