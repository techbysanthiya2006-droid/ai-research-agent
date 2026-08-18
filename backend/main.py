from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import os
from groq import Groq
from tavily import TavilyClient
from concurrent.futures import ThreadPoolExecutor

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))


class QueryRequest(BaseModel):
    topic: str


@app.get("/")
def home():
    return {"message": "Backend is running!"}


@app.post("/agent/query")
def run_agent(request: QueryRequest):
    topic = request.topic

    try:
        planner_response = groq_client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[
                {
                    "role": "user",
                    "content": f"List exactly 2 short research sub-questions about: {topic}. One per line, no numbering, no explanation, no extra text."
                }
            ],
            max_tokens=200
        )
        planner_text = planner_response.choices[0].message.content
    except Exception as e:
        print("PLANNER ERROR:", e)
        planner_text = ""

    raw_lines = planner_text.strip().split("\n") if planner_text else []
    sub_questions = [
        line.strip().lstrip("0123456789.-) ").strip()
        for line in raw_lines if line.strip()
    ][:2]

    if len(sub_questions) < 2:
        sub_questions = [f"What is {topic}?", f"Why does {topic} matter?"]

    def search_one(question):
        try:
            result = tavily.search(query=question, max_results=2)
            return {"question": question, "results": result.get("results", [])}
        except Exception as e:
            print("SEARCH ERROR:", e)
            return {"question": question, "results": []}

    with ThreadPoolExecutor(max_workers=2) as executor:
        all_results = list(executor.map(search_one, sub_questions))

    context_text = ""
    for item in all_results:
        context_text += f"\nQ: {item['question']}\n"
        for r in item["results"]:
            context_text += f"- {r['title']}: {r['content'][:120]}\n"

    try:
        synth_response = groq_client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[
                {
                    "role": "user",
                    "content": f"Write a short, well-structured report (max 250 words) on '{topic}' using this data:\n{context_text}"
                }
            ],
            max_tokens=500
        )
        report = synth_response.choices[0].message.content
    except Exception as e:
        print("SYNTHESIS ERROR:", e)
        report = "Couldn't generate the report this time. Please try again."

    return {
        "topic": topic,
        "sub_questions": sub_questions,
        "report": report
    }