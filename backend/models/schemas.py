# pydantic models for API request/response validation

from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from enum import Enum


class StatusLevel(str, Enum):
    normal = "normal"
    warning = "warning"
    critical = "critical"

class SensorType(str, Enum):
    PRESSURE = "pressure"
    FLOW = "flow"
    LEAK = "leak_detector"


class SensorReading(BaseModel):
    timestamp: datetime
    sensor_id: str
    pressure: float = Field(ge=0, le=10)
    flow_rate: float = Field(ge=0)


class SensorBatch(BaseModel):
    readings: List[SensorReading]


class PredictionResult(BaseModel):
    leak_probability: float
    status: StatusLevel
    rul_hours: Optional[float] = None
    confidence: float
    timestamp: datetime
    model_version: str


class AlertRequest(BaseModel):
    sensor_id: str
    readings: List[SensorReading]
    threshold: float = 0.85


class AlertResponse(BaseModel):
    triggered: bool
    sensor_id: str
    leak_probability: float
    threshold: float
    message: str
    notification_sent: bool
    timestamp: datetime


class ZoneStatus(BaseModel):
    zone_id: str
    zone_name: str
    status: StatusLevel
    avg_pressure: float
    total_flow: float
    active_sensors: int
    alerts_count: int


class NetworkStatus(BaseModel):
    system_status: StatusLevel
    total_zones: int
    healthy_zones: int
    warning_zones: int
    critical_zones: int
    zones: List[ZoneStatus]
    last_updated: datetime
    ai_confidence: float


class HistoricalDataPoint(BaseModel):
    timestamp: datetime
    pressure: float
    flow_rate: float
    predicted_pressure: Optional[float] = None
    is_anomaly: bool = False


class HistoryResponse(BaseModel):
    sensor_id: str
    sensor_type: SensorType
    location: str
    data_points: List[HistoricalDataPoint]
    start_time: datetime
    end_time: datetime
    total_readings: int
    anomaly_count: int
