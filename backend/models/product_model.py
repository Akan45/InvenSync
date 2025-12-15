from pydantic import BaseModel, Field

class IntentModel(BaseModel):
    likes: int = 0
    wants: int = 0
    dislikes: int = 0

class ProductModel(BaseModel):
    # ... existing fields
    intent: IntentModel = Field(default_factory=IntentModel)
