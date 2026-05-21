import json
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
        self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
        self.model_name = "gemini-2.5-flash"

    async def parse_natural_language(self, text_input: str) -> ReceiptSchema:
        """User ke casual sentence ko strict structured instance mein map karta hai."""
        system_instruction = (
            "You are an expert financial assistant. Analyze the user's expense statement, "
            "extract the vendor, amount, category, and create a short description."
        )
        try:
            # SDK engine direct model matching hit karega
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=text_input,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    response_mime_type="application/json",
                    response_schema=ReceiptSchema,
                    temperature=0.1,
                ),
            )
            # 🔥 CRITICAL FIX: Naye SDK mein strict object response.parsed se hi return hoga
            return response.parsed
        except Exception as e:
            print(f"🔴 Pipeline Error: {str(e)}")
            raise e

    async def parse_receipt_image(self, image_bytes: bytes, mime_type: str) -> ReceiptSchema:
        """Receipt ki image bytes ko read karke details extract karta hai."""
        prompt = (
            "Analyze this receipt image. Extract the total amount spent, the merchant/vendor name, "
            "categorize the expense appropriately, and summarize the items purchased."
        )
        try:
            image_part = types.Part.from_bytes(
                data=image_bytes,
                mime_type=mime_type,
            )
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=[image_part, prompt],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=ReceiptSchema,
                    temperature=0.1,
                ),
            )
            return response.parsed
        except Exception as e:
            print(f"🔴 Image Pipeline Error: {str(e)}")
            raise e

    async def generate_financial_insight(self, expenses_list: list, budget_status: dict) -> str:
        """Evaluates database collection metrics and rolls custom analytical intelligence insights"""
        try:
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
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt
            )
            return response.text.strip()
        except Exception as e:
            return "AI core is cataloging structural trends. Continue parsing transactions."

ai_service = AIService()

