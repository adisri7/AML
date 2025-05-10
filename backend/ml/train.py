# ML Model Implementation
# Python script for training the AML detection models
# This would be run separately from the MERN application to generate models
# that are then loaded by the Node.js application

import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.models import Sequential, Model
from tensorflow.keras.layers import Dense, Input, LSTM, Dropout, BatchNormalization
from tensorflow.keras.optimizers import Adam
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.metrics import confusion_matrix, classification_report
import matplotlib.pyplot as plt
import seaborn as sns
import os
import datetime
import joblib

# Set seeds for reproducibility
np.random.seed(42)
tf.random.set_seed(42)

# Define the paths
DATA_PATH = './data/'
MODEL_OUTPUT_PATH = './ml_models/'


# Create directory for model output if it doesn't exist
os.makedirs(MODEL_OUTPUT_PATH, exist_ok=True)
os.makedirs(os.path.join(MODEL_OUTPUT_PATH, 'anomaly_detection'), exist_ok=True)
os.makedirs(os.path.join(MODEL_OUTPUT_PATH, 'risk_scoring'), exist_ok=True)

def load_and_preprocess_data():
    """
    Load transaction data and preprocess it for model training.
    In a real scenario, this would load from a database or CSV export.
    
    Returns:
        X_train, X_test, y_train, y_test, scaler
    """
    # For this example, we'll create synthetic data
    # In a real implementation, you would load historical transaction data
    print("Generating synthetic transaction data for training...")
    
    # Generate synthetic data
    n_samples = 10000
    
    # Features
    amounts = np.random.exponential(scale=1000, size=n_samples)
    hour_of_day = np.random.randint(0, 24, size=n_samples)
    day_of_week = np.random.randint(0, 7, size=n_samples)
    account_age = np.random.randint(1, 1000, size=n_samples)
    transaction_frequency = np.random.exponential(scale=10, size=n_samples)
    avg_transaction_amount = np.random.exponential(scale=800, size=n_samples)
    is_international = np.random.choice([0, 1], size=n_samples, p=[0.9, 0.1])
    num_recipients = np.random.poisson(lam=3, size=n_samples)
    
    # Create DataFrame
    data = pd.DataFrame({
        'amount': amounts,
        'hour_of_day': hour_of_day,
        'day_of_week': day_of_week,
        'account_age_days': account_age,
        'transaction_frequency': transaction_frequency,
        'avg_transaction_amount': avg_transaction_amount,
        'is_international': is_international,
        'num_recipients': num_recipients
    })
    
    # Generate labels - a combination of rules to simulate fraud
    # Higher amounts, unusual hours, international transfers, and high frequency
    # are more likely to be fraud
    fraud_score = (
        (data['amount'] > 2000) * 2 +
        ((data['hour_of_day'] < 6) | (data['hour_of_day'] > 22)) * 1.5 +
        (data['is_international'] == 1) * 2 +
        (data['transaction_frequency'] > 15) * 1 +
        (data['num_recipients'] > 5) * 1.5 +
        np.random.normal(0, 1, size=n_samples)  # Add some randomness
    )
    
    # Normalize fraud score 0-1 and then use a threshold to create binary labels
    fraud_score = (fraud_score - fraud_score.min()) / (fraud_score.max() - fraud_score.min())
    data['fraud_score'] = fraud_score
    data['is_fraud'] = (fraud_score > 0.8).astype(int)
    
    # Adjust the number of fraud cases to be imbalanced (more realistic)
    # Make sure we have around 5-10% fraudulent transactions
    fraud_ratio = data['is_fraud'].mean()
    print(f"Initial fraud ratio: {fraud_ratio:.4f}")
    
    # If we have too many fraud cases, downsample them
    if fraud_ratio > 0.1:
        fraud_data = data[data['is_fraud'] == 1]
        non_fraud_data = data[data['is_fraud'] == 0]
        fraud_to_keep = int(len(non_fraud_data) * 0.1)
        fraud_data = fraud_data.sample(fraud_to_keep, random_state=42)
        data = pd.concat([non_fraud_data, fraud_data])
    
    # Final fraud ratio
    fraud_ratio = data['is_fraud'].mean()
    print(f"Final fraud ratio: {fraud_ratio:.4f}")
    
    # Split into features and target
    X = data.drop(['is_fraud', 'fraud_score'], axis=1)
    y = data['is_fraud']
    
    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Scale the features
    scaler = MinMaxScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Save the scaler for future use
    joblib.dump(scaler, os.path.join(MODEL_OUTPUT_PATH, 'feature_scaler.pkl'))
    
    return X_train_scaled, X_test_scaled, y_train, y_test, X.columns.tolist()

def build_anomaly_detection_model(input_shape):
    """
    Build a neural network for detecting anomalous transactions.
    
    Args:
        input_shape: Shape of the input features
        
    Returns:
        Compiled TensorFlow model
    """
    model = Sequential([
        Dense(32, activation='relu', input_shape=(input_shape,)),
        BatchNormalization(),
        Dropout(0.3),
        Dense(16, activation='relu'),
        BatchNormalization(),
        Dropout(0.3),
        Dense(8, activation='relu'),
        Dense(1, activation='sigmoid')
    ])
    
    model.compile(
        optimizer=Adam(learning_rate=0.001),
        loss='binary_crossentropy',
        metrics=['accuracy', tf.keras.metrics.AUC(), tf.keras.metrics.Precision(), tf.keras.metrics.Recall()]
    )
    
    return model

def build_risk_scoring_model(input_shape):
    """
    Build a regression model for risk scoring.
    
    Args:
        input_shape: Shape of the input features
        
    Returns:
        Compiled TensorFlow model
    """
    model = Sequential([
        Dense(64, activation='relu', input_shape=(input_shape,)),
        BatchNormalization(),
        Dropout(0.3),
        Dense(32, activation='relu'),
        BatchNormalization(),
        Dropout(0.3),
        Dense(16, activation='relu'),
        Dense(1, activation='sigmoid')  # Output is a risk score between 0 and 1
    ])
    
    model.compile(
        optimizer=Adam(learning_rate=0.001),
        loss='mean_squared_error',
        metrics=['mean_absolute_error']
    )
    
    return model

def train_and_evaluate():
    """
    Train and evaluate both models.
    """
    # Load and preprocess data
    X_train, X_test, y_train, y_test, feature_names = load_and_preprocess_data()
    
    # Get input shape
    input_shape = X_train.shape[1]
    
    # Save feature names for reference
    with open(os.path.join(MODEL_OUTPUT_PATH, 'feature_names.txt'), 'w') as f:
        f.write(','.join(feature_names))
    
    print("Training anomaly detection model...")
    # Build and train anomaly detection model
    anomaly_model = build_anomaly_detection_model(input_shape)
    
    # Use early stopping to prevent overfitting
    early_stopping = tf.keras.callbacks.EarlyStopping(
        monitor='val_loss',
        patience=10,
        restore_best_weights=True
    )
    
    # Train the model
    anomaly_history = anomaly_model.fit(
        X_train, y_train,
        epochs=50,
        batch_size=64,
        validation_split=0.2,
        callbacks=[early_stopping],
        verbose=1
    )
    
    # Evaluate the model
    anomaly_results = anomaly_model.evaluate(X_test, y_test)
    print(f"Anomaly Detection Model - Test Loss: {anomaly_results[0]:.4f}, Accuracy: {anomaly_results[1]:.4f}")
    
    # Generate predictions for visualization
    y_pred_proba = anomaly_model.predict(X_test)
    y_pred = (y_pred_proba > 0.5).astype(int)
    
    # Print classification report
    print("\nClassification Report (Anomaly Detection):")
    print(classification_report(y_test, y_pred))
    
    # Plot confusion matrix
    cm = confusion_matrix(y_test, y_pred)
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
    plt.xlabel('Predicted')
    plt.ylabel('Actual')
    plt.title('Confusion Matrix - Anomaly Detection')
    plt.savefig(os.path.join(MODEL_OUTPUT_PATH, 'anomaly_confusion_matrix.png'))
    
    # Save the model
    anomaly_model.save(os.path.join(MODEL_OUTPUT_PATH, 'anomaly_detection', 'model.keras'))
    
    # Convert to TensorFlow.js format for use in the web application
    tfjs_target_dir = os.path.join(MODEL_OUTPUT_PATH, 'anomaly_detection')
    # In a real implementation, you would use the tensorflowjs_converter here
    
    print("\nTraining risk scoring model...")
    # For the risk scoring model, we'll use the fraud_score as the target
    # which would give us a continuous risk value
    
    # We need to regenerate this since we didn't keep it earlier
    n_samples = len(X_train)
    fraud_score = np.zeros(n_samples)
    
    # Use predicted probabilities from anomaly model as a base
    # and add some additional factors for the risk model
    risk_train = anomaly_model.predict(X_train).flatten()
    
    # Build and train risk scoring model
    risk_model = build_risk_scoring_model(input_shape)
    
    # Train the model
    risk_history = risk_model.fit(
        X_train, risk_train,
        epochs=50,
        batch_size=64,
        validation_split=0.2,
        callbacks=[early_stopping],
        verbose=1
    )
    
    # Save the risk model
    risk_model.save(os.path.join(MODEL_OUTPUT_PATH, 'risk_scoring', 'model.keras'))
    
    # Convert to TensorFlow.js format for use in the web application
    tfjs_target_dir = os.path.join(MODEL_OUTPUT_PATH, 'risk_scoring')
    # In a real implementation, you would use the tensorflowjs_converter here
    
    print("\nModel training complete.")
    print(f"Models saved to {MODEL_OUTPUT_PATH}")
    
    # Create a simple model info file
    model_info = {
        'anomaly_detection': {
            'accuracy': float(anomaly_results[1]),
            'auc': float(anomaly_results[2]),
            'precision': float(anomaly_results[3]),
            'recall': float(anomaly_results[4]),
            'training_date': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        },
        'risk_scoring': {
            'mean_absolute_error': float(risk_model.evaluate(X_test, anomaly_model.predict(X_test).flatten())[1]),
            'training_date': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }
    }
    
    # Save model info as JSON
    import json
    with open(os.path.join(MODEL_OUTPUT_PATH, 'model_info.json'), 'w') as f:
        json.dump(model_info, f, indent=2)

if __name__ == "__main__":
    train_and_evaluate()