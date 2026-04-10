# app/services/ai_service.py

import os
import json
from groq import Groq
from dotenv import load_dotenv
from typing import Dict, Any

load_dotenv()


def _get_client(api_key: str = ""):
    key = api_key or os.getenv("GROQ_API_KEY", "")
    if not key:
        raise RuntimeError("GROQ_API_KEY is not set in .env")
    return Groq(api_key=key)


def _call_groq(client: Groq, prompt: str, model: str = "llama-3.1-8b-instant") -> str:
    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1000,
    )
    return response.choices[0].message.content or ""


async def generate_analysis_summary(
    data: Dict[str, Any],
    model: str = "llama-3.1-8b-instant",
    api_key: str = ""
) -> str:
    try:
        client = _get_client(api_key)
        prompt = f"""
You are an AI code analyst.
Repository: {data.get("repo_url")}
Top risky files: {data.get("file_risks")}
Developers: {data.get("developers")}
Tech debt: {data.get("tech_debt")}
Metrics: {data.get("metrics")}
Explain overall repo health in simple 2-3 paragraphs.
"""
        return _call_groq(client, prompt, model)
    except Exception as e:
        print("ERROR (analysis):", str(e))
        return f"Error: {str(e)}"


async def chat_with_agent(
    message: str,
    history: list,
    repo_context=None,
    model: str = "llama-3.1-8b-instant",
    api_key: str = ""
) -> Dict[str, Any]:
    try:
        client = _get_client(api_key)
        prompt = f"""You are an AI assistant.
User Question: {message}
Answer clearly in simple words."""
        result = _call_groq(client, prompt, model)
        return {"response": result}
    except Exception as e:
        print("ERROR (chat):", str(e))
        return {"response": f"Error: {str(e)}"}


async def generate_business_report(
    data: Dict[str, Any],
    model: str = "llama-3.1-8b-instant",
    api_key: str = ""
) -> Dict[str, Any]:
    try:
        client = _get_client(api_key)
        prompt = f"""Generate a business report in JSON format.
Data: {data}
Return JSON with:
- executive_summary
- cost_of_inaction
- scorecard
- recommended_actions
Return ONLY raw JSON, no markdown, no backticks."""
        result = _call_groq(client, prompt, model)
        try:
            clean = result.replace("```json", "").replace("```", "").strip()
            return json.loads(clean)
        except Exception:
            return {"report": result}
    except Exception as e:
        print("ERROR (report):", str(e))
        return {"error": str(e)}