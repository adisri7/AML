from flask import Flask, request, jsonify
import tensorflow as tf
import numpy as np
import os
from datetime import datetime
from bson import ObjectId
from pymongo import MongoClient
from dotenv import load_dotenv
from flask_cors import CORS
import joblib

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# MongoDB connection
mongo_uri = os.getenv('MONGO_URI', 'mongodb://localhost:27017/aml')
client = MongoClient(mongo_uri)
db = client['aml']

# Load the models and scaler
try:
    # Load the feature scaler
    scaler_path = os.path.join('ml_models', 'feature_scaler.pkl')
    if os.path.exists(scaler_path):
        scaler = joblib.load(scaler_path)
    else:
        scaler = None
        print("Warning: Feature scaler not found, using raw features")

    # Load the models
    anomaly_model = tf.keras.models.load_model(os.path.join('ml_models', 'anomaly_detection', 'model.keras'))
    risk_model = tf.keras.models.load_model(os.path.join('ml_models', 'risk_scoring', 'model.keras'))
    print("Models loaded successfully")
except Exception as e:
    print(f"Error loading models: {str(e)}")
    # Create dummy models for testing
    anomaly_model = tf.keras.Sequential([
        tf.keras.layers.Dense(1, activation='sigmoid', input_shape=(5,))
    ])
    risk_model = tf.keras.Sequential([
        tf.keras.layers.Dense(1, activation='sigmoid', input_shape=(8,))
    ])

def normalize_features(features):
    try:
        if not isinstance(features, list):
            raise ValueError("Features must be a list")
            
        if len(features) < 5:
            raise ValueError(f"Expected 5 features, got {len(features)}")
            
        # Convert all features to float
        features = [float(f) for f in features]
        
        # Normalize features
        normalized_anomaly_features = [
            features[0] / 10000,  # amount
            features[1] / 24,     # hour
            features[2] / 6,      # day of week
            min(features[3] / 10, 1),  # sender frequency
            min(features[4] / 100, 1)  # receiver frequency
        ]
        
        # For risk features, we'll use the same normalized values
        # In a real system, you would have more historical data
        normalized_risk_features = [
            features[0] / 10000,    # amount
            features[1] / 24,       # hour
            features[2] / 6,        # day of week
            features[0] / 10000,    # sender avg amount (using current amount as dummy)
            features[0] * 1.2 / 10000,  # sender max amount (dummy)
            min(features[3] / 100, 1),  # sender frequency
            features[0] / 10000,    # receiver avg amount (dummy)
            min(features[4] / 100, 1)   # receiver frequency
        ]
        
        return normalized_anomaly_features, normalized_risk_features
    except (ValueError, TypeError) as e:
        raise ValueError(f"Error normalizing features: {str(e)}")

def predict_with_model(model, input_data):
    try:
        # Convert input to numpy array and ensure correct shape
        input_array = np.array(input_data, dtype=np.float32)
        if len(input_array.shape) == 1:
            input_array = input_array.reshape(1, -1)
            
        # Make prediction
        prediction = model.predict(input_array, verbose=0)
        return float(prediction[0][0])
    except Exception as e:
        app.logger.error(f"Error making prediction: {str(e)}")
        # Return a default value if prediction fails
        return 0.5

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        if not data:
            return jsonify({'error': 'No data provided'}), 400
            
        if 'features' not in data:
            return jsonify({'error': 'Missing features data'}), 400
            
        features = data['features']
        transaction_id = data.get('transactionId')
        
        # Normalize features
        try:
            anomaly_features, risk_features = normalize_features(features)
        except ValueError as e:
            return jsonify({'error': str(e)}), 400
        
        # Get predictions
        anomaly_score = predict_with_model(anomaly_model, anomaly_features)
        
        risk_score = 0
        if anomaly_score > 0.5:
            risk_score = predict_with_model(risk_model, risk_features)
            risk_score = min(max(risk_score, 0), 1)
        
        requires_review = anomaly_score > 0.7 or risk_score > 0.6
        
        return jsonify({
            'anomalyScore': anomaly_score,
            'riskScore': risk_score,
            'requiresReview': requires_review
        })
        
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        app.logger.error(f"Error processing ML prediction: {str(e)}")
        return jsonify({'error': 'Error processing ML prediction', 'details': str(e)}), 500

if __name__ == '__main__':
    app.run(port=8000, debug=True) 