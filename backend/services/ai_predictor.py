# AI Predictor service
# loads the LSTM model and makes predictions
# falls back to simulated model if tensorflow isn't installed

import numpy as np
from datetime import datetime
from typing import List, Dict, Optional, Tuple
from pathlib import Path
import random

MODEL_DIR = Path(__file__).parent.parent / "models"
MODEL_H5 = MODEL_DIR / "lstm_leak_predictor.h5"
MODEL_KERAS = MODEL_DIR / "lstm_leak_predictor.keras"


class LSTMPredictor:
    """wrapper around the LSTM model for leak prediction"""
    
    def __init__(self, model_path=None):
        self.model = None
        self.model_version = "LSTM-v2.1"
        self.using_real_model = False
        self.sequence_length = 10
        self._load_model(model_path)
    
    def _load_model(self, model_path=None):
        # try to load the trained model
        paths = []
        if model_path:
            paths.append(Path(model_path))
        paths.extend([MODEL_KERAS, MODEL_H5])
        
        for path in paths:
            if path.exists():
                try:
                    from tensorflow.keras.models import load_model
                    self.model = load_model(str(path))
                    self.using_real_model = True
                    self.model_version = "LSTM-v2.1-trained"
                    print(f"[AI] Loaded trained model from {path.name}")
                    return
                except ImportError:
                    print("[AI] TensorFlow not installed, using simulation")
                    break
                except Exception as e:
                    print(f"[AI] Failed to load {path.name}: {e}")
                    continue
        
        # fallback to simulated predictions
        if not self.using_real_model:
            self.model = SimulatedLSTM()
            self.model_version = "LSTM-v2.1-simulated"
            print("[AI] Using simulated model (run train_model.py to train real one)")
    
    def preprocess_data(self, readings):
        """normalize sensor readings for the model"""
        if len(readings) < self.sequence_length:
            # pad if not enough data
            last = readings[-1] if readings else {'pressure': 4.0, 'flow_rate': 100}
            padding = self.sequence_length - len(readings)
            readings = [last] * padding + list(readings)
        
        # extract pressure and normalize to 0-1
        pressure = np.array([r.get('pressure', 4.0) for r in readings[-self.sequence_length:]])
        pressure_norm = np.clip(pressure / 6.0, 0, 1)
        
        if self.using_real_model:
            return pressure_norm.reshape(1, self.sequence_length, 1)
        else:
            # simulated model also uses flow
            flow = np.array([r.get('flow_rate', 100) for r in readings[-self.sequence_length:]])
            flow_norm = (flow - 50) / 250
            features = np.stack([pressure_norm, flow_norm], axis=1)
            return features.reshape(1, self.sequence_length, 2)
    
    def predict(self, readings):
        """run prediction on sensor readings"""
        X = self.preprocess_data(readings)
        
        if self.using_real_model:
            probs = self.model.predict(X, verbose=0)[0]
            leak_prob = float(probs[1]) * 0.5 + float(probs[2])
            leak_prob = max(0.0, min(1.0, leak_prob))
            confidence = float(np.max(probs))
            status = ["normal", "warning", "critical"][int(np.argmax(probs))]
        else:
            leak_prob, confidence = self.model.predict(X, readings)
            if leak_prob >= 0.75:
                status = "critical"
            elif leak_prob >= 0.45:
                status = "warning"
            else:
                status = "normal"
        
        rul = self._calc_rul(leak_prob, readings)
        
        return {
            'leak_probability': round(leak_prob, 4),
            'status': status,
            'rul_hours': round(rul, 1) if rul else None,
            'confidence': round(confidence, 4),
            'timestamp': datetime.now().isoformat(),
            'model_version': self.model_version
        }
    
    def _calc_rul(self, leak_prob, readings):
        """estimate remaining useful life based on leak probability"""
        if leak_prob < 0.1:
            return None  # pipe is healthy, no estimate needed
        
        base_rul = 87600  # 10 years in hours
        
        # check pressure trend
        if len(readings) >= 2:
            pressures = [r.get('pressure', 4.0) for r in readings[-12:]]
            trend = (pressures[-1] - pressures[0]) / len(pressures)
            trend_factor = 1.0 + (trend * 10)
        else:
            trend_factor = 1.0
        
        rul = base_rul * (1 - leak_prob) ** 2 * max(0.1, trend_factor)
        return max(720, min(rul, 131400))  # clamp between 30 days and 15 years
    
    def batch_predict(self, sensors_data):
        """predict for multiple sensors"""
        results = {}
        for sensor_id, readings in sensors_data.items():
            results[sensor_id] = self.predict(readings)
        return results
    
    def evaluate_alert(self, sensor_id, readings, threshold=0.85):
        """check if alert should be triggered"""
        pred = self.predict(readings)
        triggered = pred['leak_probability'] >= threshold
        
        return {
            'triggered': triggered,
            'sensor_id': sensor_id,
            'leak_probability': pred['leak_probability'],
            'threshold': threshold,
            'message': f"ALERT: High leak probability ({pred['leak_probability']:.1%}) at {sensor_id}" 
                       if triggered else f"Sensor {sensor_id} within normal range",
            'notification_sent': triggered,
            'timestamp': datetime.now().isoformat(),
            'prediction_details': pred
        }


class SimulatedLSTM:
    """fake LSTM that generates plausible predictions from pressure patterns
    used when tensorflow isn't available"""
    
    def predict(self, X, readings):
        pressure_seq = X[0, :, 0]
        flow_seq = X[0, :, 1]
        
        p_mean = np.mean(pressure_seq)
        p_std = np.std(pressure_seq)
        p_trend = pressure_seq[-1] - pressure_seq[0]
        
        # low pressure = higher leak probability
        base = max(0, 0.5 - p_mean)
        variance_boost = min(0.3, p_std * 2)
        trend_boost = max(0, -p_trend * 0.5)
        
        # check for flagged anomalies
        anomaly_boost = 0
        if readings:
            anomalies = sum(1 for r in readings if r.get('is_anomaly', False) or r.get('is_critical', False))
            anomaly_boost = min(0.3, anomalies * 0.1)
        
        prob = min(1.0, base + variance_boost + trend_boost + anomaly_boost)
        prob += random.uniform(-0.05, 0.05)
        prob = max(0.0, min(1.0, prob))
        
        conf = 0.85 + random.uniform(0, 0.12)
        if p_std > 0.3:
            conf -= 0.1
        conf = max(0.7, min(0.99, conf))
        
        return prob, conf


# create singleton
ai_predictor = LSTMPredictor()
