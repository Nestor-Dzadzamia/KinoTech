from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
from difflib import SequenceMatcher

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

df = pd.read_csv("Dataset_Banking_chatbot.csv", encoding="latin-1")

class Message(BaseModel):
    query: str

def similarity(a: str, b: str) -> float:
    return SequenceMatcher(None, a.lower(), b.lower()).ratio()

@app.post("/chat")
def chat(message: Message):
    user_query = message.query.strip()

    best_score = 0
    best_response = "Sorry, I couldn't find an answer to your question. Please contact customer support."

    for _, row in df.iterrows():
        score = similarity(user_query, row["Query"])
        if score > best_score:
            best_score = score
            best_response = row["Response"]

    if best_score < 0.3:
        best_response = "I'm not sure about that. Could you rephrase your question or contact our support team?"

    return {"response": best_response, "confidence": round(best_score, 2)}

@app.get("/")
def root():
    return {"status": "Banking chatbot API is running"}