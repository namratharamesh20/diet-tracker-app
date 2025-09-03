from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Default foods
FOODS = {
    "Rice": 130,
    "Chapati": 104,
    "Chicken": 239,
    "Fish": 206,
    "Paneer": 265,
    "Milk": 42,
    "Apple": 52,
    "Banana": 96,
    "Egg": 155,
    "Almonds": 579,
    "Broccoli": 55,
    "Carrot": 41,
    "Potato": 77,
    "Cheese": 402,
    "Curd": 98,
    "Oats": 389
}

@app.route("/foods", methods=["GET"])
def get_foods():
    return jsonify(FOODS)

@app.route("/calculate", methods=["POST"])
def calculate():
    data = request.json
    items = data.get("items", [])
    total = 0
    for item in items:
        name = item["name"]
        qty = item["quantity"]
        if name in FOODS:
            total += (FOODS[name] * qty) / 100
        # Ignore unknown foods, since they are handled locally
    return jsonify({"totalCalories": total})

if __name__ == "__main__":
    app.run(debug=True)
