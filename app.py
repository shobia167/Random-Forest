from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
from sklearn.metrics import accuracy_score, r2_score

app = Flask(__name__)

classifier_model = joblib.load(
    "RF_classifier/rt_classifier.pkl"
)

regressor_model = joblib.load(
    "RF_regression/rt_regressor.pkl"
)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():

    data = request.get_json()

    model_type = data["model"]

    if model_type == "classifier":

        features = np.array([[
            float(data["income_annum"]),
            float(data["loan_amount"]),
            float(data["cibil_score"]),
            float(data["loan_term"]),
            float(data["no_of_dependents"])
        ]])

        prediction = classifier_model.predict(features)[0]

        return jsonify({
            "prediction": str(prediction)
        })

    elif model_type == "regressor":

        features = np.array([[
            float(data["enginesize"]),
            float(data["horsepower"]),
            float(data["curbweight"])
        ]])

        prediction = regressor_model.predict(features)[0]

        return jsonify({
            "prediction": round(float(prediction), 2)
        })

    return jsonify({
        "error": "Invalid Model"
    })


@app.route("/accuracy", methods=["POST"])
def accuracy():

    data = request.get_json()
    model_type = data["model"]

    if model_type == "classifier":

        X = np.array([
            [12000000, 32000000, 700, 120, 5],
            [1600000, 10500000, 775, 144, 3],
            [9600000, 29900000, 690, 60, 1],
            [6200000, 19100000, 430, 180, 5],
            [2200000, 7200000, 710, 36, 2]
        ])

        y = np.array([" Approved", " Approved", " Approved", " Rejected", " Approved"])

        preds = classifier_model.predict(X)
        acc = accuracy_score(y, preds)

        return jsonify({
            "accuracy": round(float(acc), 4)
        })

    elif model_type == "regressor":

        X = np.array([
            [130, 111, 2548],
            [152, 154, 2823],
            [109, 102, 2340],
            [136, 115, 2689],
            [141, 132, 2730]
        ])

        y = np.array([13495, 16500, 11900, 15250, 14500])

        preds = regressor_model.predict(X)
        score = r2_score(y, preds)

        return jsonify({
            "accuracy": round(float(score), 4)
        })

    return jsonify({
        "error": "Invalid Model"
    })


if __name__ == "__main__":
    app.run(debug=True)
