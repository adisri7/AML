import axios from 'axios'
import { Transaction } from '../models/transactions.js'
import { User } from '../models/user.js'
import { Alert } from '../models/alert.js'

class MLService{
    constructor(){
        this.anomalyModel=null;
        this.riskScoringModel=null;
        this.modelReady=false;
        this.pythonServiceUrl = 'http://localhost:8000';
    }
    async initializeModels(){
        try{
            // Test connection to Python service
            await axios.get(`${this.pythonServiceUrl}/predict`);
            this.modelReady = true;
            console.log('ML service initialized successfully');
        }catch(err){
            console.error('Failed to initialize ML service:', err);
            this.modelReady = false;
            
        }
    }
    async createSimpleModels(){
        this.anomalyModel=tf.sequential();
        this.anomalyModel.add(
            tf.layers.dense({
                inputShape:[5],
                units:10,
                activation:'relu'
            })
        )
        this.anomalyModel.add(tf.layers.dense({
            units: 5,
            activation: 'relu'
          }));
          this.anomalyModel.add(tf.layers.dense({
            units: 1,
            activation: 'sigmoid'
          }));
          
          this.anomalyModel.compile({
            optimizer: 'adam',
            loss: 'binaryCrossentropy',
            metrics: ['accuracy']
          });
          this.riskScoringModel = tf.sequential();
    this.riskScoringModel.add(tf.layers.dense({
      inputShape: [8], // More comprehensive features
      units: 16,
      activation: 'relu'
    }));
    this.riskScoringModel.add(tf.layers.dense({
      units: 8,
      activation: 'relu'
    }));
    this.riskScoringModel.add(tf.layers.dense({
      units: 1,
      activation: 'linear'
    }));
    
    this.riskScoringModel.compile({
      optimizer: 'rmsprop',
      loss: 'meanSquaredError'
    });
    
    this.modelReady = true;
    console.log('Simple ML models created as fallback');
    }
    async  analyzeTransaction(transaction, senderHistory, receiverHistory ){
        if(!this.modelReady){
            console.warn('ML service not ready, using rule-based analysis');
           return this.ruleBasedAnalysis(transaction);
        }
        try{
            const features = this.extractFeatures(transaction, senderHistory, receiverHistory);
            
            // Send features to Python service
            const response = await axios.post(`${this.pythonServiceUrl}/predict`, {
                features: features.anomalyFeatures.concat(features.riskFeatures)
            });

            const { anomalyScore, riskScore, requiresReview } = response.data;

            if (requiresReview) {
                await this.generateAlert(transaction, anomalyScore, riskScore);
            }
            
            return {
                anomalyScore,
                riskScore,
                requiresReview
            };
        }catch(err){
            console.error('ML analysis failed:', err);
            return this.ruleBasedAnalysis(transaction);
        }
    }

    extractFeatures(transaction, senderHistory, receiverHistory){
        const date=new Date(transaction.timestamp);
        const hour=date.getHours();
        const day=date.getDay();
        const senderAvgAmount =senderHistory.length>0? senderHistory.reduce((sum, tx) => sum + tx.amount, 0) / senderHistory.length : 0;
        const senderMaxAmount= senderHistory.length>0? Math.max(...senderHistory.map(tx => tx.amount)) : 0;
        const senderFrequency= senderHistory.length;
        const amountRatio=senderAvgAmount>0? transaction.amount/senderAvgAmount:1;
        const anomalyFeatures = [
            transaction.amount,
            hour,
            dayOfWeek,
            amountRatio,
            senderFrequency
          ];
          const riskFeatures = [
            transaction.amount,
            hour,
            dayOfWeek,
            senderAvgAmount,
            senderMaxAmount,
            senderFrequency,
            receiverAvgAmount,
            receiverFrequency
          ];
          
          return { anomalyFeatures, riskFeatures };
    }
    normalizeFeatures(features){
        const normalizedAnomalyFeatures=[
            features.anomalyFeatures[0] / 10000, // amount
            features.anomalyFeatures[1] / 24,    // hour
            features.anomalyFeatures[2] / 6,     // day of week
            Math.min(features.anomalyFeatures[3] / 10, 1), // amount ratio capped at 10x
            Math.min(features.anomalyFeatures[4] / 100, 1) // sender frequency capped at 100

        ]
        const normalizedRiskFeatures = [
            features.riskFeatures[0] / 10000,    // amount
            features.riskFeatures[1] / 24,       // hour
            features.riskFeatures[2] / 6,        // day of week
            features.riskFeatures[3] / 10000,    // sender avg amount
            features.riskFeatures[4] / 10000,    // sender max amount
            Math.min(features.riskFeatures[5] / 100, 1), // sender frequency
            features.riskFeatures[6] / 10000,    // receiver avg amount
            Math.min(features.riskFeatures[7] / 100, 1)  // receiver frequency
          ];
          
          return { 
            anomalyFeatures: normalizedAnomalyFeatures, 
            riskFeatures: normalizedRiskFeatures 
          };
    }
    async updateModels(transaction,knownFraudCases){
        if(!transaction || transaction.length<100){
            console.warn('Insufficient data for model update');
            return;
        }
        const features=[];
        const labels=[];
        for(const tx of transaction){
            const isfraud=knownFraudCases.some(fraudCase=> fraudCase.transactionId.toString()===tx._id.toString());
            const senderHistory = await Transaction.find({ 
              senderId: tx.senderId,
              _id: { $ne: tx._id },
              timestamp: { $lt: tx.timestamp }
            }).sort({ timestamp: -1 }).limit(10);
            
            const receiverHistory = await Transaction.find({
              receiverId: tx.receiverId,
              _id: { $ne: tx._id },
              timestamp: { $lt: tx.timestamp }
            }).sort({ timestamp: -1 }).limit(10);
            
            // Extract features
            const txFeatures = this.extractFeatures(tx, senderHistory, receiverHistory);
            features.push(txFeatures.anomalyFeatures);
            labels.push(isFraud ? 1 : 0);
        }
        // Convert to tensors
    const xs = tf.tensor2d(features);
    const ys = tf.tensor1d(labels);
    
    // Train model
    await this.anomalyModel.fit(xs, ys, {
      epochs: 10,
      batchSize: 32,
      validationSplit: 0.2,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          console.log(`Epoch ${epoch}: loss = ${logs.loss}, accuracy = ${logs.acc}`);
        }
      }
    });
    
    // Save updated model
    await this.anomalyModel.save('file://' + __dirname + '/../ml_models/anomaly_detection');
    console.log('Model updated and saved');
    
    // Clean up tensors
    tf.dispose([xs, ys]);
    
    return true;
    }
    async generateAlert(transaction, anomalyScore, riskScore){
      let alertType = 'unusual_pattern';
      if (transaction.amount > 10000) {
        alertType = 'large_transaction';
      }
      let severity = 'low';
      if (riskScore > 0.8) {
        severity = 'critical';
      } else if (riskScore > 0.7) {
        severity = 'high';
      } else if (riskScore > 0.6) {
        severity = 'medium';
      }
    const alert=new Alert({
      transactionId: transaction._id,
      userId: transaction.senderId,
      alertType,
      severity,
      description: `Suspicious transaction detected with anomaly score ${anomalyScore.toFixed(2)} and risk score ${riskScore.toFixed(2)}`,
      mlConfidence: Math.max(anomalyScore, riskScore)
    })  
      await alert.save();
      return alert;
    }
    ruleBasedAnalysis(transaction) {
      // Simple rule-based analysis as fallback
      let anomalyScore = 0;
      let riskScore = 0;
      
      // Check for large amounts
      if (transaction.amount > 10000) {
        anomalyScore += 0.7;
        riskScore += 0.5;
      } else if (transaction.amount > 5000) {
        anomalyScore += 0.4;
        riskScore += 0.3;
      }
      
      // Check time of day (late night transactions may be suspicious)
      const hour = new Date(transaction.timestamp).getHours();
      if (hour < 6 || hour > 23) {
        anomalyScore += 0.2;
        riskScore += 0.1;
      }
      
      // Apply some randomness to simulate ML behavior
      anomalyScore += Math.random() * 0.1;
      riskScore += Math.random() * 0.1;
      
      // Cap scores at 1.0
      anomalyScore = Math.min(anomalyScore, 1.0);
      riskScore = Math.min(riskScore, 1.0);
      
      return {
        anomalyScore,
        riskScore,
        requiresReview: anomalyScore > 0.7 || riskScore > 0.6
      };
    }
    async trainModels(trainingData) {
      if (!trainingData || trainingData.length < 100) {
        console.warn('Insufficient training data. At least 100 samples required.');
        return { success: false, message: 'Insufficient training data' };
      }
    
      try {
        console.log(`Starting model training with ${trainingData.length} samples...`);
    
        // Extract features and labels from training data
        const features = [];
        const anomalyLabels = [];
        const riskScores = [];
    
        // Process each transaction in the training data
        for (const transaction of trainingData) {
          // Get transaction history for context
          const senderHistory = await Transaction.find({ 
            senderId: transaction.senderId,
            _id: { $ne: transaction._id },
            timestamp: { $lt: transaction.timestamp }
          }).sort({ timestamp: -1 }).limit(10);
          
          const receiverHistory = await Transaction.find({
            receiverId: transaction.receiverId,
            _id: { $ne: transaction._id },
            timestamp: { $lt: transaction.timestamp }
          }).sort({ timestamp: -1 }).limit(10);
          
          // Extract features
          const extractedFeatures = this.extractFeatures(transaction, senderHistory, receiverHistory);
          
          // Use the normalized features
          const normalizedFeatures = this.normalizeFeatures(extractedFeatures);
          
          // Add to feature arrays
          features.push(normalizedFeatures.anomalyFeatures);
          
          // For anomaly detection model (binary classification)
          // Use isAnomalous flag if provided, otherwise use a threshold on existing risk score
          const isAnomalous = transaction.isAnomalous !== undefined ? 
                              transaction.isAnomalous : 
                              (transaction.riskScore > 0.7);
          anomalyLabels.push(isAnomalous ? 1 : 0);
          
          // For risk scoring model (regression)
          // Use the provided riskScore if available
          riskScores.push(transaction.riskScore || 0);
        }
        
        console.log(`Processed ${features.length} transactions for training`);
        
        // Split data into training and validation sets (80/20 split)
        const splitIndex = Math.floor(features.length * 0.8);
        
        // Training data
        const trainingFeatures = features.slice(0, splitIndex);
        const trainingAnomalyLabels = anomalyLabels.slice(0, splitIndex);
        const trainingRiskScores = riskScores.slice(0, splitIndex);
        
        // Validation data
        const validationFeatures = features.slice(splitIndex);
        const validationAnomalyLabels = anomalyLabels.slice(splitIndex);
        const validationRiskScores = riskScores.slice(splitIndex);
        
        // Convert to tensors
        const trainingX = tf.tensor2d(trainingFeatures);
        const trainingAnomalyY = tf.tensor1d(trainingAnomalyLabels);
        const trainingRiskY = tf.tensor1d(trainingRiskScores);
        
        const validationX = tf.tensor2d(validationFeatures);
        const validationAnomalyY = tf.tensor1d(validationAnomalyLabels);
        const validationRiskY = tf.tensor1d(validationRiskScores);
        
        // Train anomaly detection model
        console.log('Training anomaly detection model...');
        const anomalyTrainingHistory = await this.anomalyModel.fit(trainingX, trainingAnomalyY, {
          epochs: 50,
          batchSize: 32,
          validationData: [validationX, validationAnomalyY],
          callbacks: {
            onEpochEnd: (epoch, logs) => {
              if (epoch % 5 === 0) {
                console.log(`Anomaly model - Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}, accuracy = ${logs.acc.toFixed(4)}, val_loss = ${logs.val_loss.toFixed(4)}, val_acc = ${logs.val_acc.toFixed(4)}`);
              }
            }
          },
          shuffle: true
        });
        
        // Evaluate anomaly model on validation data
        const anomalyEvaluation = this.anomalyModel.evaluate(validationX, validationAnomalyY);
        const anomalyLoss = anomalyEvaluation[0].dataSync()[0];
        const anomalyAccuracy = anomalyEvaluation[1].dataSync()[0];
        
        console.log(`Anomaly model evaluation - Loss: ${anomalyLoss.toFixed(4)}, Accuracy: ${anomalyAccuracy.toFixed(4)}`);
        
        // Train risk scoring model (for high-risk transactions only)
        console.log('Training risk scoring model...');
        
        // Extract features for risk model (typically high-risk transactions)
        const highRiskIndices = trainingAnomalyLabels.map((label, index) => ({ label, index }))
          .filter(item => item.label > 0.5)
          .map(item => item.index);
          
        // If we have enough high-risk samples, train the risk model
        if (highRiskIndices.length > 20) {
          // Extract high-risk features
          const highRiskFeatures = highRiskIndices.map(index => {
            // We need the full feature set for risk scoring
            return this.normalizeFeatures(
              this.extractFeatures(
                trainingData[index], 
                [], // We've already processed the history earlier
                []
              )
            ).riskFeatures;
          });
          
          // Extract corresponding risk scores
          const highRiskScores = highRiskIndices.map(index => riskScores[index]);
          
          // Convert to tensors
          const riskX = tf.tensor2d(highRiskFeatures);
          const riskY = tf.tensor1d(highRiskScores);
          
          // Train risk model
          const riskTrainingHistory = await this.riskScoringModel.fit(riskX, riskY, {
            epochs: 50,
            batchSize: 16,
            validationSplit: 0.2,
            callbacks: {
              onEpochEnd: (epoch, logs) => {
                if (epoch % 5 === 0) {
                  console.log(`Risk model - Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}, val_loss = ${logs.val_loss ? logs.val_loss.toFixed(4) : 'N/A'}`);
                }
              }
            },
            shuffle: true
          });
          
          // Clean up tensors
          riskX.dispose();
          riskY.dispose();
        } else {
          console.warn('Not enough high-risk samples to train risk scoring model');
        }
        
        // Save models
        try {
          await this.anomalyModel.save('file://' + __dirname + '/../ml_models/anomaly_detection');
          await this.riskScoringModel.save('file://' + __dirname + '/../ml_models/risk_scoring');
          console.log('Models saved successfully');
        } catch (saveError) {
          console.error('Error saving models:', saveError);
        }
        
        // Clean up tensors
        trainingX.dispose();
        trainingAnomalyY.dispose();
        trainingRiskY.dispose();
        validationX.dispose();
        validationAnomalyY.dispose();
        validationRiskY.dispose();
        
        console.log('Model training completed');
        
        return { 
          success: true, 
          message: 'Training completed successfully',
          anomalyModelMetrics: {
            finalLoss: anomalyTrainingHistory.history.loss[anomalyTrainingHistory.history.loss.length - 1],
            finalAccuracy: anomalyTrainingHistory.history.acc[anomalyTrainingHistory.history.acc.length - 1],
            validationLoss: anomalyLoss,
            validationAccuracy: anomalyAccuracy
          }
        };
      } catch (error) {
        console.error('Error during model training:', error);
        return { 
          success: false, 
          message: 'Error during model training: ' + error.message 
        };
      }
    }
}
export const mlservice=new MLService();
