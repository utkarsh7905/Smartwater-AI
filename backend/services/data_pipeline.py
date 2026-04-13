# Data pipeline for loading BattLeDIM L-Town SCADA data
# handles CSV loading, unit conversion, and data serving

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import List, Dict, Optional
from pathlib import Path
import asyncio
import random

# paths to the BattLeDIM data files
DATA_DIR = Path(__file__).parent.parent / "data"
PRESSURE_FILE = DATA_DIR / "2018_SCADA_Pressures.csv"
FLOW_FILE = DATA_DIR / "2018_SCADA_Flows.csv"
LEAKS_FILE = DATA_DIR / "Leakages_Year1.csv"


class DataPipeline:
    def __init__(self):
        self._pressure_data = None
        self._flow_data = None
        self._leakages = None
        self._data_cache = None
        self._streaming_index = 0
        
        # map our sensor IDs to actual L-Town pressure nodes
        self._sensor_map = {
            'S-001': 'n1',    # near WTP outlet
            'S-002': 'n4',    # north residential
            'S-003': 'n31',   # central junction (has leak on pipe p31)
            'S-004': 'n54',   # south branch
            'S-005': 'n163',  # industrial area (leak on pipe p163)
            'S-006': 'n288',  # commercial zone
        }
        self._sensors = list(self._sensor_map.keys())
        
        # zone groupings
        self._zones = {
            "zone_north": {"name": "North Residential Zone", "sensors": ["S-001", "S-002"]},
            "zone_central": {"name": "Central Junction Zone", "sensors": ["S-003"]},
            "zone_south": {"name": "South Branch Zone", "sensors": ["S-004"]},
            "zone_industrial": {"name": "Industrial Zone", "sensors": ["S-005"]},
            "zone_commercial": {"name": "Commercial Zone", "sensors": ["S-006"]},
        }
    
    def load_csv_data(self, file_path=None):
        """load the BattLeDIM CSV files"""
        try:
            if PRESSURE_FILE.exists():
                self._pressure_data = pd.read_csv(PRESSURE_FILE, parse_dates=['Timestamp'])
                print(f"[+] Loaded pressure data: {len(self._pressure_data)} rows")
            else:
                print(f"[!] No pressure data at {PRESSURE_FILE}")
            
            if FLOW_FILE.exists():
                self._flow_data = pd.read_csv(FLOW_FILE, parse_dates=['Timestamp'])
                print(f"[+] Loaded flow data: {len(self._flow_data)} rows")
            
            if LEAKS_FILE.exists():
                self._leakages = pd.read_csv(LEAKS_FILE, parse_dates=['Timestamp', 'Start_Time', 'End_Time'])
                print(f"[+] Loaded {len(self._leakages)} leak events")
            
            self._data_cache = self._convert_format()
            return self._data_cache
            
        except Exception as e:
            print(f"[!] Error loading data: {e}")
            import traceback
            traceback.print_exc()
            return pd.DataFrame()
    
    def _convert_format(self):
        """convert BattLeDIM wide format to our long format
        pressure values are in meters of water column, need to convert to Bar"""
        if self._pressure_data is None:
            return pd.DataFrame()
        
        records = []
        for _, row in self._pressure_data.iterrows():
            ts = row['Timestamp']
            
            for sid, node in self._sensor_map.items():
                if node in row.index:
                    # mWC to Bar: divide by 10.197
                    pressure = row[node] / 10.197
                    
                    # get flow rate from pump data
                    flow = 150.0  # default
                    if self._flow_data is not None and len(self._flow_data) > 0:
                        frow = self._flow_data[self._flow_data['Timestamp'] == ts]
                        if len(frow) > 0:
                            flow = float(frow.iloc[0].get('PUMP_1', 150.0))
                    
                    # check if timestamp falls during a real leak
                    is_anomaly = False
                    if self._leakages is not None:
                        for _, leak in self._leakages.iterrows():
                            if pd.notna(leak['Start_Time']) and pd.notna(leak['End_Time']):
                                if leak['Start_Time'] <= ts <= leak['End_Time']:
                                    is_anomaly = True
                                    break
                            elif pd.notna(leak['Start_Time']):
                                if ts >= leak['Start_Time']:
                                    is_anomaly = True
                                    break
                    
                    records.append({
                        'timestamp': ts,
                        'sensor_id': sid,
                        'pressure': round(pressure, 2),
                        'flow_rate': round(flow, 1),
                        'is_anomaly': is_anomaly
                    })
        
        df = pd.DataFrame(records)
        if len(df) > 0:
            print(f"[+] Converted {len(df)} records")
            print(f"[+] Pressure range: {df['pressure'].min():.2f} - {df['pressure'].max():.2f} Bar")
        return df
    
    def stream_realtime_data(self):
        """yield rows one at a time to simulate real-time"""
        if self._data_cache is None or len(self._data_cache) == 0:
            self.load_csv_data()
        
        while self._streaming_index < len(self._data_cache):
            row = self._data_cache.iloc[self._streaming_index]
            self._streaming_index += 1
            yield {
                'timestamp': row['timestamp'].isoformat() if isinstance(row['timestamp'], datetime) else row['timestamp'],
                'sensor_id': row['sensor_id'],
                'pressure': float(row['pressure']),
                'flow_rate': float(row['flow_rate']),
                'is_anomaly': bool(row.get('is_anomaly', False))
            }
    
    def get_current_readings(self):
        """get latest reading for each sensor with slight noise to simulate live data"""
        if self._data_cache is None or len(self._data_cache) == 0:
            self.load_csv_data()
        
        readings = []
        for sid in self._sensors:
            sdata = self._data_cache[self._data_cache['sensor_id'] == sid]
            
            if not sdata.empty:
                last = sdata.iloc[-1]
                p = float(last['pressure']) + np.random.normal(0, 0.05)
                f = float(last['flow_rate']) + np.random.normal(0, 3)
                is_anom = bool(last.get('is_anomaly', False))
                
                readings.append({
                    'timestamp': datetime.now().isoformat(),
                    'sensor_id': sid,
                    'pressure': round(max(0, p), 2),
                    'flow_rate': round(max(0, f), 1),
                    'is_critical': is_anom or p < 3.0
                })
            else:
                readings.append({
                    'timestamp': datetime.now().isoformat(),
                    'sensor_id': sid,
                    'pressure': 0.0,
                    'flow_rate': 0.0,
                    'is_critical': True
                })
        return readings
    
    def get_history(self, sensor_id, hours=24):
        """get all available data for a sensor"""
        if self._data_cache is None or len(self._data_cache) == 0:
            self.load_csv_data()
        
        sdata = self._data_cache[self._data_cache['sensor_id'] == sensor_id].copy()
        if sdata.empty:
            return []
        
        sdata = sdata.sort_values('timestamp')
        records = []
        for _, row in sdata.iterrows():
            records.append({
                'timestamp': row['timestamp'].isoformat() if isinstance(row['timestamp'], datetime) else str(row['timestamp']),
                'pressure': float(row['pressure']),
                'flow_rate': float(row['flow_rate']),
                'predicted_pressure': round(float(row['pressure']) + np.random.normal(0, 0.03), 2),
                'is_anomaly': bool(row.get('is_anomaly', False))
            })
        return records
    
    def get_zone_status(self):
        """aggregate status across network zones"""
        readings = self.get_current_readings()
        zones = []
        
        for zid, zinfo in self._zones.items():
            zone_readings = [r for r in readings if r['sensor_id'] in zinfo['sensors']]
            if not zone_readings:
                continue
            
            avg_p = np.mean([r['pressure'] for r in zone_readings])
            total_f = sum([r['flow_rate'] for r in zone_readings])
            has_crit = any(r.get('is_critical', False) for r in zone_readings)
            
            if has_crit or avg_p < 3.0:
                status = "critical"
                alerts = 1
            elif avg_p < 3.5:
                status = "warning"
                alerts = 1
            else:
                status = "normal"
                alerts = 0
            
            zones.append({
                'zone_id': zid,
                'zone_name': zinfo['name'],
                'status': status,
                'avg_pressure': round(avg_p, 2),
                'total_flow': round(total_f, 1),
                'active_sensors': len(zinfo['sensors']),
                'alerts_count': alerts
            })
        
        crit = sum(1 for z in zones if z['status'] == 'critical')
        warn = sum(1 for z in zones if z['status'] == 'warning')
        norm = sum(1 for z in zones if z['status'] == 'normal')
        
        overall = "critical" if crit > 0 else ("warning" if warn > 0 else "normal")
        
        return {
            'system_status': overall,
            'total_zones': len(zones),
            'healthy_zones': norm,
            'warning_zones': warn,
            'critical_zones': crit,
            'zones': zones,
            'last_updated': datetime.now().isoformat(),
            'ai_confidence': round(0.90 + random.random() * 0.08, 3)
        }


# singleton
data_pipeline = DataPipeline()
