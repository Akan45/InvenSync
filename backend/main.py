from auth.routes import router as auth_router
from fastapi import FastAPI
from routes.inventory import router as inventory_router
from fastapi.middleware.cors import CORSMiddleware
from routes.reorder import router as reorder_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow React frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(inventory_router)
app.include_router(reorder_router, prefix="/reorder")
app.include_router(auth_router, prefix="/auth")


