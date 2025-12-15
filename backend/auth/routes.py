from fastapi import APIRouter, HTTPException, Depends
from models.user import User
from auth.utils import hash_password, verify_password, create_access_token, decode_token
from database import db
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError

router = APIRouter()
users = db["users"]
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

@router.post("/register")
def register(user: User):
    if users.find_one({"username": user.username}):
        raise HTTPException(status_code=400, detail="Username already exists")
    
    hashed = hash_password(user.password)
    users.insert_one({"username": user.username, "password": hashed, "role": user.role})
    return {"message": "User registered"}

@router.post("/login")
def login(user: User):
    db_user = users.find_one({"username": user.username})
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"sub": user.username, "role": db_user["role"]})
    return {"access_token": token, "token_type": "bearer"}

# Auth Guard
def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = decode_token(token)
        return {"username": payload["sub"], "role": payload["role"]}
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
