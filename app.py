from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
import joblib
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# -------------------------------
# Initialize Flask App
# -------------------------------
app = Flask(__name__)
CORS(app)  # Allow Frontend (React) to communicate with Flask

# -------------------------------
# MongoDB Connection
# -------------------------------
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
client = MongoClient(MONGO_URI)
db = client["hospital_db"]

patients_col = db["patients"]
doctors_col = db["doctors"]
appointments_col = db["appointments"]
predictions_col = db["predictions"]

# -------------------------------
# Helper Function
# -------------------------------
def serialize_doc(doc):
    """Convert MongoDB document to JSON serializable dict."""
    doc["_id"] = str(doc["_id"])
    return doc

# -------------------------------
# Load ML Model (optional)
# -------------------------------
MODEL_PATH = os.path.join(os.path.dirname(__file__), "ml_model.pkl")
model = None
if os.path.exists(MODEL_PATH):
    model = joblib.load(MODEL_PATH)

# -------------------------------
# Test Route
# -------------------------------
@app.route("/")
def home():
    return jsonify({"message": "Hospital Management and Predictive Healthcare API is running"})

# ============================================================
# PATIENT ROUTES (CRUD)
# ============================================================

@app.route("/api/patients", methods=["POST"])
def add_patient():
    data = request.json
    patient = {
        "name": data.get("name"),
        "age": data.get("age"),
        "gender": data.get("gender"),
        "contact": data.get("contact"),
        "history": data.get("history", []),
    }
    result = patients_col.insert_one(patient)
    patient["_id"] = str(result.inserted_id)
    return jsonify(patient), 201

@app.route("/api/patients", methods=["GET"])
def get_patients():
    patients = [serialize_doc(p) for p in patients_col.find()]
    return jsonify(patients), 200

@app.route("/api/patients/<id>", methods=["GET"])
def get_patient(id):
    try:
        patient = patients_col.find_one({"_id": ObjectId(id)})
    except:
        return jsonify({"error": "Invalid ID format"}), 400
    if not patient:
        return jsonify({"error": "Patient not found"}), 404
    return jsonify(serialize_doc(patient)), 200

@app.route("/api/patients/<id>", methods=["PUT"])
def update_patient(id):
    data = request.json
    try:
        result = patients_col.update_one({"_id": ObjectId(id)}, {"$set": data})
    except:
        return jsonify({"error": "Invalid ID format"}), 400
    if result.matched_count == 0:
        return jsonify({"error": "Patient not found"}), 404
    updated = patients_col.find_one({"_id": ObjectId(id)})
    return jsonify(serialize_doc(updated)), 200

@app.route("/api/patients/<id>", methods=["DELETE"])
def delete_patient(id):
    try:
        result = patients_col.delete_one({"_id": ObjectId(id)})
    except:
        return jsonify({"error": "Invalid ID format"}), 400
    if result.deleted_count == 0:
        return jsonify({"error": "Patient not found"}), 404
    return jsonify({"message": "Patient deleted successfully"}), 200

# ============================================================
# DOCTOR ROUTES (CRUD)
# ============================================================

@app.route("/api/doctors", methods=["POST"])
def add_doctor():
    data = request.json
    doctor = {
        "name": data.get("name"),
        "specialization": data.get("specialization"),
        "contact": data.get("contact"),
        "available_slots": data.get("available_slots", [])
    }
    result = doctors_col.insert_one(doctor)
    doctor["_id"] = str(result.inserted_id)
    return jsonify(doctor), 201

@app.route("/api/doctors", methods=["GET"])
def get_doctors():
    doctors = [serialize_doc(d) for d in doctors_col.find()]
    return jsonify(doctors), 200

@app.route("/api/doctors/<id>", methods=["PUT"])
def update_doctor(id):
    data = request.json
    try:
        result = doctors_col.update_one({"_id": ObjectId(id)}, {"$set": data})
    except:
        return jsonify({"error": "Invalid ID format"}), 400
    if result.matched_count == 0:
        return jsonify({"error": "Doctor not found"}), 404
    updated = doctors_col.find_one({"_id": ObjectId(id)})
    return jsonify(serialize_doc(updated)), 200

@app.route("/api/doctors/<id>", methods=["DELETE"])
def delete_doctor(id):
    try:
        result = doctors_col.delete_one({"_id": ObjectId(id)})
    except:
        return jsonify({"error": "Invalid ID format"}), 400
    if result.deleted_count == 0:
        return jsonify({"error": "Doctor not found"}), 404
    return jsonify({"message": "Doctor deleted successfully"}), 200

# ============================================================
# APPOINTMENT ROUTES (CRUD)
# ============================================================

@app.route("/api/appointments", methods=["POST"])
def add_appointment():
    data = request.json

    patient_id = data.get("patient_id")
    doctor_id = data.get("doctor_id")
    date = data.get("date")
    time = data.get("time")

    # -------------------------------
    # APPOINTMENT CONFLICT CHECK
    # -------------------------------
    existing_appointment = appointments_col.find_one({
        "doctor_id": doctor_id,
        "date": date,
        "time": time
    })

    if existing_appointment:
        return jsonify({
            "error": "Doctor already has an appointment at this date and time"
        }), 409   # 409 = Conflict

    # -------------------------------
    # CREATE APPOINTMENT
    # -------------------------------
    appointment = {
        "patient_id": patient_id,
        "doctor_id": doctor_id,
        "date": date,
        "time": time,
        "status": "Scheduled"
    }

    result = appointments_col.insert_one(appointment)
    appointment["_id"] = str(result.inserted_id)

    return jsonify(appointment), 201


@app.route("/api/appointments", methods=["GET"])
def get_appointments():
    appointments = [serialize_doc(a) for a in appointments_col.find()]
    return jsonify(appointments), 200

@app.route("/api/appointments/<id>", methods=["PUT"])
def update_appointment(id):
    data = request.json
    try:
        result = appointments_col.update_one({"_id": ObjectId(id)}, {"$set": data})
    except:
        return jsonify({"error": "Invalid ID format"}), 400
    if result.matched_count == 0:
        return jsonify({"error": "Appointment not found"}), 404
    updated = appointments_col.find_one({"_id": ObjectId(id)})
    return jsonify(serialize_doc(updated)), 200

@app.route("/api/appointments/<id>", methods=["DELETE"])
def delete_appointment(id):
    try:
        result = appointments_col.delete_one({"_id": ObjectId(id)})
    except:
        return jsonify({"error": "Invalid ID format"}), 400
    if result.deleted_count == 0:
        return jsonify({"error": "Appointment not found"}), 404
    return jsonify({"message": "Appointment deleted successfully"}), 200

@app.route("/api/appointments/doctor/<doctor_id>", methods=["GET"])
def get_appointments_by_doctor(doctor_id):
    appointments = [serialize_doc(a) for a in appointments_col.find({"doctor_id": doctor_id})]
    return jsonify(appointments), 200

@app.route("/api/appointments/patient/<patient_id>", methods=["GET"])
def get_appointments_by_patient(patient_id):
    appointments = [serialize_doc(a) for a in appointments_col.find({"patient_id": patient_id})]
    return jsonify(appointments), 200

# ============================================================
# ML PREDICTION ROUTE
# ============================================================

@app.route("/api/predict", methods=["POST"])
def predict_risk():
    if model is None:
        return jsonify({"error": "ML Model not loaded"}), 500
    data = request.json
    try:
        age = float(data.get("age"))
        bp = float(data.get("bp"))
        chol = float(data.get("chol"))
        diabetic = int(data.get("diabetic"))
    except:
        return jsonify({"error": "Invalid input values"}), 400

    features = [[age, bp, chol, diabetic]]
    prediction = model.predict(features)[0]
    prob = model.predict_proba(features)[0][1]  # probability of class 1

    if prob > 0.7:
        risk = "High"
    elif prob > 0.4:
        risk = "Medium"
    else:
        risk = "Low"

    predictions_col.insert_one({
        "age": age,
        "bp": bp,
        "chol": chol,
        "diabetic": diabetic,
        "prediction": int(prediction),
        "probability": float(prob),
        "risk_level": risk
    })

    return jsonify({
        "prediction": int(prediction),
        "probability": prob,
        "risk_level": risk
    })

# ============================================================
# START THE SERVER
# ============================================================
if __name__ == "__main__":
    app.run(debug=True)
