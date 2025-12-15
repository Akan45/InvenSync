# routes/reorder.py
from fastapi import APIRouter, Depends
from database import inventory_collection
from datetime import datetime, timedelta
from ml.forecast import forecast_demand
from auth.utils import require_admin

router = APIRouter()

@router.post("/place/{product_id}", dependencies=[Depends(require_admin)])
def place_reorder(product_id: str):
    product = inventory_collection.find_one({"product_id": product_id})
    if not product:
        return {"error": "Product not found"}

    if product.get("ordered", False):
        return {"message": "Already ordered"}

    now = datetime.utcnow()
    eta = now + timedelta(days=2)  # delivery in 2 days

    inventory_collection.update_one(
        {"product_id": product_id},
        {"$set": {
            "ordered": True,
            "ordered_on": now.isoformat(),
            "delivery_eta": eta.isoformat(),
            "delivered": False
        }}
    )

    return {"message": "Reorder placed", "delivery_eta": eta.isoformat()}


@router.get("/check-deliveries")
def check_pending_deliveries():
    now = datetime.utcnow().isoformat()

    pending = inventory_collection.find({
        "ordered": True,
        "delivered": False,
        "delivery_eta": {"$lte": now}
    })

    updated = []
    for item in pending:
        product_id = item["product_id"]
        inventory_collection.update_one(
            {"product_id": product_id},
            {
                "$set": {
                    "ordered": False,
                    "delivered": True
                },
                "$inc": {
                    "stock": 100  # Assume 100 units arrive per reorder
                }
            }
        )
        updated.append(product_id)

    return {"delivered_products": updated}

@router.get("/priority")
def get_priority_reorder_list():
    products = list(inventory_collection.find({}, {"_id": 0}))
    priority_list = []

    for product in products:
        sales_data = product.get("daily_sales", [])

        if not sales_data or len(sales_data) < 2:
            continue  # Skip products with insufficient sales data

        try:
            forecast, model_used = forecast_demand(sales_data)
            avg_forecast = sum(forecast) / len(forecast)
        except Exception as e:
            print(f"⚠️ Forecast error for {product.get('product_id')}: {e}")
            continue

        stock = product.get("stock", 0)
        reorder_point = product.get("reorder_point", 0)
        reorder_needed = avg_forecast > stock or stock <= reorder_point

        if reorder_needed:
            priority_score = avg_forecast - stock
            priority_list.append({
                "product_id": product["product_id"],
                "name": product["name"],
                "stock": stock,
                "reorder_point": reorder_point,
                "avg_forecast": round(avg_forecast, 2),
                "reorder_score": round(priority_score, 2),
                "ordered": product.get("ordered", False),
                "delivered": product.get("delivered", False),
                "ordered_on": product.get("ordered_on"),
                "delivery_eta": product.get("delivery_eta"),
                "model_used": model_used  # Optional: expose model for debugging
            })

    priority_list.sort(key=lambda x: x["reorder_score"], reverse=True)
    return {"reorder_priority": priority_list}



@router.get("/history")
def get_reorder_history():
    products = list(inventory_collection.find(
        {"ordered": True},
        {"_id": 0, "product_id": 1, "name": 1, "stock": 1, "ordered_on": 1, "delivery_eta": 1, "delivered": 1}
    ))

    return {"orders": products}

