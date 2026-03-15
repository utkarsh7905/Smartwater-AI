"""
SmartWater AI - AI Predictor Service
LSTM model integration for leak prediction and RUL estimation

This module tries to load a trained TensorFlow/Keras LSTM model.
If the model file is not found, it falls back to a simulated predictor.

To train the real model, run: python train_model.py
"""

import numpy as np
from datetime import datetime
from typing import List, Dict, Optional, Tuple
from pathlib import Path
import random


# Path to trained model
MODEL_DIR = Path(__file__).parent.parent / "models"
MODEL_H5_PATH = MODEL_DIR / "lstm_leak_predictor.h5"
MODEL_KERAS_PATH = MODEL_DIR / "lstm_leak_predictor.keras"


class LSTMPredictor:
    """
    LSTM-based predictor for water pipe leak detection and RUL estimation.
    
    Attempts to load a real trained TensorFlow model.
    Falls back to simulation if model file is not found.
    """
    
    def __init__(self, model_path: Optional[str] = None):
        self.model = None
        self.model_version = "LSTM-v2.1"
        self.using_real_model = False
        self.sequence_length = 10   # Must match train_model.py SEQUENCE_LENGTH
        self.feature_names = ['pressure', 'flow_rate']
        self._load_model(model_path)
    
    def _load_model(self, model_path: Optional[str] = None):
        """
        Load the trained LSTM model file.
        Falls back to SimulatedLSTM if TensorFlow or model file is unavailable.
        """
        # Determine which model file to load
        paths_to_try = []
        if model_path:
            paths_to_try.append(Path(model_path))
        paths_to_try.extend([MODEL_KERAS_PATH, MODEL_H5_PATH])
        
        for path in paths_to_try:
            if path.exists():
                try:
                    from tensorflow.keras.models import load_model
                    self.model = load_model(str(path))
                    self.using_real_model = True
                    self.model_version = "LSTM-v2.1-trained"
                    print(f"[AI Predictor] ✓ Loaded TRAINED model from: {path.name}")
                    print(f"[AI Predictor]   Input shape: {self.model.input_shape}")
                    print(f"[AI Predictor]   Output shape: {self.model.output_shape}")
                    return
                except ImportError:
                    print(f"[AI Predictor] ⚠ TensorFlow not installed — using simulation")
                    break
                except Exception as e:
                    print(f"[AI Predictor] ⚠ Failed to load {path.name}: {e}")
                    continue
        
        # Fallback to simulation
        if not self.using_real_model:
            self.model = SimulatedLSTM()
            self.model_version = "LSTM-v2.1-simulated"
            if any(p.exists() for p in paths_to_try):
                print(f"[AI Predictor] Using SIMULATED model (install tensorflow to use trained model)")
            else:
                print(f"[AI Predictor] No trained model found. Run 'python train_model.py' to train one.")
                print(f"[AI Predictor] Using SIMULATED model for now.")
    
    def preprocess_data(self, readings: List[Dict]) -> np.ndarray:
        """
        Preprocess sensor readings for LSTM input.
        Normalizes and reshapes data to (samples, timesteps, features).
        """
        if len(readings) < self.sequence_length:
            # Pad with last value if insufficient data
            padding_needed = self.sequence_length - len(readings)
            last_reading = readings[-1] if readings else {'pressure': 4.0, 'flow_rate': 100}
            readings = [last_reading] * padding_needed + list(readings)
        
        # Extract pressure (primary feature)
        pressure = np.array([r.get('pressure', 4.0) for r in readings[-self.sequence_length:]])
        
        # Normalize pressure to 0-1 range (typical range: 0-6 bar)
        pressure_norm = (pressure - 0.0) / (6.0 - 0.0)
        pressure_norm = np.clip(pressure_norm, 0, 1)
        
        if self.using_real_model:
            # Real model expects shape: (1, sequence_length, 1) — single feature
            return pressure_norm.reshape(1, self.sequence_length, 1)
        else:
            # Simulated model also uses flow rate
            flow_rate = np.array([r.get('flow_rate', 100) for r in readings[-self.sequence_length:]])
            flow_norm = (flow_rate - 50) / (300 - 50)
            features = np.stack([pressure_norm, flow_norm], axis=1)
            return features.reshape(1, self.sequence_length, 2)
    
    def predict(self, readings: List[Dict]) -> Dict:
        """
        Make leak prediction from sensor readings.
        
        Returns:
            - leak_probability: 0.0 to 1.0
            - status: 'normal', 'warning', 'critical'
            - rul_hours: Remaining useful life (hours until potential burst)
            - confidence: Model confidence score
        """
        # Preprocess input data
        X = self.preprocess_data(readings)
        
        if self.using_real_model:
            # Real TensorFlow model — outputs softmax probabilities [normal, warning, critical]
            probabilities = self.model.predict(X, verbose=0)[0]  # shape: (3,)
            
            # Extract class probabilities
            prob_normal = float(probabilities[0])
            prob_warning = float(probabilities[1])
            prob_critical = float(probabilities[2])
            
            # Leak probability = weighted combination of warning + critical
            leak_prob = prob_warning * 0.5 + prob_critical * 1.0
            leak_prob = max(0.0, min(1.0, leak_prob))
            
            # Confidence = max class probability (how sure the model is)
            confidence = float(np.max(probabilities))
            
            # Status = highest probability class
            class_idx = int(np.argmax(probabilities))
            status = ["normal", "warning", "critical"][class_idx]
        else:
            # Simulated model
            leak_prob, confidence = self.model.predict(X, readings)
            
            if leak_prob >= 0.75:
                status = "critical"
            elif leak_prob >= 0.45:
                status = "warning"
            else:
                status = "normal"
        
        # Calculate RUL (Remaining Useful Life)
        rul_hours = self._calculate_rul(leak_prob, readings)
        
        return {
            'leak_probability': round(leak_prob, 4),
            'status': status,
            'rul_hours': round(rul_hours, 1) if rul_hours else None,
            'confidence': round(confidence, 4),
            'timestamp': datetime.now().isoformat(),
            'model_version': self.model_version
        }
    
    def _calculate_rul(self, leak_prob: float, readings: List[Dict]) -> Optional[float]:
        """
        Calculate Remaining Useful Life based on leak probability and trends.
        
        RUL decreases exponentially as leak probability increases.
        Real pipelines last years/decades, not days.
        """
        if leak_prob < 0.1:
            return None  # Too early to estimate - pipe is healthy
        
        # Base RUL: 10 years (87,600 hours) for healthy pipes
        # Real water pipelines have 50-100 year lifespans
        base_rul = 87600  # 10 years in hours
        
        # Calculate pressure trend (negative trend = faster degradation)
        if len(readings) >= 2:
            pressures = [r.get('pressure', 4.0) for r in readings[-12:]]
            trend = (pressures[-1] - pressures[0]) / len(pressures)
            trend_factor = 1.0 + (trend * 10)  # Negative trend reduces RUL
        else:
            trend_factor = 1.0
        
        # RUL calculation based on leak probability
        # Higher probability = exponentially lower RUL
        rul = base_rul * (1 - leak_prob) ** 2 * max(0.1, trend_factor)
        
        # Clamp between 30 days (720 hours) and 15 years (131,400 hours)
        return max(720, min(rul, 131400))
    
    def batch_predict(self, sensors_data: Dict[str, List[Dict]]) -> Dict[str, Dict]:
        """
        Make predictions for multiple sensors.
        
        Args:
            sensors_data: Dict mapping sensor_id -> list of readings
            
        Returns:
            Dict mapping sensor_id -> prediction result
        """
        predictions = {}
        
        for sensor_id, readings in sensors_data.items():
            predictions[sensor_id] = self.predict(readings)
        
        return predictions
    
    def evaluate_alert(self, sensor_id: str, readings: List[Dict], threshold: float = 0.85) -> Dict:
        """
        Evaluate whether an alert should be triggered.
        
        Args:
            sensor_id: Sensor identifier
            readings: Recent sensor readings
            threshold: Alert threshold (default 0.85)
            
        Returns:
            Alert evaluation result
        """
        prediction = self.predict(readings)
        triggered = prediction['leak_probability'] >= threshold
        
        return {
            'triggered': triggered,
            'sensor_id': sensor_id,
            'leak_probability': prediction['leak_probability'],
            'threshold': threshold,
            'message': f"ALERT: High leak probability ({prediction['leak_probability']:.1%}) detected at {sensor_id}" 
                       if triggered else f"Sensor {sensor_id} within normal parameters",
            'notification_sent': triggered,  # Would trigger webhook in production
            'timestamp': datetime.now().isoformat(),
            'prediction_details': prediction
        }


class SimulatedLSTM:
    """
    Simulated LSTM model — used as fallback when no trained model is available.
    
    To replace with a real model:
        1. Run: python train_model.py
        2. Restart the server
    """
    
    def predict(self, X: np.ndarray, readings: List[Dict]) -> Tuple[float, float]:
        """
        Simulate LSTM prediction based on input patterns.
        
        Returns (leak_probability, confidence)
        """
        # Analyze input patterns to generate realistic predictions
        pressure_seq = X[0, :, 0]  # Normalized pressure sequence
        flow_seq = X[0, :, 1]  # Normalized flow sequence
        
        # Calculate features that would indicate a leak
        pressure_mean = np.mean(pressure_seq)
        pressure_std = np.std(pressure_seq)
        pressure_trend = pressure_seq[-1] - pressure_seq[0]
        
        flow_mean = np.mean(flow_seq)
        flow_variance = np.var(flow_seq)
        
        # Base probability from pressure (low pressure = higher leak probability)
        base_prob = max(0, 0.5 - pressure_mean)
        
        # Increase probability if high variance (unstable readings)
        variance_factor = min(0.3, pressure_std * 2)
        
        # Increase probability if negative pressure trend
        trend_factor = max(0, -pressure_trend * 0.5)
        
        # Check for anomalies in raw readings
        anomaly_factor = 0
        if readings:
            anomalies = sum(1 for r in readings if r.get('is_anomaly', False) or r.get('is_critical', False))
            anomaly_factor = min(0.3, anomalies * 0.1)
        
        # Calculate final probability
        leak_prob = min(1.0, base_prob + variance_factor + trend_factor + anomaly_factor)
        
        # Add some realistic noise
        leak_prob += random.uniform(-0.05, 0.05)
        leak_prob = max(0.0, min(1.0, leak_prob))
        
        # Confidence based on data quality and consistency
        confidence = 0.85 + random.uniform(0, 0.12)
        if pressure_std > 0.3:  # High variance = lower confidence
            confidence -= 0.1
        
        confidence = max(0.7, min(0.99, confidence))
        
        return leak_prob, confidence


# Singleton instance
ai_predictor = LSTMPredictor()
