"""
SmartWater AI - Pydantic Data Models
Defines all request/response schemas for API validation
"""

from datetime import datetime
from typing import List, Optional
from enum import Enum
from pydantic import BaseModel, Field, validator


class StatusLevel(str, Enum):
    """Status levels for network components"""
    NORMAL = "normal"
    WARNING = "warning"
    CRITICAL = "critical"


class SensorType(str, Enum):
    """Types of sensors in the network"""
    PRESSURE = "pressure"
    FLOW = "flow"
    LEAK = "leak"


# ===================================
# Request Models
# ===================================

class SensorReading(BaseModel):
    """Single sensor reading from IoT device"""
    timestamp: datetime = Field(..., description="Reading timestamp")
    sensor_id: str = Field(..., description="Sensor identifier (e.g., S-001)")
    pressure: float = Field(..., ge=0, le=10, description="Pressure in Bar")
    flow_rate: float = Field(..., ge=0, description="Flow rate in L/s")
    
    @validator('sensor_id')
    def validate_sensor_id(cls, v):
        if not v.startswith('S-'):
            raise ValueError('Sensor ID must start with S-')
        return v
    
    class Config:
        json_schema_extra = {
            "example": {
                "timestamp": "2026-02-02T10:30:00",
                "sensor_id": "S-001",
                "pressure": 4.2,
                "flow_rate": 125.5
            }
        }


class SensorBatch(BaseModel):
    """Batch of sensor readings (24 hours of data)"""
    readings: List[SensorReading] = Field(
        ..., 
        min_length=1,
        max_length=1440,  # Max 1 reading per minute for 24 hours
        description="List of sensor readings"
    )


class AlertRequest(BaseModel):
    """Request body for alert evaluation"""
    sensor_id: str = Field(..., description="Sensor to evaluate")
    readings: List[SensorReading] = Field(..., description="Recent sensor readings")
    threshold: float = Field(default=0.85, ge=0, le=1, description="Alert threshold (0-1)")
    
    class Config:
        json_schema_extra = {
            "example": {
                "sensor_id": "S-005",
                "readings": [
                    {"timestamp": "2026-02-02T10:30:00", "sensor_id": "S-005", "pressure": 2.1, "flow_rate": 89.3}
                ],
                "threshold": 0.85
            }
        }


# ===================================
# Response Models
# ===================================

class PredictionResult(BaseModel):
    """AI prediction response with leak analysis"""
    leak_probability: float = Field(..., ge=0, le=1, description="Probability of leak (0.0-1.0)")
    status: StatusLevel = Field(..., description="Status classification")
    rul_hours: Optional[float] = Field(None, ge=0, description="Remaining Useful Life in hours")
    confidence: float = Field(..., ge=0, le=1, description="Model confidence score")
    timestamp: datetime = Field(default_factory=datetime.now, description="Prediction timestamp")
    model_version: str = Field(default="LSTM-v2.1", description="Model version used")
    
    class Config:
        json_schema_extra = {
            "example": {
                "leak_probability": 0.87,
                "status": "critical",
                "rul_hours": 48.5,
                "confidence": 0.94,
                "timestamp": "2026-02-02T11:00:00",
                "model_version": "LSTM-v2.1"
            }
        }


class ZoneStatus(BaseModel):
    """Health status for a single network zone"""
    zone_id: str = Field(..., description="Zone identifier")
    zone_name: str = Field(..., description="Human-readable zone name")
    status: StatusLevel = Field(..., description="Current status")
    avg_pressure: float = Field(..., description="Average pressure in Bar")
    total_flow: float = Field(..., description="Total flow rate in L/s")
    active_sensors: int = Field(..., description="Number of active sensors")
    alerts_count: int = Field(default=0, description="Active alerts in zone")


class NetworkStatus(BaseModel):
    """Overall network health status"""
    system_status: StatusLevel = Field(..., description="Overall system status")
    total_zones: int = Field(..., description="Total monitored zones")
    healthy_zones: int = Field(..., description="Zones with normal status")
    warning_zones: int = Field(..., description="Zones with warnings")
    critical_zones: int = Field(..., description="Zones with critical issues")
    zones: List[ZoneStatus] = Field(..., description="Status of each zone")
    last_updated: datetime = Field(default_factory=datetime.now)
    ai_confidence: float = Field(..., ge=0, le=1, description="Overall AI confidence")


class HistoricalDataPoint(BaseModel):
    """Single historical data point for graphing"""
    timestamp: datetime
    pressure: float
    flow_rate: float
    predicted_pressure: Optional[float] = None
    is_anomaly: bool = False


class HistoryResponse(BaseModel):
    """Historical data response for a sensor"""
    sensor_id: str
    sensor_type: SensorType
    location: str
    data_points: List[HistoricalDataPoint]
    start_time: datetime
    end_time: datetime
    total_readings: int
    anomaly_count: int


class AlertResponse(BaseModel):
    """Response from alert trigger endpoint"""
    triggered: bool = Field(..., description="Whether alert was triggered")
    sensor_id: str
    leak_probability: float
    threshold: float
    message: str
    notification_sent: bool = Field(default=False)
    timestamp: datetime = Field(default_factory=datetime.now)


# ===================================
# Pipe & Infrastructure Models
# ===================================

class PipeInfo(BaseModel):
    """Infrastructure pipe information"""
    pipe_id: str
    location: str
    length_m: float
    diameter_mm: float
    material: str
    age_years: int
    status: StatusLevel
    failure_probability: float = Field(..., ge=0, le=1)
    rul_hours: Optional[float] = None


class InfrastructureReport(BaseModel):
    """At-risk infrastructure report"""
    generated_at: datetime = Field(default_factory=datetime.now)
    total_pipes: int
    at_risk_pipes: List[PipeInfo]
    maintenance_recommendations: List[str]
