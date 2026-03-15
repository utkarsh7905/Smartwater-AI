# SmartWater AI — Project Framework

## Intelligent Water Infrastructure Monitoring & Predictive Maintenance Using Digital Twin Technology and Deep Learning

---

**Submitted by:** [UTKARSH SINGH]  
**Roll No:** [S24CSEU0096]  
**Department:** [BTECH CSE ] 
**Institution:** [BENNETT UNIVERSITY]  
**Guide:** [PRASHANT SRIVASTAVA]  
**Date:** March 2026  

---

## Table of Contents

1. [Abstract](#1-abstract)
2. [Introduction](#2-introduction)
3. [Problem Statement](#3-problem-statement)
4. [Objectives](#4-objectives)
5. [Proposed System Architecture](#5-proposed-system-architecture)
6. [Methodology](#6-methodology)
7. [Technology Stack](#7-technology-stack)
8. [Dataset Description](#8-dataset-description)
9. [Machine Learning Model](#9-machine-learning-model)
10. [System Modules](#10-system-modules)
11. [System Flow Diagram](#11-system-flow-diagram)
12. [Implementation Plan](#12-implementation-plan)
13. [Expected Outcomes](#13-expected-outcomes)
14. [Applications & Scope](#14-applications--scope)
15. [References](#15-references)

---

## 1. Abstract

SmartWater AI is an intelligent, AI-powered water infrastructure monitoring and predictive maintenance system designed for the Delhi Jal Board (DJB). The system integrates **Digital Twin visualization**, **LSTM-based deep learning**, and **real-time SCADA data analytics** into a unified web dashboard to enable proactive leak detection, anomaly identification, and Remaining Useful Life (RUL) estimation for water distribution pipelines.

Built on the internationally recognized **BattLeDIM (L-Town)** benchmark dataset, the system maps a realistic European water network topology to Delhi's geography — covering Rohini, Connaught Place, and Mayur Vihar zones. The platform processes pressure and flow sensor data through a stacked LSTM neural network (64→32 units) with BatchNormalization and Dropout regularization, achieving three-class classification (Normal / Warning / Critical) for real-time leak status prediction.

The project addresses the critical problem of **Non-Revenue Water (NRW)**, which exceeds 40% in Delhi's distribution network, resulting in billions of litres of treated water lost daily. By combining AI-driven predictive analytics with an intuitive glassmorphism-styled web dashboard, SmartWater AI enables utility operators to transition from reactive to predictive maintenance strategies, potentially saving crores in annual water loss costs.

---

## 2. Introduction

Urban water distribution systems (WDS) are critical infrastructure serving billions worldwide, yet they suffer from chronic inefficiencies. The World Bank (2016) estimates that approximately **45 billion litres** of treated water is lost daily through leakage, pipe bursts, and aging infrastructure — representing over **$14 billion** in annual economic losses.

In India, NITI Aayog (2018) and the Central Ground Water Board (2020) have highlighted that Delhi's water distribution network experiences NRW rates exceeding 40%, with Delhi Jal Board managing over 12,000 km of pipelines, many of which are decades old and deteriorating rapidly.

Traditional leak detection methods — acoustic listening, ground-penetrating radar, and periodic manual inspections — are reactive, expensive, and fail to provide continuous, real-time monitoring. The emergence of **SCADA systems**, **IoT sensors**, **Digital Twin technology**, and **deep learning** presents a transformative paradigm for proactive water infrastructure management.

SmartWater AI addresses this need by delivering an integrated, open-source, AI-powered monitoring dashboard that combines real-time visualization, predictive analytics, and financial impact assessment.

---

## 3. Problem Statement

To design and develop an **AI-powered real-time monitoring and predictive maintenance dashboard** for water distribution networks that:

- Integrates **Digital Twin visualization** of the water pipe network for spatial awareness
- Employs **LSTM neural networks** for automated leak detection and classification
- Provides **Remaining Useful Life (RUL) estimation** for at-risk pipe infrastructure
- Performs **anomaly detection** on SCADA sensor time-series data
- Calculates **financial impact** of water losses in INR for operational decision-making
- Offers an intuitive, modern **web-based dashboard** for utility operators

**Key Challenge:** Existing commercial solutions (WaterGEMS, SmartTerra) are expensive and inaccessible to resource-constrained utilities like DJB. Research prototypes typically address only one aspect (modelling OR ML OR visualization) in isolation. SmartWater AI integrates all three into a cohesive, deployable platform using open-source technologies.

---

## 4. Objectives

| # | Objective | Description |
|---|-----------|-------------|
| 1 | **Real-Time Monitoring** | Ingest and display live SCADA sensor data (pressure, flow) from 6 strategically positioned sensors across the L-Town network |
| 2 | **Digital Twin Visualization** | Render an interactive SVG-based network map with colour-coded pipe status (Normal/Warning/Critical), animated flow particles, and sensor tooltips |
| 3 | **AI-Based Leak Detection** | Train and deploy a stacked LSTM neural network for three-class leak classification using BattLeDIM pressure time-series data |
| 4 | **Anomaly Detection** | Identify deviations from normal pressure patterns using statistical and ML-based methods, displayed as comparative visualizations |
| 5 | **Predictive Maintenance** | Calculate RUL for pipe segments using an exponential decay model tied to LSTM leak probability and pressure trends |
| 6 | **Financial Impact Analysis** | Compute NRW rates, daily/monthly/annual water loss costs in INR, and generate savings recommendations |
| 7 | **Infrastructure Assessment** | Analyze pipe material distribution, age profiles, and condition grades for maintenance prioritization |
| 8 | **Web Dashboard Deployment** | Deliver a responsive, glassmorphism-styled single-page application accessible via standard web browsers |

---

## 5. Proposed System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        SMARTWATER AI ARCHITECTURE                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────────────┐    ┌──────────────────────────────────┐   │
│  │   DATA SOURCE LAYER │    │       PRESENTATION LAYER          │   │
│  │                     │    │                                    │   │
│  │  BattLeDIM Dataset  │    │  ┌──────────────────────────────┐ │   │
│  │  ├─ Pressures.csv   │    │  │  Frontend (HTML/CSS/JS)      │ │   │
│  │  ├─ Flows.csv       │    │  │  ├─ Digital Twin Map (SVG)   │ │   │
│  │  └─ Leakages.csv    │    │  │  ├─ Sensor Tiles (KPIs)     │ │   │
│  │                     │    │  │  ├─ Time-Series Charts       │ │   │
│  │  L-Town Network     │    │  │  ├─ Anomaly Visualizations   │ │   │
│  │  ├─ 782 Junctions   │    │  │  ├─ Prediction Tables       │ │   │
│  │  ├─ 905 Pipes       │    │  │  ├─ Deep Dive Sections       │ │   │
│  │  └─ 6 Sensors       │    │  │  └─ AquaBot AI Chat Agent   │ │   │
│  └──────────┬──────────┘    │  └──────────────┬───────────────┘ │   │
│             │               │                 │                  │   │
│             ▼               │                 ▼                  │   │
│  ┌─────────────────────┐    │  ┌──────────────────────────────┐ │   │
│  │  DATA PIPELINE LAYER│    │  │  API GATEWAY (FastAPI)       │ │   │
│  │                     │◄───┼──┤  ├─ /api/v1/status           │ │   │
│  │  CSV Data Ingestion │    │  │  ├─ /api/v1/history/{id}     │ │   │
│  │  Data Normalization  │    │  │  ├─ /api/v1/predict          │ │   │
│  │  Feature Extraction │    │  │  ├─ /api/v1/leak-events      │ │   │
│  │  Sliding Window     │    │  │  ├─ /api/v1/sensor-deep-dive │ │   │
│  │  Augmentation       │    │  │  ├─ /api/v1/water-loss       │ │   │
│  └──────────┬──────────┘    │  │  ├─ /api/v1/pipe-analysis    │ │   │
│             │               │  │  └─ /api/v1/model-performance │ │   │
│             ▼               │  └──────────────────────────────┘ │   │
│  ┌─────────────────────┐    │                                    │   │
│  │  AI/ML ENGINE LAYER │    └──────────────────────────────────┘   │
│  │                     │                                            │
│  │  LSTM Neural Network│                                            │
│  │  ├─ Layer 1: 64 units│                                           │
│  │  ├─ BatchNorm + Drop│                                            │
│  │  ├─ Layer 2: 32 units│                                           │
│  │  ├─ Dense (Softmax)  │                                           │
│  │  └─ 3-Class Output  │                                            │
│  │                     │                                            │
│  │  RUL Estimator      │                                            │
│  │  Anomaly Detector   │                                            │
│  └─────────────────────┘                                            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 6. Methodology

The project follows a systematic **research-driven development methodology** combining hydraulic engineering domain knowledge with modern deep learning and web technologies:

### 6.1 Data Collection & Pre-processing
- Source BattLeDIM L-Town SCADA dataset (pressure/flow readings at 5-minute intervals over 12 months)
- Map 6 pressure sensor nodes (n1, n4, n31, n54, n163, n288) to SmartWater sensor IDs (S-001 to S-006)
- Convert pressure values from metres of water column (mWC) to Bar (1 Bar = 10.197 mWC)
- Normalize data using MinMax scaling for LSTM input compatibility

### 6.2 Data Augmentation
- **Gaussian Noise Injection** (σ = 0.01–0.05) to create synthetic training variations
- **Temporal Jittering** (±2 timesteps) and amplitude scaling (0.95–1.05×)
- **SMOTE-based oversampling** for minority class (leak event) balancing

### 6.3 Model Development
- Design stacked LSTM architecture (64→32 units) with BatchNormalization and Dropout
- Train on sliding windows of multi-sensor pressure data
- Implement three-class softmax classification: Normal / Warning / Critical
- Validate using BattLeDIM ground truth leak annotations

### 6.4 Digital Twin Construction
- Build SVG-based interactive network map replicating L-Town topology
- Map network zones to Delhi geography (Rohini, Connaught Place, Mayur Vihar)
- Implement real-time colour coding, flow animation, and interactive tooltips

### 6.5 Dashboard Integration
- Develop RESTful API endpoints using FastAPI framework
- Connect frontend dashboard to backend data pipeline and AI engine
- Implement real-time data refresh, anomaly visualization, and alert system

### 6.6 Validation & Testing
- Validate leak detection accuracy against BattLeDIM ground truth
- Test RUL estimation against realistic pipe lifecycle models (30 days – 15 years)
- Verify financial calculations against DJB published water tariff data

---

## 7. Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | HTML5 / CSS3 / Vanilla JavaScript | Dashboard UI with glassmorphism design |
| **Visualization** | SVG (inline) / Canvas API | Digital Twin network map, charts, gauges |
| **Typography** | Inter (Google Fonts) | Modern, readable interface typography |
| **Backend** | Python 3.10+ / FastAPI | RESTful API server with async support |
| **ML Framework** | TensorFlow 2.x / Keras | LSTM model training and inference |
| **Data Processing** | NumPy, Pandas, Scikit-learn | Data pipeline, feature engineering, normalization |
| **Server** | Uvicorn (ASGI) | High-performance async Python server |
| **Data Format** | CSV (BattLeDIM), JSON (API) | Data storage and API response format |
| **Deployment** | Netlify (frontend) / Local (backend) | Static frontend + API server deployment |

---

## 8. Dataset Description

### BattLeDIM — Battle of Leakage Detection and Isolation Methods

The project uses the internationally recognized **BattLeDIM** benchmark dataset, organized under the International Water Association (IWA) for WDSA/CCWI 2020.

| Attribute | Specification |
|-----------|--------------|
| **Network** | L-Town (synthetic, realistic European city model) |
| **Junctions** | 782 junction nodes with elevation and demand data |
| **Pipes** | 905 pipes with diameter, length, and roughness coefficients |
| **Reservoir** | 1 water treatment plant source |
| **Tanks** | 7 storage/balancing tanks |
| **Pumps** | 9 pumps with characteristic curves |
| **Simulation Period** | 1 year (2018) at 5-minute intervals |
| **SCADA Sensors** | 33 pressure sensors, 2 flow sensors |
| **Leak Scenarios** | Abrupt bursts (high flow) + background leaks (slow seepage) |
| **Demand Patterns** | Realistic diurnal, weekly, and seasonal variation |

### Sensor Mapping (L-Town → SmartWater AI)

| SmartWater ID | L-Town Node | Delhi Zone | Type |
|---------------|-------------|------------|------|
| S-001 | n1 | WTP Main Trunk | Pressure |
| S-002 | n4 | North Branch | Flow |
| S-003 | n31 | Central Branch | Pressure |
| S-004 | n54 | South Branch | Pressure |
| S-005 | n163 | Mayur Vihar Zone | Leak Detection |
| S-006 | n288 | CP Zone | Flow |

---

## 9. Machine Learning Model

### 9.1 LSTM Architecture

```
┌─────────────────────────────────────────────┐
│            INPUT LAYER                       │
│   Shape: (timesteps × 6 sensor features)    │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         LSTM LAYER 1 (64 units)             │
│         return_sequences = True             │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         BATCH NORMALIZATION                  │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         DROPOUT (rate = 0.3)                │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         LSTM LAYER 2 (32 units)             │
│         return_sequences = False            │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         BATCH NORMALIZATION                  │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         DROPOUT (rate = 0.3)                │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         DENSE LAYER (3 units, Softmax)      │
│         Output: [Normal, Warning, Critical] │
└─────────────────────────────────────────────┘
```

### 9.2 Training Configuration

| Parameter | Value |
|-----------|-------|
| **Optimizer** | Adam (lr = 0.001) |
| **Loss Function** | Categorical Cross-Entropy |
| **Batch Size** | 32 |
| **Epochs** | 50 (with Early Stopping) |
| **Validation Split** | 20% |
| **Input Window** | 24 timesteps (2 hours of 5-min readings) |
| **Regularization** | Dropout (0.3) + BatchNorm + L2 weight decay |

### 9.3 RUL Estimation Formula

```
RUL = BaseRUL × (1 - leak_probability)² × trend_factor
```

Where:
- **BaseRUL** = Maximum expected pipe life (based on material, age, condition)
- **leak_probability** = LSTM softmax output for Warning + Critical classes
- **trend_factor** = Derived from pressure trend analysis (rising/falling/stable)
- Result clamped between **30 days** (imminent failure) and **15 years** (healthy pipe)

---

## 10. System Modules

### Module 1: Digital Twin Visualization
- SVG-based interactive network map of L-Town water distribution system
- Real-time colour-coded pipe status: Normal (teal/cyan), Warning (amber), Critical (red)
- Animated flow particles showing water movement direction and velocity
- Interactive tooltips displaying sensor readings on hover
- Zone-based geographical mapping to Delhi areas

### Module 2: Real-Time Sensor Dashboard
- Four KPI tiles: Average Network Pressure (Bar), Total Flow Rate (L/s), Active Leak Alerts, AI Confidence Score (%)
- Mini sparkline charts for trend visualization
- Animated progress rings and pulse indicators for active alerts
- Auto-refreshing data from backend API

### Module 3: Time-Series Analytics
- Historical vs. LSTM-predicted pressure comparison chart
- Configurable time ranges: 24 Hours / 7 Days / 30 Days
- Confidence interval bands around predictions
- Canvas-based chart rendering for performance

### Module 4: Anomaly Detection
- Visual comparison of normal vs. anomalous pressure patterns
- Statistical breakdown: total readings, anomalies detected, anomaly rate
- Integrated with LSTM model confidence scoring

### Module 5: Predictive Maintenance Table
- At-risk infrastructure ranking by failure probability
- Fields: Pipe ID, Location, Age, Failure Probability, Estimated Time to Burst, Priority Level
- Actionable recommendations (Inspect / Schedule / Emergency)

### Module 6: Leak Event Timeline
- Chronological display of historical leak events from BattLeDIM ground truth
- Event classification: Burst Pipe vs. Background Leak
- Summary statistics: Total Events, Burst Count, Background Count, Resolved

### Module 7: Sensor Deep Dive
- Individual sensor analysis cards with detailed SCADA readings
- Extended time-series view per sensor
- Statistical summaries (min, max, mean, standard deviation)

### Module 8: Water Loss & Financial Impact
- Non-Revenue Water (NRW) gauge with animated arc display
- Daily/Monthly/Annual water loss volumes in kilolitres
- Financial cost computation in INR (₹)
- AI-generated savings recommendations

### Module 9: Pipe Infrastructure Analysis
- Material distribution donut chart (Cast Iron, Ductile Iron, PVC, HDPE, AC)
- Age distribution bar chart with colour-coded condition bands
- Condition assessment table: Per-pipe material, age, and condition grade

### Module 10: AI Model Performance Dashboard
- Model status indicator (Trained / Simulated)
- Classification metrics: Accuracy, Precision, Recall, F1-Score
- Training history curves (Loss, Accuracy vs. Epochs)
- Confusion matrix visualization

---

## 11. System Flow Diagram

```
┌──────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  SCADA   │     │    Data      │     │   LSTM       │     │  Dashboard   │
│ Sensors  │────▶│  Pipeline    │────▶│  Engine      │────▶│  Frontend    │
│ (6 nodes)│     │  (Python)    │     │  (TensorFlow)│     │  (HTML/JS)   │
└──────────┘     └──────┬───────┘     └──────┬───────┘     └──────┬───────┘
                        │                     │                     │
                        ▼                     ▼                     ▼
                 ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
                 │ CSV Parsing  │     │ 3-Class      │     │ Digital Twin │
                 │ Normalization│     │ Prediction   │     │ Network Map  │
                 │ Windowing    │     │ (Normal /    │     │ KPI Tiles    │
                 │ Augmentation │     │  Warning /   │     │ Charts       │
                 │              │     │  Critical)   │     │ Tables       │
                 └──────────────┘     └──────┬───────┘     └──────────────┘
                                             │
                                             ▼
                                     ┌──────────────┐
                                     │ RUL Estimate │
                                     │ Anomaly Flag │
                                     │ Alert Trigger│
                                     └──────────────┘
```

---

## 12. Implementation Plan

| Phase | Timeline | Deliverables |
|-------|----------|-------------|
| **Phase 1: Research & Planning** | Week 1–2 | Literature review, dataset analysis, architecture design |
| **Phase 2: Data Pipeline** | Week 3–4 | CSV ingestion, preprocessing, normalization, augmentation pipeline |
| **Phase 3: ML Model Development** | Week 5–7 | LSTM model design, training, validation, RUL formula implementation |
| **Phase 4: Backend API** | Week 8–9 | FastAPI endpoints, data routing, AI service integration |
| **Phase 5: Frontend Dashboard** | Week 10–13 | Digital Twin SVG, sensor tiles, charts, deep dive sections |
| **Phase 6: Integration & Testing** | Week 14–15 | End-to-end integration, API testing, accuracy validation |
| **Phase 7: Documentation & Deployment** | Week 16 | Report writing, Netlify deployment, presentation preparation |

---

## 13. Expected Outcomes

1. **Leak Detection Accuracy:** Achieve >90% classification accuracy for Normal/Warning/Critical states using the LSTM model on BattLeDIM test data

2. **Real-Time Monitoring:** Continuous dashboard updates with <5 second latency from data ingestion to visualization

3. **Predictive Maintenance:** RUL estimates within realistic bounds (30 days to 15 years) correlated with pipe condition and LSTM predictions

4. **Financial Savings Estimation:** Quantified potential savings through early leak detection, projected to reduce NRW by 10–15% for pilot zones

5. **Scalable Open-Source Platform:** Fully deployable system using free, open-source technologies (Python, TensorFlow, FastAPI) adaptable to other Indian water utilities

6. **Operational Decision Support:** Actionable maintenance prioritization tables enabling utility operators to allocate repair budgets efficiently

---

## 14. Applications & Scope

### Direct Applications
- **Delhi Jal Board (DJB)** — Primary target utility for pilot deployment across 12,000+ km pipeline network
- **Municipal Water Utilities** — Adaptable to any SCADA-equipped water distribution system in India
- **Smart City Initiatives** — Aligns with Government of India's Smart Cities Mission and AMRUT programme
- **Water Resource Management** — Supports SDG 6 (Clean Water & Sanitation) monitoring and compliance

### Future Scope
- Integration with **real-time IoT sensors** (LoRaWAN/NB-IoT devices) for live field deployment
- **Multi-city deployment** — Extending to Bengaluru, Mumbai, Chennai water utilities
- **Edge computing** — Model inference on Raspberry Pi / NVIDIA Jetson devices for offline operation
- **GIS Integration** — Overlay network maps on actual geospatial data (OpenStreetMap / Google Maps API)
- **Transformer-based models** — Upgrading from LSTM to attention-based architectures for improved accuracy
- **Mobile application** — Flutter/React Native companion app for field technician use

---

## 15. References

1. Hochreiter, S., & Schmidhuber, J. (1997). Long short-term memory. *Neural Computation*, 9(8), 1735–1780.

2. Vrachimis, S. G., et al. (2020). BattLeDIM: The battle of leakage detection and isolation methods. *Proceedings of the 2nd International CCWI - WDSA Joint Conference*.

3. Grieves, M., & Vickers, J. (2017). Digital twin: Mitigating unpredictable, undesirable emergent behavior in complex systems. In *Transdisciplinary Perspectives on Complex Systems* (pp. 85–113). Springer.

4. Rossman, L. A. (2000). *EPANET 2: Users Manual*. U.S. Environmental Protection Agency.

5. Zhou, X., et al. (2019). Deep learning identifies accurate burst locations in water distribution networks. *Water Research*, 166, 115058.

6. Kang, J., et al. (2018). Novel leakage detection by ensemble CNN-LSTM and stacked autoencoder. *Journal of Water Supply: Research and Technology—AQUA*, 67(7), 702–710.

7. World Bank. (2016). *High and Dry: Climate Change, Water, and the Economy*. World Bank Report.

8. NITI Aayog. (2018). *Composite Water Management Index*. Government of India Report.

9. Puust, R., et al. (2010). A review of methods for leakage management in pipe networks. *Urban Water Journal*, 7(1), 25–45.

10. Malhotra, P., et al. (2015). Long short-term memory networks for anomaly detection in time series. *Proceedings of the ESANN*, 89–94.

---

*SmartWater AI — An intelligent water infrastructure monitoring and predictive maintenance project leveraging Digital Twin technology, LSTM deep learning, and the BattLeDIM benchmark dataset for the Delhi Jal Board.*
