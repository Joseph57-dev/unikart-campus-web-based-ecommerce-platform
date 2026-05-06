from fastapi import FastAPI
from mangum import Mangum

app = FastAPI()


@app.get("/")
def root():
    return {"message": "Unikart API running"}


@app.get("/items")
def get_items():
    return []


handler = Mangum(app)
