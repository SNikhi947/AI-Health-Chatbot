from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from utils import get_health_response, log_conversation

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# UPDATED: Added language field
class ChatRequest(BaseModel):
    message: str
    language: str = "English" 

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    user_msg = request.message.strip()
    user_lang = request.language 
    
    if not user_msg:
        raise HTTPException(status_code=400, detail="Empty message")

    # Pass language to the AI function
    ai_reply = get_health_response(user_msg, user_lang)
    
    log_conversation(user_msg, ai_reply)
    
    return {"reply": ai_reply}

if __name__ == "__main__":
    import uvicorn
    print("Starting HealthBot Server...")
    uvicorn.run(app, host="127.0.0.1", port=8000)