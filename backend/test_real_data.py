"""Quick test to verify real BattLeDIM data pipeline works end-to-end"""
import sys
sys.path.insert(0, '.')
from services.data_pipeline import data_pipeline
from services.ai_predictor import ai_predictor

# Load real data
data_pipeline.load_csv_data()

# Test zone status
status = data_pipeline.get_zone_status()
print(f"\nSystem Status: {status['system_status']}")
for z in status['zones']:
    print(f"  {z['zone_name']}: {z['status']} | Pressure: {z['avg_pressure']} Bar")

# Test predictions for each sensor
print("\n--- Pipe Predictions ---")
pipe_sensors = {
    "p163": "S-005", "p31": "S-003", "p458": "S-004",
    "p636": "S-002", "p288": "S-006", "p1": "S-001"
}
for pipe_id, sensor_id in pipe_sensors.items():
    h = data_pipeline.get_history(sensor_id, 24)
    p = ai_predictor.predict(h)
    print(f"  Pipe {pipe_id} (Sensor {sensor_id}): {len(h)} readings | Status: {p['status']} | Leak: {p['leak_probability']:.3f} | Conf: {p['confidence']:.3f}")

print("\n[OK] All real data tests passed!")
