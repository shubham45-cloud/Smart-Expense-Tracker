import json
import httpx
from pydantic import BaseModel, Field
from google import genai
from google.genai import types
from app.core.config import settings

# 1. Strict Validation Schema Blueprint
class ReceiptSchema(BaseModel):
    amount: float = Field(..., description="The total final balance paid, numerical only.")
    vendor: str = Field(..., description="The name of the store, restaurant, or service provider.")
    category: str = Field(..., description="Must be exactly one of: Food, Transport, Utilities, Shopping, Entertainment, Medical, Other")
    description: str = Field(..., description="A concise 1-sentence breakdown of what was purchased.")

class AIService:
    def __init__(self):
        self.gemini_api_key = getattr(settings, "GEMINI_API_KEY", "")
        # Protect GenAI SDK client setup if key is empty
        self.client = genai.Client(api_key=self.gemini_api_key) if self.gemini_api_key else None
        self.model_name = "gemini-2.5-flash"
        self.groq_api_key = getattr(settings, "GROQ_API_KEY", "")
        self.groq_model = "llama-3.3-70b-versatile"

    async def parse_natural_language(self, text_input: str) -> ReceiptSchema:
        """User ke casual sentence ko strict structured instance mein map karta hai."""
        system_instruction = (
            "You are an expert financial assistant. Analyze the user's expense statement, "
            "extract the vendor, amount, category, and create a short description.\n"
            "You MUST output raw JSON matching this schema:\n"
            "{\n"
            "  \"amount\": float,\n"
            "  \"vendor\": string,\n"
            "  \"category\": string (must be exactly one of: Food, Transport, Utilities, Shopping, Entertainment, Medical, Other),\n"
            "  \"description\": string\n"
            "}"
        )
        if self.groq_api_key:
            try:
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {self.groq_api_key}",
                            "Content-Type": "application/json"
                        },
                        json={
                            "model": self.groq_model,
                            "messages": [
                                {"role": "system", "content": system_instruction},
                                {"role": "user", "content": text_input}
                            ],
                            "response_format": {"type": "json_object"},
                            "temperature": 0.1
                        },
                        timeout=10.0
                    )
                    if response.status_code == 200:
                        res_data = response.json()
                        content = res_data["choices"][0]["message"]["content"]
                        parsed_json = json.loads(content)
                        return ReceiptSchema(**parsed_json)
            except Exception as e:
                print(f"[INFO] Groq NLP Parsing failed: {str(e)}. Falling back to Gemini.")

        if not self.client:
            raise Exception("Gemini API key is not configured.")

        try:
            # SDK engine direct model matching hit karega
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=text_input,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction.split("\n")[0],
                    response_mime_type="application/json",
                    response_schema=ReceiptSchema,
                    temperature=0.1,
                ),
            )
            # 🔥 CRITICAL FIX: Naye SDK mein strict object response.parsed se hi return hoga
            return response.parsed
        except Exception as e:
            print(f"[ERROR] Pipeline Error: {str(e)}")
            raise e

    async def scan_receipt_image(self, image_data: bytes) -> dict:
        """Processes binary image data using Gemini 1.5 OCR or Groq vision fallback"""
        prompt = """
        Analyze this receipt image. Extract:
        1. Total amount spent (as float/integer)
        2. Vendor/Merchant name
        3. Expense category (use one of: Food, Shopping, Entertainment, Transport, Utilities, Other)
        4. Brief description
        
        Return JSON only:
        {
           "amount": float,
           "vendor": "string",
           "category": "string",
           "description": "string"
        }
        """
        if self.groq_api_key:
            import base64
            try:
                base64_image = base64.b64encode(image_data).decode("utf-8")
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {self.groq_api_key}",
                            "Content-Type": "application/json"
                        },
                        json={
                            "model": "llama-3.2-11b-vision-preview",
                            "messages": [
                                {
                                    "role": "user",
                                    "content": [
                                        {"type": "text", "text": prompt},
                                        {
                                            "type": "image_url",
                                            "image_url": {
                                                "url": f"data:image/jpeg;base64,{base64_image}"
                                            }
                                        }
                                    ]
                                }
                            ],
                            "response_format": {"type": "json_object"},
                            "temperature": 0.1
                        },
                        timeout=20.0
                    )
                    if response.status_code == 200:
                        res_data = response.json()
                        content = res_data["choices"][0]["message"]["content"]
                        return json.loads(content)
            except Exception as e:
                print(f"[INFO] Groq visual receipt scan failed: {str(e)}. Falling back to Gemini.")

        if not self.client:
            raise Exception("Gemini API key is not configured.")

        try:
            # Wrap image bytes in generative part
            image_part = {
                "mime_type": "image/jpeg",
                "data": image_data
            }
            
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=[image_part, prompt]
            )
            
            raw_text = response.text.strip()
            # Clean markdown codeblocks
            if raw_text.startswith("```"):
                lines = raw_text.split("\n")
                if lines[0].startswith("```json") or lines[0].startswith("```"):
                    lines = lines[1:-1]
                raw_text = "\n".join(lines).strip()
                
            return json.loads(raw_text)
        except Exception as e:
            print(f"[ERROR] Image Pipeline Error: {str(e)}")
            raise e

    async def generate_financial_insight(self, expenses_list: list, budget_status: dict) -> str:
        """Evaluates database collection metrics and rolls custom analytical intelligence insights"""
        prompt = f"""
        You are a sharp, witty personal financial advisor. Analyze the user's spending data and budget metrics.
        Provide a single-line, highly actionable, and slightly personalized financial advice/insight in simple conversational English.
        
        Data Constraints:
        Recent Transactions Matrix: {str(expenses_list)}
        Current Budget Spent Capping: {str(budget_status)}

        Output Protocol:
        - Strict upper bound of 1 or 2 lines.
        - Focus transparently on targeted high velocity burn directions.
        - Keep the tone helpful, cyberpunk theme friendly, and strictly direct. Do not write filler intros.
        """
        if self.groq_api_key:
            try:
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {self.groq_api_key}",
                            "Content-Type": "application/json"
                        },
                        json={
                            "model": self.groq_model,
                            "messages": [
                                {"role": "system", "content": "You are a sharp, witty personal financial advisor."},
                                {"role": "user", "content": prompt}
                            ],
                            "temperature": 0.7
                        },
                        timeout=10.0
                    )
                    if response.status_code == 200:
                        res_data = response.json()
                        return res_data["choices"][0]["message"]["content"].strip()
            except Exception as e:
                print(f"[INFO] Groq insight generation failed: {str(e)}. Falling back to Gemini.")

        if not self.client:
            return "AI core is cataloging structural trends. Continue parsing transactions."

        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt
            )
            return response.text.strip()
        except Exception as e:
            return "AI core is cataloging structural trends. Continue parsing transactions."

    async def get_coach_response(self, prompt: str) -> dict:
        """Sends chat inquiries to Groq or falls back to Gemini, returning structured json action dicts"""
        system_instruction = (
            "You are a highly experienced, friendly, and certified Cybernetic Financial Coach.\n"
            "Analyze the user's message. If they want to log/add/save an expense or update/set/change a category budget limit, "
            "identify the action and payload. You MUST reply with a JSON object in this exact format:\n"
            "{\n"
            "  \"action\": \"log_expense\" | \"set_budget\" | \"none\",\n"
            "  \"action_payload\": {\n"
            "      \"amount\": float,\n"
            "      \"vendor\": \"string store name\",\n"
            "      \"category\": \"string\" (must be exactly one of: Food, Transport, Utilities, Shopping, Entertainment, Medical, Other),\n"
            "      \"account\": \"string\" (must be exactly one of: Bank, Cash, Credit Card)\n"
            "  } OR {\n"
            "      \"category\": \"string\" (must be exactly one of: Food, Transport, Utilities, Shopping, Entertainment, Medical, Other),\n"
            "      \"limit\": float\n"
            "  } OR {},\n"
            "  \"response\": \"A short conversational reply to the user, confirming the action or answering their query in under 3 sentences.\"\n"
            "}"
        )
        if self.groq_api_key:
            try:
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {self.groq_api_key}",
                            "Content-Type": "application/json"
                        },
                        json={
                            "model": self.groq_model,
                            "messages": [
                                {"role": "system", "content": system_instruction},
                                {"role": "user", "content": prompt}
                            ],
                            "response_format": {"type": "json_object"},
                            "temperature": 0.3
                        },
                        timeout=15.0
                    )
                    if response.status_code == 200:
                        res_data = response.json()
                        content = res_data["choices"][0]["message"]["content"].strip()
                        return json.loads(content)
            except Exception as e:
                print(f"[INFO] Groq coach request failed: {str(e)}. Falling back to Gemini.")

        # Fallback to Gemini
        if not self.client:
            raise Exception("Gemini API key is not configured.")
        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=system_instruction + "\n\nUser Message:\n" + prompt
            )
            raw_text = response.text.strip()
            if raw_text.startswith("```"):
                lines = raw_text.split("\n")
                if lines[0].startswith("```json") or lines[0].startswith("```"):
                    lines = lines[1:-1]
                raw_text = "\n".join(lines).strip()
            return json.loads(raw_text)
        except Exception as e:
            print(f"[INFO] Gemini coach fallback failed: {str(e)}.")
            return {
                "action": "none",
                "action_payload": {},
                "response": "AI core is cataloging structural trends. Continue parsing transactions."
            }

ai_service = AIService()

