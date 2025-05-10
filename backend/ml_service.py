from flask import Flask, request, jsonify
import tensorflow as tf
import numpy as np
import os

app = Flask(__name__)

# Load the models
anomaly_model = tf.keras.models.load_model('ml_models/anomaly_detection/model.keras')
risk_model = tf.keras.models.load_model('ml_models/risk_scoring/model.keras')
print(anomaly_model)
print(risk_model)
print(anomaly_model.summary())
print(risk_model.summary())




def normalize_features(features):
    # Normalize features similar to the JavaScript implementation
    
    normalized_anomaly_features = [
        features[0] / 10000,  # amount
        features[1] / 24,     # hour
        features[2] / 6,      # day of week
        min(features[3] / 10, 1),  # amount ratio
        min(features[4] / 100, 1)  # sender frequency
    ]
    
    normalized_risk_features = [
        features[0] / 10000,    # amount
        features[1] / 24,       # hour
        features[2] / 6,        # day of week
        features[3] / 10000,    # sender avg amount
        features[4] / 10000,    # sender max amount
        min(features[5] / 100, 1),  # sender frequency
        features[6] / 10000,    # receiver avg amount
        min(features[7] / 100, 1)   # receiver frequency
    ]
    
    return normalized_anomaly_features, normalized_risk_features

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        features = data['features']
        
        # Normalize features
        anomaly_features, risk_features = normalize_features(features)
        
        # Convert to numpy arrays
        anomaly_input = np.array([anomaly_features])
        risk_input = np.array([risk_features])
        
        # Get predictions
        anomaly_score = float(anomaly_model.predict(anomaly_input)[0][0])
        
        risk_score = 0
        if anomaly_score > 0.5:
            risk_score = float(risk_model.predict(risk_input)[0][0])
            risk_score = min(max(risk_score, 0), 1)
        
        return jsonify({
            'anomalyScore': anomaly_score,
            'riskScore': risk_score,
            'requiresReview': anomaly_score > 0.7 or risk_score > 0.6
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(port=8000) 