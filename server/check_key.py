import google.generativeai as genai

# Your Key
MY_KEY = "AIzaSyBMKmR-JfU5AryrPF2eoB3MA9ALiUqvXi0"

print("--- TESTING GEMINI API KEY ---")

try:
    # 1. Configure
    genai.configure(api_key=MY_KEY)
    
    # 2. Try to get all models
    print(f"Key configured. Attempting to list models for: {MY_KEY[:10]}...")
    
    available_models = []
    for m in genai.list_models():
        # We only care about models that can generate text (generateContent)
        if 'generateContent' in m.supported_generation_methods:
            available_models.append(m.name)
            
    # 3. Print Results
    if available_models:
        print("\nSUCCESS! Your API key is working.")
        print("You have access to these models:")
        for name in available_models:
            print(f" - {name}")
            
        print("\nINSTRUCTION: Copy one of the names above (e.g., 'gemini-pro' or 'gemini-1.5-flash')")
        print("and paste it into your utils.py file inside: genai.GenerativeModel('HERE')")
    else:
        print("\nWARNING: The key works, but no text-generation models were found.")
        print("This is very unusual. You might need to enable the API in Google Cloud Console.")

except Exception as e:
    print("\nERROR: The API Key failed.")
    print(f"Reason: {e}")