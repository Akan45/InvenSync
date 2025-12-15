from ml.forecast import forecast_demand, predict_stockout_days
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, Body, HTTPException
from fastapi.responses import JSONResponse
from collections import Counter
from database import inventory_collection
from ml.forecast import forecast_demand
from auth.utils import require_admin


router = APIRouter()

@router.get("/inventory")
def get_inventory():
    items = list(inventory_collection.find({}, {"_id": 0}))
    return {"data": items}



#  FORECASTING A PARTICULAR PRODUCT

@router.get("/forecast/{product_id}")
def get_forecast(product_id: str):
    product = inventory_collection.find_one({"product_id": product_id}, {"_id": 0})

    if not product:
        return {"error": "Product not found"}

    sales_data = product.get("daily_sales", [])

    try:
        # 🔮 Forecasting
        forecast, model_used = forecast_demand(sales_data)

        # 🧠 Save forecast metadata
        inventory_collection.update_one(
            {"product_id": product_id},
            {"$set": {
                "last_forecast_model": model_used,
                "last_forecast_at": datetime.utcnow().isoformat()
            }}
        )

        # ✅ Re-fetch updated product to get the new `last_forecast_at`
        product = inventory_collection.find_one({"product_id": product_id}, {"_id": 0})

    except Exception as e:
        return {"error": "Forecasting failed", "details": str(e)}

    avg_forecast = sum(forecast) / len(forecast)
    reorder_point = product.get("reorder_point", 0)
    stock = product.get("stock", 0)

    reorder_needed = avg_forecast > stock or stock <= reorder_point

    # ⏳ Predict stockout
    remaining_stock = stock
    stockout_day = None
    for i, predicted in enumerate(forecast):
        remaining_stock -= predicted
        if remaining_stock <= 0:
            stockout_day = i + 1
            break

    return {
        "product_id": product_id,
        "past_sales": sales_data,
        "forecast": forecast,
        "model_used": model_used,
        "reorder_needed": reorder_needed,
        "stock": stock,
        "reorder_point": reorder_point,
        "stockout_in_days": stockout_day,
        "forecasted_on": product.get("last_forecast_at")  # ✅ Now this will work!
    }



@router.post("/inventory", dependencies=[Depends(require_admin)])
def add_product(product: dict):
    existing = inventory_collection.find_one({"product_id": product["product_id"]})
    if existing:
        return {"error": "Product already exists"}
    
    inventory_collection.insert_one(product)
    return {"message": "Product added"}






# API FOR PURCHASING A PRODUCT
@router.post("/purchase/{product_id}")
def purchase_product(product_id: str):
    product = inventory_collection.find_one({"product_id": product_id})
    if not product:
        return JSONResponse(content={"error": "Product not found"}, status_code=404)

    current_stock = product.get("stock", 0)
    if current_stock <= 0:
        return JSONResponse(content={"error": "Out of stock"}, status_code=400)


     # Get today’s date
    today = datetime.utcnow().strftime("%Y-%m-%d")


    inventory_collection.update_one(
        {"product_id": product_id},
        {
            "$inc": {"stock": -1},
            "$push": {"actual_sales": today}
        }
    )


    return {"message": "Product purchased successfully"}




# API FOR FINDING ACCURACY OF A PRODUCT

@router.get("/inventory/accuracy/{product_id}")
def get_forecast_accuracy(product_id: str):
    product = inventory_collection.find_one({"product_id": product_id})
    if not product:
        return {"error": "Product not found"}

    actual_sales = product.get("actual_sales", [])
    forecast = product.get("forecast", [])  # Store last forecast somewhere if needed

    # Count how many times each day appears in actual sales (last 7 days)
    today = datetime.utcnow().date()
    last_7_days = [(today - timedelta(days=i)).strftime("%Y-%m-%d") for i in range(6, -1, -1)]
    actual_counts = Counter(actual_sales)

    actual_series = [actual_counts.get(day, 0) for day in last_7_days]

    # For demo: Just re-run the forecast logic again (if you don't store forecasts)
    from ml.forecast import forecast_demand
    forecast_values = forecast_demand(product["daily_sales"])

    # Trim both to 7 values
    if len(forecast_values) > 7:
        forecast_values = forecast_values[:7]

    # Calculate MAPE (Mean Absolute Percentage Error)
    errors = []
    for actual, predicted in zip(actual_series, forecast_values):
        if actual == 0 and predicted == 0:
            errors.append(0)
        elif actual == 0:
            errors.append(100)
        else:
            errors.append(abs(actual - predicted) / actual * 100)

    avg_error = sum(errors) / len(errors) if errors else 0
    accuracy = max(0, 100 - avg_error)

    return {
        "product_id": product_id,
        "accuracy": round(accuracy, 2),
        "actual": actual_series,
        "forecast": forecast_values
    }



@router.get("/forecast/{product_id}")
def get_forecast(product_id: str):
    product = inventory_collection.find_one({"product_id": product_id}, {"_id": 0})
    if not product:
        return {"error": "Product not found"}

    sales_data = product.get("daily_sales", [])
    forecast = forecast_demand(sales_data)
    avg_forecast = sum(forecast) / len(forecast)
    reorder_point = product.get("reorder_point", 0)
    stock = product.get("stock", 0)

    reorder_needed = avg_forecast > stock or stock <= reorder_point
    days_to_stockout = predict_stockout_days(forecast, stock)

    return {
        "product_id": product_id,
        "past_sales": sales_data,
        "forecast": forecast,
        "reorder_needed": reorder_needed,
        "stock": stock,
        "reorder_point": reorder_point,
        "days_to_stockout": days_to_stockout
    }


@router.post("/intent/{product_id}")
def update_user_intent(product_id: str, intent: str = Body(...)):
    if intent not in ["like", "want", "not_interested"]:
        raise HTTPException(status_code=400, detail="Invalid intent")

    field_map = {
        "like": "likes",
        "want": "wants",
        "not_interested": "dislikes"
    }

    update_result = inventory_collection.update_one(
        {"product_id": product_id},
        {"$inc": {f"intent.{field_map[intent]}": 1}},
        upsert=True
    )

    if update_result.matched_count == 0:
        return {"message": "Product not found"}
    return {"message": "Intent updated"}


@router.get("/trending")
def get_trending_products():
    all_products = list(inventory_collection.find({}, {"_id": 0}))
    scored = []

    for p in all_products:
        intent = p.get("intent", {})
        likes = intent.get("like", 0)
        wants = intent.get("want", 0)
        dislikes = intent.get("not_interested", 0)

        intent_score = likes + 0.5 * wants - 0.7 * dislikes

        scored.append({
            "product_id": p["product_id"],
            "name": p["name"],
            "stock": p.get("stock", 0),
            "likes": likes,
            "wants": wants,
            "not_interested": dislikes,
            "intent_score": intent_score
        })

    scored.sort(key=lambda x: x["intent_score"], reverse=True)
    top_5 = scored[:5]

    print("Trending Debug:", top_5)  # 🐞 Add this line

    return {"trending": top_5}
