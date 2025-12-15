# from prophet import Prophet
# import pandas as pd

# def forecast_demand(sales):
#     # Create DataFrame
#     df = pd.DataFrame({
#         'ds': pd.date_range(start='2024-01-01', periods=len(sales), freq='D'),
#         'y': sales
#     })

#     # Build model
#     model = Prophet(daily_seasonality=True)
#     model.fit(df)

#     # Forecast next 7 days
#     future = model.make_future_dataframe(periods=7)
#     forecast = model.predict(future)

#     # Return just the next 7 predicted values
#     forecast_values = forecast['yhat'][-7:].tolist()
#     return [round(val, 2) for val in forecast_values]

from prophet import Prophet
from xgboost import XGBRegressor
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

def predict_stockout_days(daily_forecast: list, current_stock: int) -> int:
    stock = current_stock
    for i, demand in enumerate(daily_forecast):
        stock -= demand
        if stock <= 0:
            return i + 1  # day count starts from 1
    return -1  # No stockout predicted


def forecast_demand(sales_data: list, fallback_model: str = "xgboost"):
    if len(sales_data) < 2:
        raise ValueError("Not enough data to forecast")

    today = datetime.today()
    df = pd.DataFrame({
        "ds": [today - timedelta(days=len(sales_data) - i) for i in range(len(sales_data))],
        "y": sales_data
    })

    try:
        model = Prophet()
        model.fit(df)
        future = model.make_future_dataframe(periods=7)
        forecast = model.predict(future)
        forecasted = forecast.tail(7)["yhat"].tolist()
        return forecasted, "prophet"
    
    except Exception as e:
        print("⚠️ Prophet failed:", str(e))

        if fallback_model == "xgboost":
            try:
                X = np.arange(len(sales_data)).reshape(-1, 1)
                y = np.array(sales_data)
                model = XGBRegressor()
                model.fit(X, y)
                future_days = np.arange(len(sales_data), len(sales_data)+7).reshape(-1, 1)
                preds = model.predict(future_days)
                return preds.tolist(), "xgboost"
            except Exception as xe:
                print("❌ Fallback to XGBoost failed too:", str(xe))
                raise Exception("All forecasting methods failed.")


