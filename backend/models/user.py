from pydantic import BaseModel

class User(BaseModel):
    username: str
    password: str
    role: str = "viewer"  # default role is viewer
