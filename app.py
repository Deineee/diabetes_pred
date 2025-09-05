from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
import pandas as pd

app = Flask(__name__)

# Load the trained model and scaler
model = joblib.load("model.pkl")
scaler = joblib.load("scaler.pkl")  # Load the scaler

# Feature names from dataset (excluding target column)
feature_names = [
    "HighBP", "HighChol", "CholCheck", "BMI", "Smoker", "Stroke", "HeartDiseaseorAttack",
    "PhysActivity", "Fruits", "Veggies", "HvyAlcoholConsump", "AnyHealthcare",
    "NoDocbcCost", "GenHlth", "MentHlth", "PhysHlth", "DiffWalk", "Sex",
    "Age", "Education", "Income"
]

# Feature descriptions
feature_descriptions = {
    "HighBP": "Yes if you have high blood pressure, otherwise No.",
    "HighChol": "Yes if you have high cholesterol, otherwise No.",
    "CholCheck": "Yes if you had a (cholesterol check in the last 5 years, otherwise No.",
    "BMI": "Your Body Mass Index (e.g., 25 for normal weight, 30+ for obesity).",
    "Smoker": "Yes if you have smoked at least 100 cigarettes in your life, otherwise No.",
    "Stroke": "Yes if you have had a stroke, otherwise No.",
    "HeartDiseaseorAttack": "Yes if you have had a heart disease or heart attack, otherwise No.",
    "PhysActivity": "Yes if you did physical activity in the past 30 days, otherwise No.",
    "Fruits": "Yes if you consume fruits daily, otherwise No.",
    "Veggies": "Yes if you eat vegetables daily, otherwise No.",
    "HvyAlcoholConsump": "Yes if you consume heavy alcohol (adult men having more than 14 drinks per week and adult women having more than 7 drinks per week), otherwise No.",
    "AnyHealthcare": "Yes if you have access to healthcare, otherwise No.",
    "NoDocbcCost": "Yes if you couldn't see a doctor due to cost, otherwise No.",
    "GenHlth": "General health rating (1 = excellent, 5 = poor).",
    "MentHlth": "Number of days in the last 30 where mental health was poor.",
    "PhysHlth": "Number of days in the last 30 where physical health was poor.",
    "DiffWalk": "Yes if you have difficulty walking or climbing stairs, otherwise No.",
    "Sex": "Yes for male, No for female.",
    "Age": "Age category (1 = 18-24, 2 = 25-29, 3 = 30-34, 4 = 35-39, 5 = 40-44, ...13 = 80+).",
    "Education": "Education level (1 = never attend school, 2 = grade 1-8, 3 = grade 9-11, 4 = grade 12, 5 = college 1-4 years, 6 = college graduate.",
    "Income": "Income level (1 = less than $10,000, 3 = less than $20,000, 5 = less than $35,000, 7 =less than $75,000, 8 = $75,000 or more)"
}

@app.route("/")
def home():
    return render_template("index.html", feature_names=feature_names, feature_descriptions=feature_descriptions)

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json  # Get JSON input
        print("Received data:", data)  # Print received input in the Flask terminal

        # Convert input to float
        features_dict = {f: float(data[f]) for f in feature_names}
        print("Converted features:", features_dict)  # Debugging print

        # Convert to DataFrame
        features_df = pd.DataFrame([features_dict])

        # Scale the input features
        features_scaled = scaler.transform(features_df)
        print("Scaled features:", features_scaled)  # Debugging print

        # Make a prediction
        prediction = model.predict(features_scaled)[0]
        print("Predicted value:", prediction)  # Debugging print

        # Define labels for the predictions
        prediction_labels = {0: "Healthy", 1: "Pre-Diabetes", 2: "Diabetes"}

        return jsonify({"prediction": prediction_labels.get(int(prediction), "Unknown")})

    
    except Exception as e:
        print("Error:", str(e))  # Print error in the Flask terminal
        return jsonify({"error": str(e)})

if __name__ == "__main__":
    app.run(debug=True)
