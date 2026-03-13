import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# DIRECT KEY CONFIGURATION
genai.configure(api_key="AIzaSyDri6UgqQ3nZHPfqgaNCtDo_l44G7LmUeo")

def get_chat_history(limit=6):
    file_path = "chat_logs.json"
    if not os.path.exists(file_path):
        return "No previous history."
    try:
        with open(file_path, "r", encoding='utf-8') as f:
            data = json.load(f)
            recent_chats = data[-limit:] 
            history_text = ""
            for chat in recent_chats:
                history_text += f"User: {chat['user']}\nBot: {chat['bot']}\n---\n"
            return history_text
    except:
        return "No previous history."

# UPDATED FUNCTION SIGNATURE
def get_health_response(user_message, target_language):
    try:
        model = genai.GenerativeModel('gemini-2.0-flash')
        
        history_context = get_chat_history()

        # UPDATED SYSTEM INSTRUCTION WITH LANGUAGE LOGIC
        system_instruction = f"""
        You are a Health Assistant.
        1. LANGUAGE RULE: The user has selected **{target_language}**.
           - You MUST reply in **{target_language}** script (not transliteration).
           - Even if the user types in English, TRANSLATE your medical advice and reply in {target_language}.
           - If English is selected, reply in English.
        
        2. ROLE: Answer health, symptom, and first-aid questions.
        3. SAFETY: Do NOT prescribe antibiotics. Suggest OTC meds & home remedies.
        4. FORMAT: Use plain text. Use Numbered lists. NO asterisks (*).
        """

        full_prompt = (
            f"{system_instruction}\n\n"
            f"--- HISTORY ---\n{history_context}\n"
            f"--- NEW QUERY ---\nUser: {user_message}\n"
            f"Bot (in {target_language}):"
        )
        
        response = model.generate_content(full_prompt)
        clean_text = response.text.replace('*', '').replace('#', '').strip()
        
        return clean_text
    except Exception as e:
        return f"Service Error: {str(e)}"

def log_conversation(user_text, bot_text):
    log_entry = {"user": user_text, "bot": bot_text}
    file_path = "chat_logs.json"
    
    if not os.path.exists(file_path):
        with open(file_path, "w", encoding='utf-8') as f:
            json.dump([log_entry], f, indent=2, ensure_ascii=False)
    else:
        with open(file_path, "r+", encoding='utf-8') as f:
            try:
                data = json.load(f)
            except json.JSONDecodeError:
                data = []
            data.append(log_entry)
            f.seek(0)
            json.dump(data, f, indent=2, ensure_ascii=False)