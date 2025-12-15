# 📦 InvenSync – AI-powered Inventory Forecasting System
A full-stack ML-based inventory management solution that predicts demand, prevents stockouts, and powers smart decision-making for retail/supply-chain use cases.

# 🔧 Tech Stack
* Layer	Tools
* Frontend	React, Axios, Chart.js
* Backend	FastAPI (Python)
* Database	MongoDB Atlas
* ML Model	Scikit-learn Linear Regression
* Deployment	Vercel (frontend), Render (backend) (optional)

# ✨ Key Features
🔍 View product stock, reorder thresholds

🔮 7-day demand forecasting using live ML

⚠️ Intelligent reorder alerts

📊 Visual trends with past & predicted demand

➕ Add new products dynamically via frontend
# Backend


```
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload
 ```
 

# Frontend
```
cd frontend
npm install
npm start
```
