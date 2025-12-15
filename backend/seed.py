from database import inventory_collection
import random

products = [
    {
        "product_id": f"P{i:03d}",
        "name": name,
        "stock": random.randint(30, 200),
        "reorder_point": random.randint(30, 100),
        "daily_sales": [random.randint(5, 15) for _ in range(7)]
    }
    for i, name in enumerate([
        "Tata Salt", "Aashirvaad Atta", "Parle-G Biscuits", "Amul Butter", "Maggie Noodles",
        "Saffola Oil", "Colgate Toothpaste", "Dabur Honey", "Dettol Soap", "Kissan Jam",
        "Nestle Milk", "Lays Chips", "Horlicks", "Tropicana Juice", "Red Label Tea",
        "Kellogg's Cornflakes", "Britannia Bread", "Glucon-D", "Good Day Cookies", "Surf Excel"
    ], start=1)
]

# Wipe existing and insert fresh
inventory_collection.delete_many({})
inventory_collection.insert_many(products)

print("✅ Sample inventory seeded successfully.")
