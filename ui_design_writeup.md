# User Interface Design — SmartWater AI Prototype

## Write-up (paste this in the form)

The SmartWater AI dashboard follows User-Centered Design (UCD) principles by placing the water utility operator's cognitive workflow at the core of every design decision. The interface adopts Shneiderman's Visual Information Seeking Mantra — "Overview first, zoom and filter, then details-on-demand" — through a layered architecture: the Digital Twin network map (Fig. 1) provides spatial overview of all 905 pipes with colour-coded status (Normal/Warning/Critical) and animated flow particles, while KPI sensor tiles (Fig. 3) surface key metrics (pressure, flow, alerts, AI confidence) at a glance. Navigation tabs enable progressive disclosure — users start at Overview, then drill into Analytics for time-series charts comparing historical vs. LSTM-predicted pressure, or into Prediction Reports (Fig. 4) for actionable at-risk infrastructure tables ranked by failure probability. The glassmorphism dark-theme design reduces eye strain during 24/7 monitoring shifts, while Inter typography ensures readability. Interactive tooltips, real-time auto-refresh, and a floating AquaBot chat agent support learnability and error recovery — key UCD heuristics. The responsive layout ensures usability across desktop control rooms and tablet field devices.

---

## Figures

### Fig 1: Dashboard Overview — Digital Twin Network Map
![Fig 1: Dashboard Overview with Digital Twin Network Map](C:/Users/sutka/.gemini/antigravity/brain/3a9feb3e-ecd0-4d81-9441-45eeebcf72e5/dashboard_overview_1773579566521.png)

### Fig 2: Network Map — Leak Event Timeline
![Fig 2: Network Map tab with Leak Event Timeline](C:/Users/sutka/.gemini/antigravity/brain/3a9feb3e-ecd0-4d81-9441-45eeebcf72e5/network_map_1773579596268.png)

### Fig 3: Analytics — KPI Tiles & Time-Series Chart
![Fig 3: Analytics tab showing KPI tiles and Historical vs Predicted pressure chart](C:/Users/sutka/.gemini/antigravity/brain/3a9feb3e-ecd0-4d81-9441-45eeebcf72e5/analytics_tab_1773579618672.png)

### Fig 4: Prediction Reports — At-Risk Infrastructure Table
![Fig 4: Prediction Reports showing at-risk pipe infrastructure with failure probability](C:/Users/sutka/.gemini/antigravity/brain/3a9feb3e-ecd0-4d81-9441-45eeebcf72e5/prediction_reports_tab_1773579634191.png)
