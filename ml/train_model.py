import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib

# Sample dataset for demo purposes
# Replace with your real dataset later
data = {
    "age": [25, 40, 50, 35, 60, 45, 55],
    "bp": [120, 140, 150, 110, 160, 135, 155],
    "chol": [180, 220, 250, 190, 260, 230, 240],
    "diabetic": [0, 1, 1, 0, 1, 1, 0],
    "disease": [0, 1, 1, 0, 1, 1, 0]
}

df = pd.DataFrame(data)

X = df[["age", "bp", "chol", "diabetic"]]
y = df["disease"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

model = RandomForestClassifier()
model.fit(X_train, y_train)

print("Model trained successfully!")

# Save model into backend folder
joblib.dump(model, "../backend/ml_model.pkl")

print("Model saved to ../backend/ml_model.pkl")
