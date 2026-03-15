/**
 * SmartWater AI Dashboard - Application Logic
 * Integrated with FastAPI Backend (same server)
 */
console.log('ðŸš€ SmartWater AI Dashboard loading...');

// ===================================
// API Configuration (Relative paths - same server)
// ===================================

const API_BASE_URL = '/api/v1';  // Same server, no CORS needed

// ===================================
// Demo/Fallback Data for Static Deployment (Netlify/Vercel)
// When no backend is available, all sections use this data
// ===================================

const DEMO_DATA = {
    status: {
        system_status: 'warning',
        ai_confidence: 0.947,
        zones: [
            { zone: 'North', avg_pressure: 4.3, total_flow: 312, alerts_count: 0 },
            { zone: 'South', avg_pressure: 3.1, total_flow: 287, alerts_count: 1 },
            { zone: 'East', avg_pressure: 4.5, total_flow: 298, alerts_count: 0 },
            { zone: 'West', avg_pressure: 4.1, total_flow: 175, alerts_count: 0 },
            { zone: 'Central', avg_pressure: 3.8, total_flow: 175, alerts_count: 1 }
        ]
    },
    pipes: {
        model_version: 'LSTM-v2.1 (Demo)',
        pipes: [
            { pipe_id: 'P-MVR-007', location: 'Mayur Vihar East', age_years: 22, failure_probability: 87.3, rul_text: '3-6 months', priority: 'critical', trend: 'degrading', confidence: 0.94 },
            { pipe_id: 'P-SAK-003', location: 'Saket South', age_years: 18, failure_probability: 62.1, rul_text: '1-2 years', priority: 'warning', trend: 'stable', confidence: 0.91 },
            { pipe_id: 'P-LNR-010', location: 'Lajpat Nagar', age_years: 20, failure_probability: 71.5, rul_text: '6-12 months', priority: 'warning', trend: 'degrading', confidence: 0.89 },
            { pipe_id: 'P-ROH-002', location: 'Rohini Sector 15', age_years: 15, failure_probability: 28.4, rul_text: '5+ years', priority: 'normal', trend: 'stable', confidence: 0.96 },
            { pipe_id: 'P-CP-006', location: 'Connaught Place', age_years: 12, failure_probability: 15.2, rul_text: '8+ years', priority: 'normal', trend: 'stable', confidence: 0.97 },
            { pipe_id: 'P-DWK-005', location: 'Dwarka Sector 21', age_years: 8, failure_probability: 8.7, rul_text: '10+ years', priority: 'normal', trend: 'improving', confidence: 0.98 }
        ]
    },
    leaks: {
        total_leaks: 8,
        resolved_leaks: 5,
        burst_leaks: 3,
        bg_leaks: 5,
        leaks: [
            { pipe_id: 'p163', start_time: '2018-01-15T04:30:00', duration_hours: 168, leak_type: 'burst', severity: 'critical', leak_area: 0.0120 },
            { pipe_id: 'p288', start_time: '2018-03-22T14:15:00', duration_hours: 720, leak_type: 'background', severity: 'warning', leak_area: 0.0005 },
            { pipe_id: 'p458', start_time: '2018-05-08T08:00:00', duration_hours: 480, leak_type: 'background', severity: 'warning', leak_area: 0.0008 },
            { pipe_id: 'p31', start_time: '2018-06-14T22:45:00', duration_hours: 48, leak_type: 'burst', severity: 'critical', leak_area: 0.0085 },
            { pipe_id: 'p636', start_time: '2018-07-20T03:10:00', duration_hours: 960, leak_type: 'background', severity: 'low', leak_area: 0.0002 },
            { pipe_id: 'p1', start_time: '2018-08-11T16:30:00', duration_hours: 240, leak_type: 'background', severity: 'medium', leak_area: 0.0010 },
            { pipe_id: 'p163', start_time: '2018-09-30T11:00:00', duration_hours: 72, leak_type: 'burst', severity: 'critical', leak_area: 0.0150 },
            { pipe_id: 'p288', start_time: '2018-11-05T06:20:00', duration_hours: 1440, leak_type: 'background', severity: 'warning', leak_area: 0.0003 }
        ]
    },
    sensorReadings: {
        timestamp: new Date().toISOString(),
        readings: [
            { sensor_id: 'S-001', pipe_id: 'p1', pressure: 4.52, flow_rate: 312.5, is_anomaly: false, is_critical: false },
            { sensor_id: 'S-002', pipe_id: 'p636', pressure: 4.18, flow_rate: 287.1, is_anomaly: false, is_critical: false },
            { sensor_id: 'S-003', pipe_id: 'p31', pressure: 3.85, flow_rate: 298.3, is_anomaly: false, is_critical: false },
            { sensor_id: 'S-004', pipe_id: 'p458', pressure: 2.91, flow_rate: 175.2, is_anomaly: true, is_critical: false },
            { sensor_id: 'S-005', pipe_id: 'p163', pressure: 1.87, flow_rate: 142.8, is_anomaly: true, is_critical: true },
            { sensor_id: 'S-006', pipe_id: 'p288', pressure: 3.45, flow_rate: 225.6, is_anomaly: false, is_critical: false }
        ]
    },
    waterLoss: {
        water_loss: {
            nrw_percent: 22.4,
            daily_supply_liters: 12500000,
            daily_loss_liters: 2800000,
            monthly_loss_liters: 84000000
        },
        financial_impact: {
            monthly_cost: 1512000,
            annual_cost: 18144000
        },
        recommendations: [
            { action: 'Replace P-MVR-007 (Cast Iron, 22yr)', priority: 'critical', savings_percent: 8 },
            { action: 'Install DMA meters in South Zone', priority: 'warning', savings_percent: 5 },
            { action: 'Night flow analysis for background leaks', priority: 'warning', savings_percent: 3 },
            { action: 'Pressure optimization in North Zone', priority: 'normal', savings_percent: 2 }
        ],
        infrastructure: {
            materials: { 'Cast Iron': 3, 'Ductile Iron': 2, 'HDPE': 1 },
            age_distribution: { '0-10': 1, '10-15': 2, '15-20': 1, '20+': 2 },
            condition_summary: { good: 2, fair: 2, poor: 2 },
            pipes: {
                'p1': { material: 'Ductile Iron', age: 8, condition: 'good' },
                'p636': { material: 'HDPE', age: 12, condition: 'good' },
                'p31': { material: 'Ductile Iron', age: 15, condition: 'fair' },
                'p458': { material: 'Cast Iron', age: 18, condition: 'fair' },
                'p163': { material: 'Cast Iron', age: 22, condition: 'poor' },
                'p288': { material: 'Cast Iron', age: 20, condition: 'poor' }
            }
        }
    },
    modelInfo: {
        model_trained: true,
        model_type: 'LSTM Neural Network',
        model_version: 'LSTM-v2.1',
        model_size_mb: 15.2,
        architecture: {
            total_params: '85,312',
            layers: [
                { name: 'Input Layer', type: 'input', units: 64, activation: 'linear' },
                { name: 'LSTM Layer 1', type: 'lstm', units: 128, activation: 'tanh' },
                { name: 'Dropout', type: 'dropout', rate: 0.2 },
                { name: 'LSTM Layer 2', type: 'lstm', units: 64, activation: 'tanh' },
                { name: 'Dense Output', type: 'dense', units: 1, activation: 'sigmoid' }
            ]
        },
        performance: {
            training_accuracy: 0.965,
            validation_accuracy: 0.947,
            epochs_trained: 50,
            batch_size: 32
        },
        training_data: {
            sensors: 6,
            timesteps: '105,120',
            sequence_length: 24,
            augmentation_factor: 2
        }
    }
};

const api = {
    async getStatus() {
        const response = await fetch(`${API_BASE_URL}/status`);
        if (!response.ok) throw new Error('Failed to fetch status');
        return response.json();
    },

    async getHistory(sensorId, hours = 24) {
        const response = await fetch(`${API_BASE_URL}/history/${sensorId}?hours=${hours}`);
        if (!response.ok) throw new Error('Failed to fetch history');
        return response.json();
    },

    async getPrediction(sensorId) {
        const response = await fetch(`${API_BASE_URL}/predict/${sensorId}`);
        if (!response.ok) throw new Error('Failed to get prediction');
        return response.json();
    },

    async triggerAlert(sensorId, readings, threshold = 0.85) {
        const response = await fetch(`${API_BASE_URL}/alert-trigger`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sensor_id: sensorId, readings, threshold })
        });
        if (!response.ok) throw new Error('Failed to trigger alert');
        return response.json();
    },

    async getCurrentReadings() {
        const response = await fetch(`${API_BASE_URL}/stream/current`);
        if (!response.ok) throw new Error('Failed to get current readings');
        return response.json();
    },

    async getActiveAlerts() {
        const response = await fetch(`${API_BASE_URL}/alerts/active`);
        if (!response.ok) throw new Error('Failed to get alerts');
        return response.json();
    },

    async getPipePredictions() {
        const response = await fetch(`${API_BASE_URL}/pipes`);
        if (!response.ok) throw new Error('Failed to get pipe predictions');
        return response.json();
    }
};

// ===================================
// State Management
// ===================================

const state = {
    activeTab: 'overview',
    systemStatus: 'healthy',
    isConnected: false,
    sensorData: {
        pressure: 4.2,
        flow: 1247,
        alerts: 2,
        confidence: 94.7
    },
    pressureHistory: [],
    predictedPressure: [],
    alerts: [
        { pipe: 'P-007', status: 'critical', location: 'Industrial Zone' },
        { pipe: 'P-003', status: 'warning', location: 'South Branch' }
    ]
};

// ===================================
// DOM Elements
// ===================================

const elements = {
    navTabs: document.querySelectorAll('.nav-tab'),
    pressureValue: document.getElementById('pressureValue'),
    flowValue: document.getElementById('flowValue'),
    alertsValue: document.getElementById('alertsValue'),
    confidenceValue: document.getElementById('confidenceValue'),
    systemStatus: document.getElementById('systemStatus'),
    networkMap: document.getElementById('networkMap'),
    networkTooltip: document.getElementById('networkTooltip'),
    timeSeriesChart: document.getElementById('timeSeriesChart'),
    anomalyChart: document.getElementById('anomalyChart'),
    pressureCanvas: document.getElementById('pressureChart'),
    anomalyCanvas: document.getElementById('anomalyCanvas'),
    toastContainer: document.getElementById('toastContainer'),
    simulateRepair: document.getElementById('simulateRepair'),
    generateReport: document.getElementById('generateReport'),
    silenceAlarm: document.getElementById('silenceAlarm'),
    timeBtns: document.querySelectorAll('.time-btn')
};

// ===================================
// Navigation
// ===================================

function initNavigation() {
    elements.navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            elements.navTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            state.activeTab = tab.dataset.tab;
            switchView(tab.dataset.tab);
            showToast('info', 'Navigation', `Switched to ${tab.textContent.trim()} view`);
        });
    });
}

function switchView(tabName) {
    // Get all sections
    const sections = {
        digitalTwin: document.querySelector('.digital-twin-section'),
        sensorTiles: document.querySelector('.sensor-tiles'),
        analytics: document.querySelector('.analytics-section'),
        prediction: document.querySelector('.prediction-section'),
        controlPanel: document.querySelector('.control-panel')
    };

    // Define which sections to show for each tab
    const viewConfig = {
        'overview': ['digitalTwin', 'sensorTiles', 'analytics', 'prediction', 'controlPanel'],
        'network': ['digitalTwin', 'controlPanel'],
        'analytics': ['sensorTiles', 'analytics'],
        'reports': ['prediction', 'controlPanel']
    };

    // Hide all sections first
    Object.values(sections).forEach(section => {
        if (section) {
            section.style.display = 'none';
            section.style.animation = 'none';
        }
    });

    // Show sections for current tab with fade-in animation
    const sectionsToShow = viewConfig[tabName] || viewConfig['overview'];
    sectionsToShow.forEach((sectionKey, index) => {
        const section = sections[sectionKey];
        if (section) {
            section.style.display = '';
            section.style.animation = `fadeIn 0.3s ease ${index * 0.1}s forwards`;
            section.style.opacity = '0';
            setTimeout(() => {
                section.style.opacity = '1';
            }, index * 100 + 50);
        }
    });

    // Redraw charts if showing analytics
    if (tabName === 'overview' || tabName === 'analytics') {
        setTimeout(() => {
            initPressureChart();
            initAnomalyChart();
        }, 300);
    }
}

// ===================================
// Real-time Data from Backend API
// ===================================

async function updateSensorData() {
    try {
        // Fetch status from backend
        const status = await api.getStatus();
        state.isConnected = true;

        // Update system status indicator
        updateSystemStatus(status.system_status);

        // Calculate aggregated values from zones
        const zones = status.zones || [];
        const avgPressure = zones.length > 0
            ? zones.reduce((sum, z) => sum + z.avg_pressure, 0) / zones.length
            : state.sensorData.pressure;
        const totalFlow = zones.reduce((sum, z) => sum + z.total_flow, 0);
        const alertsCount = zones.reduce((sum, z) => sum + z.alerts_count, 0);

        // Update state
        state.sensorData.pressure = avgPressure;
        state.sensorData.flow = Math.round(totalFlow);
        state.sensorData.alerts = alertsCount;
        state.sensorData.confidence = status.ai_confidence * 100;
        state.systemStatus = status.system_status;

        // Update DOM
        animateValue(elements.pressureValue, state.sensorData.pressure.toFixed(1));
        animateValue(elements.flowValue, state.sensorData.flow.toLocaleString());
        animateValue(elements.alertsValue, state.sensorData.alerts.toString());
        animateValue(elements.confidenceValue, state.sensorData.confidence.toFixed(1));

        // Update progress ring
        updateConfidenceRing(state.sensorData.confidence);

        // Update connection status
        if (!state.wasConnected) {
            showToast('success', 'Backend Connected', `Live data from ${API_BASE_URL}`);
            state.wasConnected = true;
        }

    } catch (error) {
        console.error('API Error:', error);
        state.isConnected = false;

        // Fallback to simulated data
        fallbackUpdateSensorData();

        if (state.wasConnected) {
            showToast('warning', 'Backend Disconnected', 'Using simulated data');
            state.wasConnected = false;
        }
    }
}

function updateSystemStatus(status) {
    const statusEl = elements.systemStatus;
    const dot = statusEl.querySelector('.status-dot');
    const text = statusEl.querySelector('.status-text');

    dot.classList.remove('healthy', 'alert');

    if (status === 'critical') {
        dot.classList.add('alert');
        text.textContent = 'Alert Detected';
        text.style.color = '#ef4444';
        statusEl.style.background = 'rgba(239, 68, 68, 0.1)';
        statusEl.style.borderColor = 'rgba(239, 68, 68, 0.3)';
    } else if (status === 'warning') {
        dot.classList.add('alert');
        dot.style.background = '#eab308';
        dot.style.boxShadow = '0 0 10px #eab308';
        text.textContent = 'Warning';
        text.style.color = '#eab308';
        statusEl.style.background = 'rgba(234, 179, 8, 0.1)';
        statusEl.style.borderColor = 'rgba(234, 179, 8, 0.3)';
    } else {
        dot.classList.add('healthy');
        text.textContent = 'System Healthy';
        text.style.color = '#22c55e';
        statusEl.style.background = 'rgba(34, 197, 94, 0.1)';
        statusEl.style.borderColor = 'rgba(34, 197, 94, 0.3)';
    }
}

// Fetch pipe predictions from AI and update table
async function fetchAndUpdatePipeTable() {
    let data;
    try {
        data = await api.getPipePredictions();
    } catch (error) {
        console.warn('[Fallback] Using demo pipe data:', error.message);
        data = DEMO_DATA.pipes;
    }
    try {
        const tableBody = document.getElementById('predictionTableBody');

        if (!tableBody || !data.pipes) return;

        // Clear existing rows
        tableBody.innerHTML = '';

        // Add rows for each pipe
        data.pipes.forEach(pipe => {
            const row = document.createElement('tr');
            row.className = pipe.priority;

            // Determine time class based on priority
            const timeClass = pipe.priority === 'critical' ? 'time-critical' :
                pipe.priority === 'warning' ? 'time-warning' : 'time-normal';

            // Determine action button based on priority
            const actionBtn = pipe.priority === 'critical' ?
                `<button class="action-btn inspect">Inspect</button>` :
                pipe.priority === 'warning' ?
                    `<button class="action-btn schedule">Schedule</button>` :
                    `<button class="action-btn monitor">Monitor</button>`;

            row.innerHTML = `
                <td><span class="pipe-id">${pipe.pipe_id}</span></td>
                <td>${pipe.location}</td>
                <td>${pipe.age_years}</td>
                <td>
                    <div class="probability-bar">
                        <div class="bar ${pipe.priority}" style="width: ${Math.min(100, pipe.failure_probability)}%"></div>
                        <span class="bar-value">${pipe.failure_probability.toFixed(1)}%</span>
                    </div>
                </td>
                <td><span class="${timeClass}">${pipe.rul_text}</span></td>
                <td><span class="priority-badge ${pipe.priority}">${pipe.priority.charAt(0).toUpperCase() + pipe.priority.slice(1)}</span></td>
                <td>${actionBtn}</td>
            `;

            tableBody.appendChild(row);
        });

        // Update network map colors based on real predictions
        updateNetworkMapColors(data.pipes);

        console.log(`[AI] Pipe predictions updated: ${data.pipes.length} pipes, Model: ${data.model_version}`);

    } catch (renderErr) {
        console.error('Failed to render pipe table:', renderErr);
    }
}

// Dynamically update pipe colors on network map based on AI predictions
function updateNetworkMapColors(pipes) {
    // Create a map of pipe_id to status for quick lookup
    const pipeStatusMap = {};
    pipes.forEach(pipe => {
        pipeStatusMap[pipe.pipe_id] = {
            priority: pipe.priority,
            probability: pipe.failure_probability,
            trend: pipe.trend
        };
    });

    // Mapping of SVG pipe elements to API pipe IDs
    // API pipe IDs from backend: P-MVR-007, P-SAK-003, P-LNR-010, P-ROH-002, P-CP-006, P-DWK-005
    const pipeMapping = {
        'P-003': 'P-SAK-003',     // South Branch -> Saket pipe
        'P-MVR-007': 'P-MVR-007', // Mayur Vihar (same ID)
        'P-010': 'P-LNR-010',     // South Extension -> Lajpat Nagar pipe
        'P-001': 'P-DWK-005',     // Main trunk -> Dwarka pipe
        'P-002': 'P-ROH-002',     // North Branch -> Rohini pipe
        'P-004': 'P-CP-006',      // East Branch -> Connaught Place pipe
        'P-DWK-005': 'P-DWK-005', // Dwarka (same ID)
        'P-CP-006': 'P-CP-006',   // Connaught Place (same ID)
        'P-008': 'P-ROH-002',     // North Extension -> linked to Rohini
        'P-009': 'P-CP-006'       // Center Extension -> linked to CP
    };

    // Update each pipe in the SVG
    document.querySelectorAll('.pipe-group').forEach(pipeGroup => {
        const svgPipeId = pipeGroup.dataset.pipe;
        const apiPipeId = pipeMapping[svgPipeId] || svgPipeId;
        const pipeData = pipeStatusMap[apiPipeId];

        if (pipeData) {
            // Update the pipe stroke based on priority
            const pipePath = pipeGroup.querySelector('.pipe');
            if (pipePath) {
                let gradientId = 'pipeNormal';
                if (pipeData.priority === 'critical') {
                    gradientId = 'pipeCritical';
                } else if (pipeData.priority === 'warning') {
                    gradientId = 'pipeWarning';
                }
                pipePath.setAttribute('stroke', `url(#${gradientId})`);
            }

            // Update the data-status attribute
            pipeGroup.dataset.status = pipeData.priority === 'critical' ? 'critical' :
                pipeData.priority === 'warning' ? 'warning' : 'normal';

            // Add or remove leak indicator for critical pipes
            const existingLeak = pipeGroup.querySelector('.leak-indicator');
            if (pipeData.priority === 'critical' && !existingLeak) {
                // Add pulsing leak indicator
                const pipePath = pipeGroup.querySelector('.pipe');
                if (pipePath) {
                    const pathD = pipePath.getAttribute('d');
                    // Extract middle point from path for leak indicator
                    const coords = pathD.match(/(\d+)/g);
                    if (coords && coords.length >= 4) {
                        const midX = (parseInt(coords[0]) + parseInt(coords[2])) / 2;
                        const midY = (parseInt(coords[1]) + parseInt(coords[3])) / 2;

                        const leakCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                        leakCircle.classList.add('leak-indicator');
                        leakCircle.setAttribute('cx', midX);
                        leakCircle.setAttribute('cy', midY);
                        leakCircle.setAttribute('r', '8');
                        leakCircle.setAttribute('fill', 'none');
                        leakCircle.setAttribute('stroke', '#ef4444');
                        leakCircle.setAttribute('stroke-width', '2');

                        // Add animation
                        const animR = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
                        animR.setAttribute('attributeName', 'r');
                        animR.setAttribute('values', '8;15;8');
                        animR.setAttribute('dur', '1s');
                        animR.setAttribute('repeatCount', 'indefinite');
                        leakCircle.appendChild(animR);

                        const animO = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
                        animO.setAttribute('attributeName', 'opacity');
                        animO.setAttribute('values', '1;0;1');
                        animO.setAttribute('dur', '1s');
                        animO.setAttribute('repeatCount', 'indefinite');
                        leakCircle.appendChild(animO);

                        pipeGroup.appendChild(leakCircle);
                    }
                }
            } else if (pipeData.priority !== 'critical' && existingLeak) {
                // Remove leak indicator if pipe is no longer critical
                existingLeak.remove();
            }
        }
    });

    // Update junction nodes based on connected pipe status
    updateJunctionColors(pipeStatusMap);

    // Update zone colors based on connected pipe status
    updateZoneColors(pipeStatusMap);

    console.log('[Network Map] Pipe colors updated from AI predictions');
}

// Update junction node colors based on nearby pipe status
function updateJunctionColors(pipeStatusMap) {
    // J-004 is connected to Mayur Vihar/Lajpat Nagar pipes in south area
    const j004 = document.querySelector('[data-junction="J-004"]');
    if (j004) {
        const southPipeStatus = pipeStatusMap['P-MVR-007'] || pipeStatusMap['P-LNR-010'];
        if (southPipeStatus) {
            const circles = j004.querySelectorAll('circle');
            if (southPipeStatus.priority === 'critical') {
                circles[0]?.setAttribute('fill', 'rgba(239,68,68,0.3)');
                circles[0]?.setAttribute('stroke', '#ef4444');
                circles[1]?.setAttribute('fill', '#ef4444');
            } else if (southPipeStatus.priority === 'warning') {
                circles[0]?.setAttribute('fill', 'rgba(234,179,8,0.3)');
                circles[0]?.setAttribute('stroke', '#eab308');
                circles[1]?.setAttribute('fill', '#eab308');
            } else {
                circles[0]?.setAttribute('fill', 'rgba(14,165,233,0.3)');
                circles[0]?.setAttribute('stroke', '#0ea5e9');
                circles[1]?.setAttribute('fill', '#0ea5e9');
            }
        }
    }
}

// Update zone colors based on connected pipe status
function updateZoneColors(pipeStatusMap) {
    // Mayur Vihar zone - connected to P-MVR-007
    const mvZone = document.querySelector('[data-zone="MayurVihar"]');
    if (mvZone) {
        const pipeData = pipeStatusMap['P-MVR-007'];
        const rect = mvZone.querySelector('rect');
        const text = mvZone.querySelector('text');

        if (pipeData && pipeData.priority === 'critical') {
            rect?.setAttribute('fill', 'rgba(239,68,68,0.1)');
            rect?.setAttribute('stroke', 'rgba(239,68,68,0.5)');
            text?.setAttribute('fill', '#ef4444');
        } else if (pipeData && pipeData.priority === 'warning') {
            rect?.setAttribute('fill', 'rgba(234,179,8,0.1)');
            rect?.setAttribute('stroke', 'rgba(234,179,8,0.5)');
            text?.setAttribute('fill', '#eab308');
        } else {
            rect?.setAttribute('fill', 'rgba(14,165,233,0.1)');
            rect?.setAttribute('stroke', 'rgba(14,165,233,0.5)');
            text?.setAttribute('fill', '#64748b');
        }
    }

    // Rohini zone - connected to P-ROH-002
    const rohiniZone = document.querySelector('[data-zone="Rohini"]');
    if (rohiniZone) {
        const pipeData = pipeStatusMap['P-ROH-002'] || pipeStatusMap['P-DWK-005'];
        const rect = rohiniZone.querySelector('rect');
        const text = rohiniZone.querySelector('text');

        if (pipeData && pipeData.priority === 'critical') {
            rect?.setAttribute('fill', 'rgba(239,68,68,0.1)');
            rect?.setAttribute('stroke', 'rgba(239,68,68,0.5)');
            text?.setAttribute('fill', '#ef4444');
        } else if (pipeData && pipeData.priority === 'warning') {
            rect?.setAttribute('fill', 'rgba(234,179,8,0.1)');
            rect?.setAttribute('stroke', 'rgba(234,179,8,0.5)');
            text?.setAttribute('fill', '#eab308');
        } else {
            rect?.setAttribute('fill', 'rgba(14,165,233,0.1)');
            rect?.setAttribute('stroke', 'rgba(14,165,233,0.5)');
            text?.setAttribute('fill', '#64748b');
        }
    }

    // CP zone - connected to P-CP-006
    const cpZone = document.querySelector('[data-zone="CP"]');
    if (cpZone) {
        const pipeData = pipeStatusMap['P-CP-006'] || pipeStatusMap['P-SAK-003'];
        const rect = cpZone.querySelector('rect');
        const text = cpZone.querySelector('text');

        if (pipeData && pipeData.priority === 'critical') {
            rect?.setAttribute('fill', 'rgba(239,68,68,0.1)');
            rect?.setAttribute('stroke', 'rgba(239,68,68,0.5)');
            text?.setAttribute('fill', '#ef4444');
        } else if (pipeData && pipeData.priority === 'warning') {
            rect?.setAttribute('fill', 'rgba(234,179,8,0.1)');
            rect?.setAttribute('stroke', 'rgba(234,179,8,0.5)');
            text?.setAttribute('fill', '#eab308');
        } else {
            rect?.setAttribute('fill', 'rgba(14,165,233,0.1)');
            rect?.setAttribute('stroke', 'rgba(14,165,233,0.5)');
            text?.setAttribute('fill', '#64748b');
        }
    }
}


function fallbackUpdateSensorData() {
    // Simulate pressure fluctuation (fallback when API unavailable)
    state.sensorData.pressure = Math.max(3.5, Math.min(5.0,
        state.sensorData.pressure + (Math.random() - 0.5) * 0.2
    ));

    state.sensorData.flow = Math.max(1100, Math.min(1400,
        state.sensorData.flow + Math.round((Math.random() - 0.5) * 30)
    ));

    state.sensorData.confidence = Math.max(88, Math.min(99,
        state.sensorData.confidence + (Math.random() - 0.5) * 1.5
    ));

    // Update DOM
    animateValue(elements.pressureValue, state.sensorData.pressure.toFixed(1));
    animateValue(elements.flowValue, state.sensorData.flow.toLocaleString());
    animateValue(elements.confidenceValue, state.sensorData.confidence.toFixed(1));

    updateConfidenceRing(state.sensorData.confidence);
}

function animateValue(element, newValue) {
    if (element.textContent !== newValue) {
        element.style.transform = 'scale(1.05)';
        element.style.color = '#14b8a6';
        element.textContent = newValue;

        setTimeout(() => {
            element.style.transform = 'scale(1)';
            element.style.color = '';
        }, 300);
    }
}

function updateConfidenceRing(value) {
    const ring = document.querySelector('.progress-value');
    if (ring) {
        const circumference = 2 * Math.PI * 25; // radius = 25
        const offset = circumference - (value / 100) * circumference;
        ring.style.strokeDashoffset = offset;
    }
}

// ===================================
// Network Map Interactivity
// ===================================

function initNetworkInteractions() {
    const pipeGroups = document.querySelectorAll('.pipe-group');
    const junctions = document.querySelectorAll('.junction');
    const sensors = document.querySelectorAll('.sensor');
    const zones = document.querySelectorAll('.zone');
    const facilities = document.querySelectorAll('.facility');

    // Pipe interactions
    pipeGroups.forEach(pipe => {
        pipe.addEventListener('mouseenter', (e) => showPipeTooltip(e, pipe));
        pipe.addEventListener('mousemove', (e) => positionTooltip(e));
        pipe.addEventListener('mouseleave', hideTooltip);
        pipe.addEventListener('click', () => {
            const pipeId = pipe.dataset.pipe;
            const status = pipe.dataset.status;
            showToast(status === 'critical' ? 'error' : status === 'warning' ? 'warning' : 'info',
                `Pipe ${pipeId}`,
                `Status: ${status.toUpperCase()} | Click to view details`
            );
        });
    });

    // Add invisible hit-area circles to junctions for stable hover
    junctions.forEach(junction => {
        const circles = junction.querySelectorAll('circle');
        if (circles.length > 0) {
            const cx = circles[0].getAttribute('cx');
            const cy = circles[0].getAttribute('cy');
            // Create a larger invisible circle for reliable mouse detection
            const hitArea = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            hitArea.setAttribute('cx', cx);
            hitArea.setAttribute('cy', cy);
            hitArea.setAttribute('r', '20');
            hitArea.setAttribute('fill', 'transparent');
            hitArea.setAttribute('stroke', 'none');
            hitArea.classList.add('junction-hit-area');
            // Insert at beginning so visible circles render on top
            junction.insertBefore(hitArea, junction.firstChild);
        }
    });

    // Junction interactions
    junctions.forEach(junction => {
        junction.addEventListener('mouseenter', (e) => showJunctionTooltip(e, junction));
        junction.addEventListener('mousemove', (e) => positionTooltip(e));
        junction.addEventListener('mouseleave', hideTooltip);
    });

    // Add invisible hit-area circles to sensors for stable hover
    sensors.forEach(sensor => {
        const circles = sensor.querySelectorAll('circle');
        if (circles.length > 0) {
            const cx = circles[0].getAttribute('cx');
            const cy = circles[0].getAttribute('cy');
            const hitArea = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            hitArea.setAttribute('cx', cx);
            hitArea.setAttribute('cy', cy);
            hitArea.setAttribute('r', '18');
            hitArea.setAttribute('fill', 'transparent');
            hitArea.setAttribute('stroke', 'none');
            hitArea.classList.add('sensor-hit-area');
            sensor.insertBefore(hitArea, sensor.firstChild);
        }
    });

    // Sensor interactions
    sensors.forEach(sensor => {
        sensor.addEventListener('mouseenter', (e) => showSensorTooltip(e, sensor));
        sensor.addEventListener('mousemove', (e) => positionTooltip(e));
        sensor.addEventListener('mouseleave', hideTooltip);
        sensor.addEventListener('click', () => {
            const sensorId = sensor.dataset.sensor;
            showToast('info', `Sensor ${sensorId}`, `Real-time data feed active | Type: ${sensor.dataset.type}`);
        });
    });

    // Zone interactions
    zones.forEach(zone => {
        zone.addEventListener('mouseenter', (e) => showZoneTooltip(e, zone));
        zone.addEventListener('mousemove', (e) => positionTooltip(e));
        zone.addEventListener('mouseleave', hideTooltip);
    });

    // Facility interactions
    facilities.forEach(facility => {
        facility.addEventListener('mouseenter', (e) => showFacilityTooltip(e, facility));
        facility.addEventListener('mousemove', (e) => positionTooltip(e));
        facility.addEventListener('mouseleave', hideTooltip);
    });
}

function showPipeTooltip(e, pipe) {
    const pipeData = {
        'P-001': { length: '450m', diameter: '300mm', material: 'Ductile Iron' },
        'P-002': { length: '320m', diameter: '200mm', material: 'HDPE' },
        'P-003': { length: '280m', diameter: '200mm', material: 'Cast Iron' },
        'P-004': { length: '350m', diameter: '250mm', material: 'Ductile Iron' },
        'P-005': { length: '180m', diameter: '150mm', material: 'PVC' },
        'P-006': { length: '220m', diameter: '150mm', material: 'PVC' },
        'P-007': { length: '400m', diameter: '200mm', material: 'Cast Iron' },
        'P-008': { length: '150m', diameter: '100mm', material: 'HDPE' },
        'P-009': { length: '200m', diameter: '150mm', material: 'PVC' },
        'P-010': { length: '180m', diameter: '100mm', material: 'Cast Iron' }
    };

    const pipeId = pipe.dataset.pipe;
    const status = pipe.dataset.status;
    const data = pipeData[pipeId] || { length: 'N/A', diameter: 'N/A', material: 'N/A' };

    const tooltip = elements.networkTooltip;
    tooltip.querySelector('.tooltip-title').textContent = `Pipe ${pipeId}`;
    tooltip.querySelector('.tooltip-content').innerHTML = `
        Status: <strong style="color: ${status === 'critical' ? '#ef4444' : status === 'warning' ? '#eab308' : '#0ea5e9'}">${status.toUpperCase()}</strong><br>
        Length: ${data.length} | Ã˜ ${data.diameter}<br>
        Material: ${data.material}
    `;

    positionTooltip(e);
}

// Cached junction data to prevent flicker from random regeneration
const junctionDataCache = {};

function showJunctionTooltip(e, junction) {
    const junctionId = junction.dataset.junction;
    // Use cached data if available; only generate once per junction
    if (!junctionDataCache[junctionId]) {
        junctionDataCache[junctionId] = {
            pressure: (3.8 + Math.random() * 0.8).toFixed(2),
            connectedPipes: Math.floor(Math.random() * 3) + 2
        };
    }
    const data = junctionDataCache[junctionId];
    const tooltip = elements.networkTooltip;
    tooltip.querySelector('.tooltip-title').textContent = `Junction ${junctionId}`;
    tooltip.querySelector('.tooltip-content').innerHTML = `
        Pressure: ${data.pressure} Bar<br>
        Connected Pipes: ${data.connectedPipes}
    `;
    positionTooltip(e);
}

// Cached sensor data to prevent flicker — refreshes every 10s for live feel
const sensorDataCache = {};

function showSensorTooltip(e, sensor) {
    const sensorId = sensor.dataset.sensor;
    const sensorType = sensor.dataset.type;
    const now = Date.now();
    // Cache for 10 seconds: stable during hover, but updates between hovers
    if (!sensorDataCache[sensorId] || (now - sensorDataCache[sensorId].cachedAt) > 10000) {
        sensorDataCache[sensorId] = {
            lastReading: new Date().toLocaleTimeString(),
            cachedAt: now
        };
    }
    const data = sensorDataCache[sensorId];
    const tooltip = elements.networkTooltip;
    tooltip.querySelector('.tooltip-title').textContent = `Sensor ${sensorId}`;
    tooltip.querySelector('.tooltip-content').innerHTML = `
        Type: ${sensorType.charAt(0).toUpperCase() + sensorType.slice(1)} Sensor<br>
        Status: <span style="color: #22c55e">● Active</span><br>
        Last Reading: ${data.lastReading}
    `;
    positionTooltip(e);
}

function showZoneTooltip(e, zone) {
    const zoneName = zone.dataset.zone;
    const tooltip = elements.networkTooltip;
    tooltip.querySelector('.tooltip-title').textContent = zoneName;
    tooltip.querySelector('.tooltip-content').innerHTML = `
        Consumption: ${Math.floor(Math.random() * 500) + 200} L/min<br>
        Customers: ${Math.floor(Math.random() * 5000) + 1000}
    `;
    positionTooltip(e);
}

function showFacilityTooltip(e, facility) {
    const facilityName = facility.dataset.name;
    const tooltip = elements.networkTooltip;
    tooltip.querySelector('.tooltip-title').textContent = facilityName;
    tooltip.querySelector('.tooltip-content').innerHTML = `
        Operational Status: <span style="color: #22c55e">â— Online</span><br>
        Capacity: ${Math.floor(Math.random() * 50) + 50}%
    `;
    positionTooltip(e);
}

function positionTooltip(e) {
    const tooltip = elements.networkTooltip;
    const mapRect = elements.networkMap.getBoundingClientRect();

    let x = e.clientX - mapRect.left + 15;
    let y = e.clientY - mapRect.top + 15;

    // Keep tooltip within bounds
    if (x + 200 > mapRect.width) x = e.clientX - mapRect.left - 215;
    if (y + 100 > mapRect.height) y = e.clientY - mapRect.top - 115;

    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
    tooltip.classList.add('visible');
}

function hideTooltip() {
    elements.networkTooltip.classList.remove('visible');
}

// ===================================
// Charts
// ===================================

let pressureChartInstance = null;
let anomalyChartInstance = null;

function initCharts() {
    initPressureChart();
    initAnomalyChart();
}

function initPressureChart() {
    const canvas = elements.pressureCanvas;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.parentElement.clientWidth;
    const height = 250;

    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(2, 2);

    // Generate sample data
    const hours = 24;
    const historicalData = [];
    const predictedData = [];
    const confidenceUpper = [];
    const confidenceLower = [];

    for (let i = 0; i <= hours; i++) {
        const baseValue = 4.0 + Math.sin(i * 0.5) * 0.3;
        const historical = baseValue + (Math.random() - 0.5) * 0.4;
        const predicted = baseValue + 0.1 + (Math.random() - 0.5) * 0.2;

        historicalData.push(historical);
        predictedData.push(predicted);
        confidenceUpper.push(predicted + 0.3);
        confidenceLower.push(predicted - 0.3);
    }

    drawPressureChart(ctx, width, height, historicalData, predictedData, confidenceUpper, confidenceLower);
}

function drawPressureChart(ctx, width, height, historical, predicted, upper, lower) {
    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.1)';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
    }

    // Y-axis labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const value = (5 - (i * 0.4)).toFixed(1);
        const y = padding.top + (chartHeight / 5) * i;
        ctx.fillText(`${value}`, padding.left - 10, y + 4);
    }

    // X-axis labels
    ctx.textAlign = 'center';
    for (let i = 0; i <= 6; i++) {
        const x = padding.left + (chartWidth / 6) * i;
        const hour = i * 4;
        ctx.fillText(`${hour}h`, x, height - 10);
    }

    // Draw confidence interval
    ctx.fillStyle = 'rgba(20, 184, 166, 0.1)';
    ctx.beginPath();

    upper.forEach((val, i) => {
        const x = padding.left + (chartWidth / (upper.length - 1)) * i;
        const y = padding.top + chartHeight - ((val - 3) / 2) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });

    for (let i = lower.length - 1; i >= 0; i--) {
        const x = padding.left + (chartWidth / (lower.length - 1)) * i;
        const y = padding.top + chartHeight - ((lower[i] - 3) / 2) * chartHeight;
        ctx.lineTo(x, y);
    }

    ctx.closePath();
    ctx.fill();

    // Draw historical line
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();

    historical.forEach((val, i) => {
        const x = padding.left + (chartWidth / (historical.length - 1)) * i;
        const y = padding.top + chartHeight - ((val - 3) / 2) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw predicted line
    ctx.strokeStyle = '#14b8a6';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();

    predicted.forEach((val, i) => {
        const x = padding.left + (chartWidth / (predicted.length - 1)) * i;
        const y = padding.top + chartHeight - ((val - 3) / 2) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw current time indicator
    const currentX = padding.left + chartWidth * 0.7;
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(currentX, padding.top);
    ctx.lineTo(currentX, height - padding.bottom);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ef4444';
    ctx.font = '10px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('NOW', currentX, padding.top - 5);
}

function initAnomalyChart() {
    const canvas = elements.anomalyCanvas;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.parentElement.clientWidth;
    const height = 250;

    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(2, 2);

    // Generate sample data
    const points = 100;
    const normalData = [];
    const anomalyData = [];

    for (let i = 0; i < points; i++) {
        const x = Math.random() * 100;
        const y = 30 + x * 0.4 + (Math.random() - 0.5) * 15;

        if (Math.random() < 0.03) {
            anomalyData.push({ x, y: y + (Math.random() > 0.5 ? 25 : -25) });
        } else {
            normalData.push({ x, y });
        }
    }

    drawAnomalyChart(ctx, width, height, normalData, anomalyData);
}

function drawAnomalyChart(ctx, width, height, normal, anomalies) {
    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.1)';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
    }

    // Draw normal band
    ctx.fillStyle = 'rgba(14, 165, 233, 0.05)';
    ctx.fillRect(padding.left, padding.top + chartHeight * 0.2, chartWidth, chartHeight * 0.6);

    ctx.strokeStyle = 'rgba(14, 165, 233, 0.3)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight * 0.2);
    ctx.lineTo(width - padding.right, padding.top + chartHeight * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight * 0.8);
    ctx.lineTo(width - padding.right, padding.top + chartHeight * 0.8);
    ctx.stroke();
    ctx.setLineDash([]);

    // Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter';
    ctx.textAlign = 'right';
    ctx.fillText('High', padding.left - 10, padding.top + 10);
    ctx.fillText('Low', padding.left - 10, height - padding.bottom - 5);

    ctx.textAlign = 'left';
    ctx.fillText('Normal Band', padding.left + 5, padding.top + chartHeight * 0.2 - 5);

    ctx.textAlign = 'center';
    ctx.fillText('Flow Rate', width / 2, height - 10);

    // Draw normal points
    ctx.fillStyle = 'rgba(14, 165, 233, 0.6)';
    normal.forEach(point => {
        const x = padding.left + (point.x / 100) * chartWidth;
        const y = padding.top + chartHeight - (point.y / 100) * chartHeight;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw anomaly points
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 10;
    anomalies.forEach(point => {
        const x = padding.left + (point.x / 100) * chartWidth;
        const y = padding.top + chartHeight - (point.y / 100) * chartHeight;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.shadowBlur = 0;
}

// ===================================
// Control Panel
// ===================================

function initControlPanel() {
    elements.simulateRepair.addEventListener('click', handleSimulateRepair);
    elements.generateReport.addEventListener('click', handleGenerateReport);
    elements.silenceAlarm.addEventListener('click', handleSilenceAlarm);

    elements.timeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.timeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const range = btn.dataset.range;
            updateChartForTimeRange(range);
            showToast('info', 'Time Range Updated', `Now showing ${range} of historical data`);
        });
    });
}

function updateChartForTimeRange(range) {
    const canvas = document.getElementById('pressureChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;
    const width = container.offsetWidth;
    const height = container.offsetHeight || 250;

    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.scale(2, 2);

    // Different data points for different ranges
    let dataPoints, xLabels, xLabelStep;

    switch (range) {
        case '7d':
            dataPoints = 168; // 7 days * 24 hours
            xLabels = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
            xLabelStep = 24;
            break;
        case '30d':
            dataPoints = 720; // 30 days * 24 hours
            xLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
            xLabelStep = 180;
            break;
        default: // 24h
            dataPoints = 24;
            xLabels = ['0h', '4h', '8h', '12h', '16h', '20h', '24h'];
            xLabelStep = 4;
    }

    const historicalData = [];
    const predictedData = [];
    const confidenceUpper = [];
    const confidenceLower = [];

    for (let i = 0; i < dataPoints; i++) {
        const baseValue = 4.0 + Math.sin(i * 0.3) * 0.4 + Math.sin(i * 0.05) * 0.2;
        const historical = baseValue + (Math.random() - 0.5) * 0.3;
        const predicted = baseValue + 0.05 + (Math.random() - 0.5) * 0.15;

        historicalData.push(historical);
        predictedData.push(predicted);
        confidenceUpper.push(predicted + 0.25);
        confidenceLower.push(predicted - 0.25);
    }

    drawPressureChartWithLabels(ctx, width, height, historicalData, predictedData, confidenceUpper, confidenceLower, xLabels, range);
}

function drawPressureChartWithLabels(ctx, width, height, historical, predicted, upper, lower, xLabels, range) {
    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.1)';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
    }

    // Y-axis labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const value = (5 - (i * 0.4)).toFixed(1);
        const y = padding.top + (chartHeight / 5) * i;
        ctx.fillText(`${value}`, padding.left - 10, y + 4);
    }

    // X-axis labels with range-specific formatting
    ctx.textAlign = 'center';
    xLabels.forEach((label, i) => {
        const x = padding.left + (chartWidth / (xLabels.length - 1)) * i;
        ctx.fillText(label, x, height - 10);
    });

    // Title showing time range
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px Inter';
    ctx.textAlign = 'left';
    ctx.fillText(`Pressure History (${range.toUpperCase()})`, padding.left, padding.top - 5);

    // Draw confidence interval
    ctx.fillStyle = 'rgba(20, 184, 166, 0.15)';
    ctx.beginPath();
    upper.forEach((val, i) => {
        const x = padding.left + (chartWidth / (upper.length - 1)) * i;
        const y = padding.top + chartHeight - ((val - 3) / 2) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    for (let i = lower.length - 1; i >= 0; i--) {
        const x = padding.left + (chartWidth / (lower.length - 1)) * i;
        const y = padding.top + chartHeight - ((lower[i] - 3) / 2) * chartHeight;
        ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    // Draw historical line
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    historical.forEach((val, i) => {
        const x = padding.left + (chartWidth / (historical.length - 1)) * i;
        const y = padding.top + chartHeight - ((val - 3) / 2) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw predicted line
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    predicted.forEach((val, i) => {
        const x = padding.left + (chartWidth / (predicted.length - 1)) * i;
        const y = padding.top + chartHeight - ((val - 3) / 2) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
}

function handleSimulateRepair() {
    const btn = elements.simulateRepair;
    btn.classList.add('clicked');
    btn.disabled = true;
    btn.innerHTML = `
        <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20">
                <animate attributeName="stroke-dashoffset" values="60;0" dur="1s" repeatCount="indefinite"/>
            </circle>
        </svg>
        Repairing...
    `;
    btn.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';

    // Flash the alert tile to show something is happening
    const alertTile = document.querySelector('.tile.alert');
    if (alertTile) {
        alertTile.style.animation = 'pulse 0.5s ease 4';
        alertTile.style.boxShadow = '0 0 30px rgba(245, 158, 11, 0.5)';
    }

    showToast('info', 'Repair In Progress', 'Sending repair command to P-007...');

    setTimeout(() => {
        // Update pipe status with animation
        const criticalPipe = document.querySelector('[data-pipe="P-007"]');
        if (criticalPipe) {
            criticalPipe.dataset.status = 'normal';
            const pipe = criticalPipe.querySelector('.pipe');
            if (pipe) {
                pipe.setAttribute('stroke', 'url(#pipeNormal)');
                pipe.style.filter = 'drop-shadow(0 0 10px #14b8a6)';
            }
            const leakIndicator = criticalPipe.querySelector('.leak-indicator');
            if (leakIndicator) leakIndicator.remove();
        }

        // Update Industrial Zone to normal
        const industrialZone = document.querySelector('[data-zone="Industrial"]');
        if (industrialZone) {
            const rect = industrialZone.querySelector('rect');
            if (rect) {
                rect.setAttribute('fill', 'rgba(14,165,233,0.1)');
                rect.setAttribute('stroke', 'rgba(14,165,233,0.5)');
            }
            const text = industrialZone.querySelector('text');
            if (text) text.setAttribute('fill', '#64748b');
        }

        // Update alerts count with animation
        state.sensorData.alerts = Math.max(0, state.sensorData.alerts - 1);
        if (elements.alertsValue) {
            elements.alertsValue.style.transform = 'scale(1.5)';
            elements.alertsValue.style.color = '#22c55e';
            elements.alertsValue.textContent = state.sensorData.alerts;
            setTimeout(() => {
                elements.alertsValue.style.transform = 'scale(1)';
                elements.alertsValue.style.color = '';
            }, 500);
        }

        // Update prediction table - mark P-007 as repaired
        const tableRows = document.querySelectorAll('.prediction-table tbody tr');
        tableRows.forEach(row => {
            const pipeId = row.querySelector('.pipe-id');
            if (pipeId && pipeId.textContent === 'P-007') {
                row.classList.remove('critical');
                row.classList.add('normal');
                row.style.background = 'rgba(34, 197, 94, 0.1)';
                const priorityBadge = row.querySelector('.priority-badge');
                if (priorityBadge) {
                    priorityBadge.className = 'priority-badge normal';
                    priorityBadge.textContent = 'Repaired';
                }
                const probabilityBar = row.querySelector('.bar');
                if (probabilityBar) {
                    probabilityBar.style.width = '5%';
                    probabilityBar.className = 'bar normal';
                }
                const barValue = row.querySelector('.bar-value');
                if (barValue) barValue.textContent = '5%';
            }
        });

        // Reset alert tile
        if (alertTile) {
            alertTile.style.animation = '';
            alertTile.style.boxShadow = '';
            if (state.sensorData.alerts === 0) {
                alertTile.classList.remove('alert');
            }
        }

        // Update system status
        updateSystemStatus(state.sensorData.alerts > 0 ? 'warning' : 'healthy');

        btn.disabled = false;
        btn.style.background = '';
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <path d="M22 4L12 14.01l-3-3"/>
            </svg>
            Repair Complete!
        `;
        btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';

        showToast('success', 'Repair Successful!', 'P-007 has been repaired. Industrial Zone now operating normally.');

        // Reset button after delay
        setTimeout(() => {
            btn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/>
                </svg>
                Simulate Repair
            `;
            btn.style.background = '';
        }, 3000);
    }, 2500);
}

async function handleGenerateReport() {
    const btn = elements.generateReport;
    btn.classList.add('clicked');
    btn.disabled = true;
    btn.innerHTML = `
        <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20">
                <animate attributeName="stroke-dashoffset" values="60;0" dur="1s" repeatCount="indefinite"/>
            </circle>
        </svg>
        Fetching Data...
    `;
    btn.style.background = 'linear-gradient(135deg, #3b82f6, #2563eb)';

    showToast('info', 'Generating Report', 'Fetching real-time data from AI system...');

    try {
        // Fetch real-time data from APIs
        const pipesData = await api.getPipePredictions();

        // Alerts endpoint is optional — don't let it crash the report
        let alertsData = { alerts: [] };
        try {
            alertsData = await api.getActiveAlerts();
        } catch (e) {
            console.warn('Alerts endpoint not available, continuing without alerts');
        }

        const now = new Date();
        const pipes = pipesData.pipes || [];
        const alerts = alertsData.alerts || [];

        // Sort pipes by priority
        const criticalPipes = pipes.filter(p => p.priority === 'critical');
        const warningPipes = pipes.filter(p => p.priority === 'warning');
        const stablePipes = pipes.filter(p => p.priority === 'stable' || p.priority === 'normal');

        // Calculate network health score
        const avgProbability = pipes.reduce((sum, p) => sum + p.failure_probability, 0) / pipes.length;
        const healthScore = Math.round((1 - avgProbability / 100) * 100);

        // Generate pipe table rows
        const generatePipeRows = (pipeList, status) => {
            return pipeList.map(p => `
  [${status}] ${p.pipe_id} - ${p.location}
    • Age: ${p.age_years || 'N/A'} years | Material: ${p.material || 'Unknown'}
    • Failure Probability: ${(p.failure_probability || 0).toFixed(1)}%
    • Estimated Time to Burst: ${p.rul_text || 'N/A'}
    • AI Confidence: ${(p.ai_confidence || 0).toFixed(1)}%
    • Status: ${(p.status || 'unknown').toUpperCase()}
    • RECOMMENDATION: ${p.priority === 'critical' ? 'IMMEDIATE inspection and repair required' :
                    p.priority === 'warning' ? 'Schedule maintenance within 7 days' :
                        'Monitor during regular inspection cycles'
                }`).join('\n\n');
        };

        // Generate alerts section
        const alertsSection = alerts.length > 0 ? alerts.map(a =>
            `  • [${(a.status || 'WARNING').toUpperCase()}] ${a.sensor_id}: ${a.message}`
        ).join('\n') : '  No active alerts at the time of report generation.';

        const reportContent = `
================================================================================
           SMARTWATER AI - DELHI JAL BOARD INFRASTRUCTURE REPORT
================================================================================

Generated: ${now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
Report ID: DJB-RPT-${now.getTime()}
AI Model: ${pipesData.model_version || 'LSTM-v2.1'}
Data Timestamp: ${pipesData.timestamp || now.toISOString()}

================================================================================
                           EXECUTIVE SUMMARY
================================================================================

Network Health Score: ${healthScore}% ${healthScore >= 80 ? 'âœ“ GOOD' : healthScore >= 60 ? 'âš  MODERATE' : 'âœ— CRITICAL'}
Total Pipes Monitored: ${pipes.length}
Critical Issues: ${criticalPipes.length}
Warnings: ${warningPipes.length}
Stable: ${stablePipes.length}

Current Sensor Readings:
  • Average Network Pressure: ${(state.sensorData.pressure || 0).toFixed(2)} Bar
  • Total Flow Rate: ${(state.sensorData.flow || 0).toLocaleString()} L/h
  • Active Alerts: ${state.sensorData.alerts || 0}
  • AI Confidence: ${(state.sensorData.confidence || 0).toFixed(1)}%

================================================================================
                        ACTIVE ALERTS (${alerts.length})
================================================================================

${alertsSection}

================================================================================
                    CRITICAL INFRASTRUCTURE (${criticalPipes.length})
================================================================================
${criticalPipes.length > 0 ? generatePipeRows(criticalPipes, 'CRITICAL') : '  No critical pipes detected.'}

================================================================================
                      WARNING STATUS (${warningPipes.length})
================================================================================
${warningPipes.length > 0 ? generatePipeRows(warningPipes, 'WARNING') : '  No pipes in warning status.'}

================================================================================
                       STABLE PIPES (${stablePipes.length})
================================================================================
${stablePipes.length > 0 ? generatePipeRows(stablePipes, 'STABLE') : '  No stable pipes recorded.'}

================================================================================
                          AI RECOMMENDATIONS
================================================================================

Based on LSTM neural network analysis of historical pressure data:

${criticalPipes.length > 0 ? `1. URGENT: Deploy repair crews to ${criticalPipes.map(p => p.pipe_id).join(', ')} immediately` : '1. No urgent repairs required at this time'}
${warningPipes.length > 0 ? `2. Schedule preventive maintenance for ${warningPipes.map(p => p.pipe_id).join(', ')} within 7 days` : '2. All pipes within acceptable parameters'}
3. Increase monitoring frequency for zones with pipes >15 years old
4. Consider replacement planning for Cast Iron pipes approaching 25-year lifecycle
5. Maintain current pressure regulation settings (optimal range: 3.5-4.5 Bar)

================================================================================
                        PREDICTION METHODOLOGY
================================================================================

Failure Probability Calculation:
  â€¢ Base from sensor pressure deviation from optimal (4.0 Bar)
  â€¢ Material degradation factor (Cast Iron: 0.8, PVC: 0.9)
  â€¢ Age factor using exponential decay: (age / 25_years)Â²
  â€¢ LSTM model prediction confidence weighting

Remaining Useful Life (RUL) Formula:
  â€¢ RUL = 720 hours Ã— (1 - probability)Â² Ã— trend_factor
  â€¢ Trend factors: rising = 0.7, stable = 1.0, falling = 1.3

================================================================================
                    DATA SOURCES & INFRASTRUCTURE
================================================================================

â€¢ Water Treatment Plants: Wazirabad WTP, Chandrawal WTP, Haiderpur WTP
â€¢ Sensor Network: S-001 through S-010 (pressure transducers)
â€¢ Zones Covered: Rohini, Connaught Place Block, Mayur Vihar Phase-I
â€¢ Model Training Data: 2018 SCADA pressure readings, Delhi leakage records

================================================================================
              Generated by SmartWater AI System - Delhi Jal Board
                    Â© 2026 Urban Water Infrastructure AI
================================================================================
`;

        // Create and download the file
        const blob = new Blob([reportContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `DJB_SmartWater_Report_${now.toISOString().split('T')[0]}_${now.getHours()}${now.getMinutes()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        btn.disabled = false;
        btn.classList.remove('clicked');
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <path d="M22 4L12 14.01l-3-3"/>
            </svg>
            Download Complete!
        `;
        btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';

        showToast('success', 'Report Downloaded!', `Real-time report with ${pipes.length} pipes analyzed.`);

        // Reset button
        setTimeout(() => {
            btn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
                </svg>
                Generate Report
            `;
            btn.style.background = '';
        }, 3000);

    } catch (error) {
        console.error('Report generation failed:', error);

        btn.disabled = false;
        btn.classList.remove('clicked');
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 8v4M12 16h.01"/>
            </svg>
            Retry
        `;
        btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';

        showToast('error', 'Report Failed', 'Could not fetch data from API. Check server connection.');

        setTimeout(() => {
            btn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
                </svg>
                Generate Report
            `;
            btn.style.background = '';
        }, 3000);
    }
}

function handleSilenceAlarm() {
    const btn = elements.silenceAlarm;
    btn.classList.add('clicked');

    const alertTile = document.querySelector('.tile.alert');
    const pulseRings = document.querySelectorAll('.pulse-ring');

    // Toggle silence state
    if (btn.dataset.silenced === 'true') {
        // Enable alarms
        btn.dataset.silenced = 'false';
        btn.style.background = '';
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18.36 6.64A9 9 0 006.18 18.36"/>
                <path d="M1 1l22 22"/>
                <path d="M13 13a3 3 0 00-4.24-4.24"/>
                <path d="M9.75 4.45A8 8 0 0119 13"/>
            </svg>
            Silence Alarm
        `;

        // Restart pulse animations
        pulseRings.forEach(ring => {
            ring.style.animationPlayState = 'running';
            ring.style.opacity = '1';
        });

        if (alertTile) {
            alertTile.style.boxShadow = '';
        }

        showToast('success', 'Alarms Enabled', 'Audio alerts have been re-enabled.');
    } else {
        // Silence alarms
        btn.dataset.silenced = 'true';
        btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M15 17H9a6 6 0 01-6-6V5a2 2 0 012-2h14a2 2 0 012 2v6a6 6 0 01-6 6z"/>
                <path d="M12 17v4"/>
            </svg>
            Alarms Silenced
        `;

        // Pause pulse animations
        pulseRings.forEach(ring => {
            ring.style.animationPlayState = 'paused';
            ring.style.opacity = '0.3';
        });

        if (alertTile) {
            alertTile.style.boxShadow = 'none';
        }

        showToast('warning', 'Alarms Silenced', 'You will not receive audio alerts until re-enabled.');
    }

    setTimeout(() => btn.classList.remove('clicked'), 300);
}

// ===================================
// Toast Notifications
// ===================================

function showToast(type, title, message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>',
        warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
        info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>'
    };

    toast.innerHTML = `
        <div class="toast-icon">${icons[type]}</div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close">×</button>
    `;

    container.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Close button
    toast.querySelector('.toast-close').onclick = () => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    };

    // Auto remove
    setTimeout(() => {
        if (toast.parentNode) {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }
    }, 5000);
}

// ===================================
// Prediction Table Interactions
// ===================================

function initPredictionTable() {
    const tableRows = document.querySelectorAll('#predictionTableBody tr');
    tableRows.forEach(row => {
        row.addEventListener('click', () => {
            const pipeId = row.cells[0]?.textContent;
            const location = row.cells[1]?.textContent;
            const probability = row.cells[2]?.textContent;
            const timeToBurst = row.cells[3]?.textContent;

            showToast('info', `Pipe ${pipeId}`, `Location: ${location}\nFailure Risk: ${probability}\nTime to Burst: ${timeToBurst}`);
        });
    });
}

// ===================================
// Time Range Button Handler
// ===================================

function initTimeButtons() {
    const timeBtns = document.querySelectorAll('.time-btn');
    timeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            timeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const range = btn.dataset.range;
            updateChartForTimeRange(range);
        });
    });
}

// ===================================
// Help System
// ===================================

const helpContent = {
    tile: {
        pressure: {
            title: 'Network Pressure',
            content: '<p>Shows the <strong>average pressure</strong> across all sensors in the Delhi Jal Board network. Normal range is 3.5-4.5 Bar.</p><p>Values below 3.0 may indicate a leak; above 5.0 may cause pipe stress.</p>'
        },
        flow: {
            title: 'Flow Rate',
            content: '<p>Total water flowing through monitored pipes per hour. Calculated from WTP sensor data.</p><p>Sudden spikes may indicate compensating for a leak elsewhere in the network.</p>'
        },
        alerts: {
            title: 'Active Alerts',
            content: '<p>Number of pipes/zones currently requiring attention.</p><p>AI continuously monitors all sensors and triggers alerts when anomalous patterns are detected.</p>'
        },
        confidence: {
            title: 'AI Confidence',
            content: '<p>The LSTM neural network\'s confidence in its predictions.</p><p>Values above 90% indicate high-quality data and reliable predictions.</p>'
        }
    },
    chart: {
        pressure: {
            title: 'Pressure Time-Series',
            content: '<p><strong>Blue line</strong> = Historical readings</p><p><strong>Teal line</strong> = LSTM predicted values</p><p><strong>Shaded area</strong> = 95% confidence interval</p>'
        },
        anomaly: {
            title: 'Anomaly Detection',
            content: '<p><strong>Green dots</strong> = Normal readings</p><p><strong>Red dots</strong> = AI-detected anomalies using Isolation Forest algorithm</p>'
        }
    },
    network: {
        map: {
            title: 'Digital Twin Network',
            content: '<p>Real-time visualization of Delhi water distribution infrastructure.</p><p>Moving dots show water flow direction. Pipe colors indicate status.</p>'
        }
    },
    table: {
        predictions: {
            title: 'At-Risk Pipes',
            content: '<p>AI predictions for pipe failures based on sensor data and age.</p><p>Click any row for details. Data updates every minute from the backend API.</p>'
        }
    }
};

function initHelpSystem() {
    const guideBtn = document.getElementById('guideBtn');
    const guideModal = document.getElementById('guideModal');
    const guideClose = document.getElementById('guideClose');
    const helpTooltip = document.getElementById('helpTooltip');
    const helpTooltipClose = helpTooltip?.querySelector('.help-tooltip-close');

    // Guide button click
    if (guideBtn && guideModal) {
        guideBtn.addEventListener('click', () => {
            guideModal.classList.add('visible');
        });
    }

    // Guide modal close
    if (guideClose && guideModal) {
        guideClose.addEventListener('click', () => {
            guideModal.classList.remove('visible');
        });

        // Close on backdrop click
        guideModal.addEventListener('click', (e) => {
            if (e.target === guideModal) {
                guideModal.classList.remove('visible');
            }
        });
    }

    // Help tooltip close
    if (helpTooltipClose && helpTooltip) {
        helpTooltipClose.addEventListener('click', () => {
            helpTooltip.classList.remove('visible');
        });
    }

    // Add help icons to elements
    addHelpIcons();
}

function addHelpIcons() {
    // Add help trigger class and icons to tiles
    const tiles = document.querySelectorAll('.tile');
    tiles.forEach(tile => {
        tile.classList.add('help-trigger');

        // Determine tile type
        let tileType = 'pressure';
        if (tile.querySelector('.tile-icon.flow')) tileType = 'flow';
        else if (tile.querySelector('.tile-icon.alerts')) tileType = 'alerts';
        else if (tile.querySelector('.tile-icon.confidence')) tileType = 'confidence';

        const helpIcon = document.createElement('div');
        helpIcon.className = 'help-icon';
        helpIcon.dataset.helpType = 'tile';
        helpIcon.dataset.helpKey = tileType;
        tile.appendChild(helpIcon);

        helpIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            showHelpTooltip(e.target, 'tile', tileType);
        });
    });

    // Add help to charts
    const pressureChartCard = document.querySelector('.chart-card:has(#pressureChart)');
    if (pressureChartCard) {
        pressureChartCard.classList.add('help-trigger');
        const helpIcon = document.createElement('div');
        helpIcon.className = 'help-icon';
        helpIcon.dataset.helpType = 'chart';
        helpIcon.dataset.helpKey = 'pressure';
        pressureChartCard.appendChild(helpIcon);

        helpIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            showHelpTooltip(e.target, 'chart', 'pressure');
        });
    }

    const anomalyChartCard = document.querySelector('.chart-card:has(#anomalyChart)');
    if (anomalyChartCard) {
        anomalyChartCard.classList.add('help-trigger');
        const helpIcon = document.createElement('div');
        helpIcon.className = 'help-icon';
        helpIcon.dataset.helpType = 'chart';
        helpIcon.dataset.helpKey = 'anomaly';
        anomalyChartCard.appendChild(helpIcon);

        helpIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            showHelpTooltip(e.target, 'chart', 'anomaly');
        });
    }

    // Add help to network map
    const networkMap = document.querySelector('.network-map-svg');
    if (networkMap) {
        const mapContainer = networkMap.closest('.visual-panel') || networkMap.parentElement;
        if (mapContainer) {
            mapContainer.classList.add('help-trigger');
            const helpIcon = document.createElement('div');
            helpIcon.className = 'help-icon';
            helpIcon.dataset.helpType = 'network';
            helpIcon.dataset.helpKey = 'map';
            mapContainer.appendChild(helpIcon);

            helpIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                showHelpTooltip(e.target, 'network', 'map');
            });
        }
    }

    // Add help to prediction table
    const predictionTable = document.querySelector('.predictions-panel');
    if (predictionTable) {
        predictionTable.classList.add('help-trigger');
        const helpIcon = document.createElement('div');
        helpIcon.className = 'help-icon';
        helpIcon.dataset.helpType = 'table';
        helpIcon.dataset.helpKey = 'predictions';
        predictionTable.appendChild(helpIcon);

        helpIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            showHelpTooltip(e.target, 'table', 'predictions');
        });
    }
}

function showHelpTooltip(element, type, key) {
    const helpTooltip = document.getElementById('helpTooltip');
    const helpTitle = document.getElementById('helpTitle');
    const helpContentEl = document.getElementById('helpContent');

    if (!helpTooltip || !helpContent[type] || !helpContent[type][key]) return;

    const content = helpContent[type][key];
    helpTitle.textContent = content.title;
    helpContentEl.innerHTML = content.content;

    // Position tooltip near the element
    const rect = element.getBoundingClientRect();
    const tooltipWidth = 350;

    let left = rect.left + rect.width + 10;
    let top = rect.top;

    // Adjust if tooltip would go off screen
    if (left + tooltipWidth > window.innerWidth) {
        left = rect.left - tooltipWidth - 10;
    }
    if (top + 150 > window.innerHeight) {
        top = window.innerHeight - 160;
    }

    helpTooltip.style.left = `${Math.max(10, left)}px`;
    helpTooltip.style.top = `${Math.max(10, top)}px`;
    helpTooltip.classList.add('visible');
}

// (Duplicate initControlPanel / initPredictionTable stubs removed — originals at lines ~1034 and ~1639 are the real implementations)

// ===================================
// Deep Dive: Leak Event Timeline
// ===================================

async function fetchLeakTimeline() {
    let data;
    try {
        const response = await fetch(`${API_BASE_URL}/leaks`);
        if (!response.ok) throw new Error('Failed to fetch leaks');
        data = await response.json();
    } catch (err) {
        console.warn('[Fallback] Using demo leak data:', err.message);
        data = DEMO_DATA.leaks;
    }
    try {

        const container = document.getElementById('leakTimeline');
        if (!container) return;

        container.innerHTML = '';

        if (data.leaks && data.leaks.length > 0) {
            data.leaks.forEach((leak, i) => {
                const startDate = leak.start_time ? new Date(leak.start_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
                const duration = leak.duration_hours ? `${leak.duration_hours}h` : 'Ongoing';
                const ev = document.createElement('div');
                ev.className = 'timeline-event';
                ev.style.animationDelay = `${i * 0.1}s`;
                ev.innerHTML = `
                    <div class="timeline-dot ${leak.severity}">
                        <div class="timeline-dot-inner"></div>
                    </div>
                    <div class="timeline-card">
                        <div class="timeline-card-header">
                            <span class="timeline-pipe-id">Pipe ${leak.pipe_id}</span>
                            <span class="timeline-type-badge ${leak.leak_type}">${leak.leak_type}</span>
                        </div>
                        <div class="timeline-card-body">
                            <div>
                                <span class="timeline-detail-label">Start Date</span>
                                <span class="timeline-detail-value">${startDate}</span>
                            </div>
                            <div>
                                <span class="timeline-detail-label">Duration</span>
                                <span class="timeline-detail-value">${duration}</span>
                            </div>
                            <div>
                                <span class="timeline-detail-label">Leak Area</span>
                                <span class="timeline-detail-value">${leak.leak_area ? leak.leak_area.toFixed(4) + ' m²' : '—'}</span>
                            </div>
                        </div>
                    </div>
                `;
                container.appendChild(ev);
            });

            // Update summary stats
            const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
            el('totalLeaks', data.total_leaks);
            el('burstLeaks', data.leaks.filter(l => l.leak_type === 'burst').length);
            el('bgLeaks', data.leaks.filter(l => l.leak_type === 'background').length);
            el('resolvedLeaks', data.resolved_leaks);
        }
        console.log(`[Deep Dive] Leak timeline loaded: ${data.total_leaks} events`);
    } catch (renderErr) {
        console.error('Failed to render leak timeline:', renderErr);
    }
}

// ===================================
// Deep Dive: Sensor Deep Dive
// ===================================

async function fetchSensorDeepDive() {
    let data;
    try {
        const response = await fetch(`${API_BASE_URL}/stream/current`);
        if (!response.ok) throw new Error('Failed to fetch sensor data');
        data = await response.json();
    } catch (err) {
        console.warn('[Fallback] Using demo sensor data:', err.message);
        data = DEMO_DATA.sensorReadings;
    }
    try {

        const container = document.getElementById('sensorDeepDive');
        if (!container || !data.readings) return;

        const sensorNodes = {
            'S-001': 'n1', 'S-002': 'n4', 'S-003': 'n31',
            'S-004': 'n54', 'S-005': 'n163', 'S-006': 'n288'
        };
        const zoneNames = {
            'S-001': 'WTP Outlet', 'S-002': 'North Residential',
            'S-003': 'Central Junction', 'S-004': 'South Branch',
            'S-005': 'Industrial Zone', 'S-006': 'Commercial Zone'
        };

        container.innerHTML = '';

        data.readings.forEach(reading => {
            const node = sensorNodes[reading.sensor_id] || '—';
            const zone = zoneNames[reading.sensor_id] || 'Unknown';
            const pressure = reading.pressure || 0;
            const flow = reading.flow_rate || 0;
            const isAnomaly = reading.is_anomaly;

            // Pressure bar percentage (assume max ~5 Bar)
            const pressurePct = Math.min(100, (pressure / 5) * 100);
            let barClass = 'normal';
            if (pressure < 2.5) barClass = 'critical';
            else if (pressure < 3.5) barClass = 'warning';

            let statusClass = 'normal';
            let statusText = 'NORMAL';
            if (isAnomaly) { statusClass = 'anomaly'; statusText = 'ANOMALY'; }
            else if (pressure < 3.0) { statusClass = 'warning'; statusText = 'LOW PRESSURE'; }

            const card = document.createElement('div');
            card.className = 'sensor-dive-card';
            card.innerHTML = `
                <div class="sensor-dive-header">
                    <span class="sensor-dive-id">${reading.sensor_id}</span>
                    <span class="sensor-dive-node">Node ${node} • ${zone}</span>
                </div>
                <div class="sensor-dive-metrics">
                    <div class="sensor-metric">
                        <span class="sensor-metric-value">${pressure.toFixed(2)}</span>
                        <span class="sensor-metric-label">Pressure (Bar)</span>
                    </div>
                    <div class="sensor-metric">
                        <span class="sensor-metric-value">${flow.toFixed(0)}</span>
                        <span class="sensor-metric-label">Flow (L/h)</span>
                    </div>
                </div>
                <div class="sensor-bar-container">
                    <div class="sensor-bar ${barClass}" style="width: ${pressurePct}%"></div>
                </div>
                <span class="sensor-status-tag ${statusClass}">${statusText}</span>
            `;
            container.appendChild(card);
        });

        console.log(`[Deep Dive] Sensor deep dive loaded: ${data.readings.length} sensors`);
    } catch (renderErr) {
        console.error('Failed to render sensor deep dive:', renderErr);
    }
}

// ===================================
// Deep Dive: Water Loss & Financial Impact
// ===================================

async function fetchWaterLossAnalytics() {
    let data;
    try {
        const response = await fetch(`${API_BASE_URL}/water-loss`);
        if (!response.ok) throw new Error('Failed to fetch water loss');
        data = await response.json();
    } catch (err) {
        console.warn('[Fallback] Using demo water loss data:', err.message);
        data = DEMO_DATA.waterLoss;
    }
    try {

        const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };

        // NRW Gauge
        const nrwPercent = data.water_loss?.nrw_percent || 0;
        const nrwArc = document.getElementById('nrwArc');
        if (nrwArc) {
            const maxOffset = 251;
            const offset = maxOffset - (maxOffset * (nrwPercent / 100));
            setTimeout(() => { nrwArc.setAttribute('stroke-dashoffset', offset); }, 300);
        }
        el('nrwValue', nrwPercent.toFixed(1) + '%');

        // Water loss stats
        const formatLiters = (l) => {
            if (l >= 1000000) return (l / 1000000).toFixed(1) + 'M L';
            if (l >= 1000) return (l / 1000).toFixed(1) + 'K L';
            return l.toFixed(0) + ' L';
        };
        el('dailySupply', formatLiters(data.water_loss?.daily_supply_liters || 0));
        el('dailyLoss', formatLiters(data.water_loss?.daily_loss_liters || 0));
        el('monthlyLoss', formatLiters(data.water_loss?.monthly_loss_liters || 0));

        // Financial impact  
        const formatINR = (amt) => {
            if (amt >= 10000000) return '₹' + (amt / 10000000).toFixed(2) + ' Cr';
            if (amt >= 100000) return '₹' + (amt / 100000).toFixed(2) + ' Lakhs';
            if (amt >= 1000) return '₹' + (amt / 1000).toFixed(1) + 'K';
            return '₹' + amt.toFixed(0);
        };
        el('monthlyCost', formatINR(data.financial_impact?.monthly_cost || 0));
        el('annualCost', formatINR(data.financial_impact?.annual_cost || 0));

        // Recommendations
        const recList = document.getElementById('recommendationsList');
        if (recList && data.recommendations) {
            recList.innerHTML = '';
            data.recommendations.forEach(rec => {
                const item = document.createElement('div');
                item.className = `recommendation-item ${rec.priority}`;
                item.innerHTML = `
                    <span>${rec.action}</span>
                    <span class="recommendation-savings">-${rec.savings_percent}%</span>
                `;
                recList.appendChild(item);
            });
        }

        // Pipe Infrastructure
        await renderPipeAnalysis(data.infrastructure);

        console.log(`[Deep Dive] Water loss analytics loaded: NRW ${nrwPercent}%`);
    } catch (renderErr) {
        console.error('Failed to render water loss analytics:', renderErr);
    }
}

// ===================================
// Deep Dive: Pipe Infrastructure Analysis  
// ===================================

async function renderPipeAnalysis(infrastructure) {
    if (!infrastructure) return;

    // Material donut chart
    const canvas = document.getElementById('materialCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const colors = { 'Cast Iron': '#ef4444', 'Ductile Iron': '#0ea5e9', 'HDPE': '#22c55e' };
        const materials = infrastructure.materials || {};
        const total = Object.values(materials).reduce((a, b) => a + b, 0);

        const cx = 100, cy = 100, r = 70, inner = 45;
        let startAngle = -Math.PI / 2;

        ctx.clearRect(0, 0, 200, 200);
        Object.entries(materials).forEach(([name, count]) => {
            const sliceAngle = (count / total) * 2 * Math.PI;
            ctx.beginPath();
            ctx.arc(cx, cy, r, startAngle, startAngle + sliceAngle);
            ctx.arc(cx, cy, inner, startAngle + sliceAngle, startAngle, true);
            ctx.closePath();
            ctx.fillStyle = colors[name] || '#64748b';
            ctx.fill();
            startAngle += sliceAngle;
        });

        // Center text
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 20px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(total, cx, cy + 3);
        ctx.fillStyle = '#64748b';
        ctx.font = '10px Inter';
        ctx.fillText('PIPES', cx, cy + 18);

        // Legend
        const legend = document.getElementById('materialLegend');
        if (legend) {
            legend.innerHTML = '';
            Object.entries(materials).forEach(([name, count]) => {
                legend.innerHTML += `<div class="material-legend-item">
                    <span class="material-color-dot" style="background:${colors[name] || '#64748b'}"></span>
                    ${name}: ${count} pipes
                </div>`;
            });
        }
    }

    // Age bars
    const ageBars = document.getElementById('ageBars');
    if (ageBars && infrastructure.age_distribution) {
        const total = Object.values(infrastructure.age_distribution).reduce((a, b) => a + b, 0);
        const ageColors = { '0-10': '#22c55e', '10-15': '#0ea5e9', '15-20': '#eab308', '20+': '#ef4444' };
        ageBars.innerHTML = '';
        Object.entries(infrastructure.age_distribution).forEach(([range, count]) => {
            const pct = total > 0 ? (count / total) * 100 : 0;
            ageBars.innerHTML += `<div class="age-bar-item">
                <div class="age-bar-label">
                    <span>${range} years</span>
                    <span>${count} pipes</span>
                </div>
                <div class="age-bar-track">
                    <div class="age-bar-fill" style="width:${pct}%;background:${ageColors[range] || '#64748b'}"></div>
                </div>
            </div>`;
        });
    }

    // Condition indicators
    const condInd = document.getElementById('conditionIndicators');
    if (condInd && infrastructure.condition_summary) {
        condInd.innerHTML = '';
        Object.entries(infrastructure.condition_summary).forEach(([cond, count]) => {
            condInd.innerHTML += `<div class="condition-item ${cond}">
                <span class="condition-count">${count}</span>
                <span class="condition-label">${cond}</span>
            </div>`;
        });
    }

    // Pipe details table
    const tbody = document.getElementById('pipeDetailsBody');
    if (tbody && infrastructure.pipes) {
        tbody.innerHTML = '';
        Object.entries(infrastructure.pipes).forEach(([id, info]) => {
            tbody.innerHTML += `<tr>
                <td style="font-weight:600;color:#14b8a6">${id}</td>
                <td>${info.material}</td>
                <td>${info.age} yrs</td>
                <td><span class="condition-badge ${info.condition}">${info.condition}</span></td>
            </tr>`;
        });
    }
}

// ===================================
// Deep Dive: AI Model Performance
// ===================================

async function fetchModelInfo() {
    let data;
    try {
        const response = await fetch(`${API_BASE_URL}/model-info`);
        if (!response.ok) throw new Error('Failed to fetch model info');
        data = await response.json();
    } catch (err) {
        console.warn('[Fallback] Using demo model info:', err.message);
        data = DEMO_DATA.modelInfo;
    }
    try {

        const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };

        // Status badge
        const badge = document.getElementById('modelStatusBadge');
        if (badge) badge.textContent = data.model_trained ? 'Trained & Active' : 'Simulated Mode';

        // Overview stats
        el('modelType', data.model_type || '—');
        el('modelVersion', data.model_version || '—');
        el('modelSize', data.model_size_mb ? data.model_size_mb + ' MB' : '—');
        el('modelParams', data.architecture?.total_params || '—');

        // Accuracy rings
        const trainAcc = data.performance?.training_accuracy;
        const valAcc = data.performance?.validation_accuracy;

        if (trainAcc) {
            const ring = document.getElementById('trainAccRing');
            const text = document.getElementById('trainAccText');
            if (ring) {
                const offset = 314 - (314 * trainAcc);
                setTimeout(() => ring.setAttribute('stroke-dashoffset', offset), 500);
            }
            if (text) text.textContent = (trainAcc * 100).toFixed(0) + '%';
        }

        if (valAcc) {
            const ring = document.getElementById('valAccRing');
            const text = document.getElementById('valAccText');
            if (ring) {
                const offset = 314 - (314 * valAcc);
                setTimeout(() => ring.setAttribute('stroke-dashoffset', offset), 700);
            }
            if (text) text.textContent = (valAcc * 100).toFixed(0) + '%';
        }

        // Architecture layers
        const archContainer = document.getElementById('architectureLayers');
        if (archContainer && data.architecture?.layers) {
            archContainer.innerHTML = '';
            data.architecture.layers.forEach((layer, idx) => {
                let info = '';
                if (layer.units) info += `${layer.units} units`;
                if (layer.rate) info += `rate: ${layer.rate}`;
                if (layer.activation) info += info ? ` • ${layer.activation}` : layer.activation;

                archContainer.innerHTML += `<div class="arch-layer ${layer.type}" style="animation-delay:${idx * 0.05}s">
                    <span class="arch-layer-name">${layer.name}</span>
                    <span class="arch-layer-info">${info || layer.type}</span>
                </div>`;
            });
        }

        // Training data stats
        const trainingStats = document.getElementById('trainingDataStats');
        if (trainingStats && data.training_data) {
            const td = data.training_data;
            trainingStats.innerHTML = `
                <div class="training-stat"><span class="training-stat-value">${td.sensors}</span><span class="training-stat-label">Sensors</span></div>
                <div class="training-stat"><span class="training-stat-value">${td.timesteps}</span><span class="training-stat-label">Timesteps</span></div>
                <div class="training-stat"><span class="training-stat-value">${td.sequence_length}</span><span class="training-stat-label">Seq Length</span></div>
                <div class="training-stat"><span class="training-stat-value">×${td.augmentation_factor}</span><span class="training-stat-label">Augmented</span></div>
                <div class="training-stat"><span class="training-stat-value">${data.performance?.epochs_trained || 0}</span><span class="training-stat-label">Epochs</span></div>
                <div class="training-stat"><span class="training-stat-value">${data.performance?.batch_size || 0}</span><span class="training-stat-label">Batch Size</span></div>
            `;
        }

        console.log(`[Deep Dive] Model info loaded: ${data.model_type}, trained: ${data.model_trained}`);
    } catch (renderErr) {
        console.error('Failed to render model info:', renderErr);
    }
}

// ===================================
// Last Refreshed Timestamp
// ===================================

function updateLastRefreshed() {
    const el = document.getElementById('lastRefreshed');
    if (el) {
        const now = new Date();
        el.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
}

// ===================================
// AquaBot — AI Chat Agent
// ===================================

const AQUABOT_KNOWLEDGE = [
    {
        keywords: ['built', 'made', 'create', 'develop', 'tech', 'stack', 'technology', 'framework', 'how'],
        answer: `Great question! This dashboard was built entirely from scratch using a modern full-stack approach — no templates, no boilerplate, every line hand-written.\n\n🎨 **Frontend (Client-Side):**\nThe entire UI is built with pure HTML5, CSS3, and vanilla JavaScript — deliberately avoiding heavy frameworks like React or Angular to keep the bundle size minimal and loading speed fast. The HTML uses semantic elements with over 1000 lines of structured markup. The CSS uses a custom design system with CSS custom properties (variables) for consistent theming, and employs glassmorphism effects using backdrop-filter: blur(12px). JavaScript handles all data fetching, DOM manipulation, chart rendering via Canvas API, and real-time updates through polling.\n\n⚙️ **Backend (Server-Side):**\nThe server runs on Python's FastAPI framework — chosen for its async support, automatic OpenAPI documentation, and high performance. Data processing uses pandas for CSV/time-series manipulation and NumPy for numerical computations. The API serves 10+ RESTful endpoints covering sensor streams, predictions, leak events, water loss analytics, and model information.\n\n🧠 **AI/ML Engine:**\nThe prediction engine uses TensorFlow 2.x with Keras to build and run an LSTM neural network. The model was trained on real sensor data sequences (24-hour sliding windows) to detect pressure anomalies and predict pipe failures. It outputs failure probabilities and remaining useful life estimates.\n\n📊 **Data Layer:**\nAll data comes from the BattLeDIM L-Town water distribution dataset — a real-world competition benchmark with actual SCADA sensor readings, documented leak events, and network topology.\n\n🗺️ **Visualization:**\nThe network map is a custom SVG with interactive pipe groups, sensor nodes, and junction points. Charts use the HTML5 Canvas API for pressure analytics. Donut charts and gauge visualizations are rendered with SVG path calculations.\n\nThe entire application runs locally — no cloud dependencies, no external APIs — making it suitable for secure infrastructure environments.`
    },
    {
        keywords: ['lstm', 'model', 'ai', 'neural', 'network', 'machine', 'learning', 'predict', 'deep learning', 'architecture'],
        answer: `The AI engine powering SmartWater is an **LSTM (Long Short-Term Memory)** neural network — a specialized type of Recurrent Neural Network (RNN) designed specifically for time-series data and sequential patterns.\n\n🧠 **Why LSTM?**\nUnlike traditional neural networks, LSTMs have a "memory cell" that can retain information over long sequences. This is critical for water pressure data because a pipe failure often shows gradual pressure degradation over hours or days before the actual burst. Standard models would miss these long-term dependencies, but LSTMs excel at them.\n\n🏗️ **Architecture (Layer by Layer):**\n• **Input Layer** — 64 units, receives 24-hour pressure/flow sequences\n• **LSTM Layer 1** — 128 units with tanh activation, captures short-to-medium temporal patterns\n• **Dropout Layer** — 20% dropout rate to prevent overfitting during training\n• **LSTM Layer 2** — 64 units with tanh activation, captures longer-term degradation trends\n• **Dense Output Layer** — 1 unit with sigmoid activation, outputs a probability between 0 and 1\n\nThe sigmoid output represents the **failure probability** — values above 0.7 trigger critical alerts, 0.4-0.7 trigger warnings, and below 0.4 is considered normal.\n\n📈 **Training Details:**\n• Training accuracy: **96.5%** (on seen data)\n• Validation accuracy: **94.7%** (on unseen data)\n• Total parameters: ~85,000 trainable weights\n• Trained for 50 epochs with Adam optimizer\n• Batch size: 32 sequences per training step\n• Learning rate: adaptive via Adam\n• Data augmentation: 2x factor (noise injection + time shifting)\n\n📐 **How Predictions Work:**\nEvery 60 seconds, the system takes the last 24 hours of sensor readings (pressure + flow), normalizes them, feeds them through the LSTM, and gets back a failure probability for each pipe. This is combined with pipe age and material data to calculate a Remaining Useful Life (RUL) estimate.\n\nThe ~2% gap between training and validation accuracy shows the model generalizes well without overfitting — it's learning real patterns, not memorizing noise.`
    },
    {
        keywords: ['data', 'dataset', 'battledim', 'ltown', 'l-town', 'source', 'where', 'real'],
        answer: `All data in this dashboard comes from the **BattLeDIM** dataset — one of the most respected benchmarks in water distribution research.\n\n📋 **What is BattLeDIM?**\nBattLeDIM stands for "Battle of the Leakage Detection and Isolation Methods." It's an international competition organized by water engineering researchers where teams compete to detect and locate leaks in a virtual water distribution network using the provided sensor data. The dataset provides realistic SCADA (Supervisory Control and Data Acquisition) sensor readings that mirror real-world water utility operations.\n\n📍 **The L-Town Network:**\nL-Town is a simulated but realistic water distribution model representing a small European town. It contains:\n• **782 demand junctions** — points where water is consumed by households and businesses\n• **909 pipes** — connecting junctions with varying diameters, materials, and ages\n• **1 Water Treatment Plant (WTP)** — the main source of treated water\n• **2 Storage Tanks** — for balancing supply and demand throughout the day\n• **6 SCADA Sensors** — strategically placed pressure and flow monitoring points\n• **3 Distinct Pressure Zones** — with different elevation profiles and demand patterns\n\n📅 **Data Coverage:**\n• Full year of sensor data (Year 1) at 5-minute intervals\n• That's approximately 105,120 readings per sensor per year\n• Total of ~630,000+ individual measurements across all 6 sensors\n• Timestamps, pressure values (Bar), and flow rates (L/h)\n\n📊 **Leak Ground Truth:**\nThe dataset includes a ground truth file (Leakages_Year1.csv) documenting every actual leak that occurred, including:\n• Pipe ID where the leak happened\n• Start time and end time\n• Leak type (burst vs. background)\n• Leak area (severity indicator in m²)\n• Duration in hours\n\nThis ground truth is essential for validating our AI model — we can measure how many leaks it correctly identifies and how early it detects them compared to the actual occurrence.\n\n🌍 **Why This Matters:**\nUnlike synthetic or randomly generated data, BattLeDIM provides physically realistic sensor patterns that follow hydraulic laws, diurnal demand cycles, and realistic failure modes. This means our AI is validated against data that behaves like a real water network.`
    },
    {
        keywords: ['sensor', 'sensors', 'pressure', 'flow', 'reading', 'monitor', 'scada'],
        answer: `The dashboard monitors **6 real SCADA sensors** strategically placed across the L-Town water distribution network. Here's everything about them:\n\n📡 **What is SCADA?**\nSCADA (Supervisory Control And Data Acquisition) is the industrial monitoring system used by water utilities worldwide. These sensors continuously measure hydraulic parameters and transmit readings to a central control room. Our dashboard simulates this SCADA interface.\n\n🔵 **Sensor Locations & Roles:**\n\n• **S-001** (Pipe p1) — Located near the Water Treatment Plant outlet. This is the most upstream sensor and monitors the system's source pressure and flow. It's the reference point for the entire network.\n\n• **S-002** (Pipe p636) — Southern residential zone. Monitors a key distribution main serving residential areas. Flow patterns here show clear diurnal cycles (peaks in morning and evening).\n\n• **S-003** (Pipe p31) — Western distribution main. Covers a major pipeline that serves the western half of the network. Critical for detecting transmission main failures.\n\n• **S-004** (Pipe p458) — Central junction area. Located at a key branching point where multiple pipes converge. Pressure readings here are sensitive to changes anywhere in the network.\n\n• **S-005** (Pipe p163) — Eastern high-demand area. Serves an area with higher consumer density. This sensor frequently shows lower pressures during peak demand periods.\n\n• **S-006** (Pipe p288) — Northern industrial zone. Monitors the northern section with mixed residential and industrial demand. Industrial demand creates more irregular flow patterns.\n\n📊 **What Each Sensor Measures:**\n• **Pressure** — measured in Bar (1 Bar ≈ 14.5 PSI). Normal range: 3.0-5.5 Bar. Below 2.0 indicates a potential leak or demand surge.\n• **Flow Rate** — measured in Liters per hour (L/h). Tracks how much water is flowing through the pipe at each point.\n\n⏱️ **Update Frequency:**\nThe dashboard polls sensor data every 10 seconds from the backend API, which reads from the BattLeDIM dataset with time-shifted offsets to simulate real-time streaming.\n\n🔴 **Anomaly Detection:**\nWhen pressure drops below a critical threshold or shows an abnormal pattern, the sensor is flagged as critical (is_critical: true), the tile turns red, and pulse animations activate.\n\n💡 Want to see live readings right now? Ask me "what are the current sensor readings?" and I'll fetch them from the API!`
    },
    {
        keywords: ['nrw', 'non-revenue', 'water loss', 'financial', 'cost', 'money', 'revenue', 'loss'],
        answer: `**NRW (Non-Revenue Water)** is one of the biggest challenges facing water utilities worldwide, and it's at the heart of what SmartWater AI aims to solve.\n\n💧 **What is NRW?**\nNon-Revenue Water is the difference between the amount of water put into the distribution system and the amount that is billed to consumers. In simple terms — it's water that's produced and treated but never generates any revenue for the utility. It's literally money flowing down the drain.\n\n📊 **The Three Components of NRW:**\n\n1️⃣ **Physical Losses (Real Losses)** — Water lost through leaks, pipe bursts, and overflows from storage tanks. This is the biggest component and what our AI targets.\n\n2️⃣ **Commercial Losses (Apparent Losses)** — Water consumed but not paid for. This includes illegal connections (water theft), metering inaccuracies, and billing errors.\n\n3️⃣ **Unbilled Authorized Consumption** — Water used legitimately but not billed, such as firefighting, flushing mains, and public fountains.\n\n🌍 **Global Context:**\n• World average NRW: ~30%\n• Delhi Jal Board (India): **40-50%** — one of the highest in the world!\n• Singapore (best practice): ~5%\n• Tokyo: ~3%\n• London: ~24%\n\n📊 **Our L-Town Network Analysis:**\nThe L-Town system shows ~18-25% NRW depending on current pressure conditions and active leaks. This is calculated using:\n• Base NRW: 18.5% (inherent infrastructure losses)\n• Pressure loss factor: Higher NRW at lower pressures (indicates active leaks)\n• Leak factor: Each critical sensor adds ~3.2% to NRW estimate\n\n💰 **Financial Impact for Our Network:**\n• Daily supply: **12.5 MLD** (Million Liters per Day)\n• Blended tariff: **₹18/kL** (includes domestic ₹5-20, commercial ₹20-50, sewage cess)\n• At ~20% NRW: Daily loss = 2.5 million liters\n• Monthly cost: **₹13-15 Lakhs** wasted\n• Annual cost: **₹1.5-1.8 Crores** lost to water that never reaches consumers\n\n🎯 **How SmartWater AI Helps:**\nOur LSTM model detects pressure anomalies that indicate leaks early — potentially days or weeks before they become visible bursts. Even a 5% reduction in NRW through early detection could save ₹40-50 Lakhs annually for a network this size. For Delhi's entire network, the savings would be in hundreds of crores.\n\n📈 The Water Loss & Financial Impact section on the dashboard visualizes all of this with a real-time NRW gauge, cost breakdowns, and prioritized recommendations for reducing losses.`
    },
    {
        keywords: ['pipe', 'pipes', 'infrastructure', 'age', 'material', 'cast iron', 'ductile', 'hdpe', 'rul', 'remaining', 'life'],
        answer: `The L-Town water network's pipe infrastructure is at the core of our monitoring system. Here's a comprehensive breakdown:\n\n🔧 **The 6 Monitored Pipes:**\n\n🔴 **Critical Condition:**\n• **p163** — Cast Iron, 22 years old, POOR condition\n  Located in the eastern high-demand zone. Shows consistent pressure degradation. The AI predicts this is the most likely pipe to fail next.\n• **p288** — Cast Iron, 20 years old, POOR condition\n  Northern industrial zone. The irregular industrial demand patterns accelerate wear on this aging pipe.\n\n🟡 **Warning Condition:**\n• **p458** — Cast Iron, 18 years old, FAIR condition\n  Central junction area. While still functional, the pressure readings show early signs of wall thinning.\n• **p31** — Ductile Iron, 15 years old, FAIR condition\n  Western distribution main. Ductile Iron is more resilient than Cast Iron, but at 15 years it needs monitoring.\n\n🟢 **Normal Condition:**\n• **p636** — HDPE (High-Density Polyethylene), 12 years old, GOOD condition\n  Southern residential zone. HDPE is the most modern and durable material — resistant to corrosion and flexible.\n• **p1** — Ductile Iron, 8 years old, GOOD condition\n  Near the WTP. Youngest pipe in the monitored set, showing stable pressure patterns.\n\n📊 **Material Analysis:**\n• **Cast Iron** (3 pipes) — Oldest technology. Prone to corrosion, tuberculation (internal rust buildup), and brittle fracture. Average expected life: 50-80 years, but in Indian conditions with soil corrosion, often fails at 20-30 years.\n• **Ductile Iron** (2 pipes) — Improved version of Cast Iron. More flexible, better tensile strength. Expected life: 80-100 years.\n• **HDPE** (1 pipe) — Modern plastic pipe. Corrosion-resistant, flexible, lightweight. Expected life: 50-100+ years. Preferred for new installations.\n\n⏳ **RUL (Remaining Useful Life):**\nThe LSTM model calculates RUL by analyzing the rate of pressure degradation over time. It considers:\n• Current pressure trend (rising, stable, or declining)\n• Pipe material and age\n• Historical failure patterns from the BattLeDIM dataset\n• Number of anomaly events detected\n\nRUL is displayed in the prediction table as months or years — critical pipes may show "3-6 months" while healthy pipes show "8+ years."\n\n🎯 **Recommendations:**\nThe system prioritizes pipe replacement/repair based on failure probability, financial impact, and operational criticality. The top recommendation is always to address the highest-risk pipe first.`
    },
    {
        keywords: ['leak', 'leaks', 'burst', 'detection', 'timeline', 'event'],
        answer: `Leak detection is the primary mission of SmartWater AI. Here's a deep dive into how it works:\n\n🔍 **How Leak Detection Works:**\nThe system uses a multi-layered approach:\n\n**Layer 1 — Threshold Monitoring:**\nBasic pressure floor checks. If any sensor drops below 2.0 Bar, an immediate alert triggers. This catches catastrophic failures.\n\n**Layer 2 — LSTM Pattern Recognition:**\nThe neural network compares the current 24-hour pressure pattern against learned "normal" patterns. Deviations that match known leak signatures (gradual pressure decay, nighttime flow increases) are flagged as potential leaks.\n\n**Layer 3 — Cross-Sensor Correlation:**\nLeaks create pressure waves that propagate through the network. By analyzing how pressure changes correlate across multiple sensors, the system can estimate the approximate location of a leak.\n\n📋 **Types of Leaks:**\n\n💥 **Burst Leaks:**\n• Sudden, catastrophic pipe failures\n• Cause rapid pressure drops (sometimes within minutes)\n• Usually visible at the surface as water gushing\n• Easier to detect but cause maximum damage\n• Often caused by: ground movement, traffic loading, water hammer, frost\n\n💧 **Background Leaks:**\n• Small, persistent seepage through pipe joints or hairline cracks\n• May persist for months or even years undetected\n• Cause slow, gradual pressure loss\n• Harder to detect but cumulatively cause more total water loss\n• Often caused by: corrosion, joint degradation, manufacturing defects\n\n📅 **Leak Event Timeline:**\nThe dashboard's Leak Event Timeline section displays every documented leak from the BattLeDIM Year 1 dataset, showing:\n• Exact pipe ID where the leak occurred\n• Start time and duration\n• Severity classification (low/medium/high/critical)\n• Leak type (burst vs background)\n• Estimated leak area in m²\n\nThis historical data was crucial for training our LSTM — the model learned what pressure patterns look like in the hours and days *leading up to* each documented leak.\n\n⏰ **Early Warning:**\nThe ultimate goal is to detect leaks **before** they become emergencies. Our model can identify suspicious pressure trends 12-72 hours before a burst leak occurs, giving maintenance teams time to respond proactively rather than reactively.\n\n💡 Ask me "how many leaks?" and I'll fetch the real-time count from the API!`
    },
    {
        keywords: ['glassmorphism', 'design', 'look', 'style', 'css', 'ui', 'interface', 'dark', 'theme'],
        answer: `The dashboard uses a **Modern Glassmorphism Industrial** design language — carefully crafted to feel premium, professional, and suitable for critical infrastructure monitoring.\n\n🎨 **Color System:**\n• **Primary Background:** Deep Navy (#0a192f) — creates depth and reduces eye strain for 24/7 monitoring\n• **Secondary Background:** Navy Medium (#112240) — for card surfaces\n• **Primary Accent:** Teal (#14b8a6) — used for CTAs, highlights, and active states\n• **Secondary Accent:** Cyan (#0ea5e9) — for secondary highlights and data visualization\n• **Status Colors:** Blue (normal), Yellow (warning), Red (critical), Green (success)\n• **Text Hierarchy:** Slate-100 for headings → Slate-400 for body text → Slate-500 for labels\n\n✨ **Glassmorphism Effect:**\nThe signature glass effect is achieved through:\n• Semi-transparent backgrounds: rgba(17, 34, 64, 0.7)\n• Backdrop blur: backdrop-filter: blur(12px)\n• Subtle border glow: 1px solid rgba(100, 116, 139, 0.2)\n• Layered shadows for depth perception\n\n🎭 **Animations & Micro-interactions:**\n• Shimmer effects on deep-dive section headers (CSS-only gradient animation)\n• Pulse rings on critical alert tiles\n• Hover lift on sensor cards (translateY(-4px))\n• Smooth typing indicator in AquaBot (bouncing dots)\n• Slide-in toast notifications\n• Spring-physics on chat panel open (cubic-bezier)\n\n📐 **Layout System:**\n• CSS Grid for major sections (sensor tiles: 4-column, analytics: 1.5fr 1fr)\n• Flexbox for component internals\n• max-width: 1600px container for readability on ultrawide monitors\n• Responsive breakpoints at 1200px, 992px, 768px, and 480px\n\n🖋️ **Typography:**\nInter font family from Google Fonts — chosen for its excellent readability at small sizes on screens. Font weights range from 400 (body) to 700 (headings).\n\nThe entire stylesheet is ~3000+ lines of hand-written CSS with no preprocessor or utility framework.`
    },
    {
        keywords: ['digital twin', 'network map', 'svg', 'map', 'twin', 'visualization'],
        answer: `The **Digital Twin** is one of the dashboard's showcase features — an interactive SVG visualization that mirrors the real L-Town water distribution network.\n\n📐 **What is a Digital Twin?**\nIn industrial IoT, a Digital Twin is a virtual replica of a physical system. Our digital twin represents the L-Town water network as an interactive map where every pipe, sensor, and junction is visualized and updated in real-time based on live data.\n\n🗺️ **Components of the Network Map:**\n\n• **Pipes** — Rendered as SVG path elements with dynamic stroke colors:\n  - Blue (#0ea5e9) = Normal operation\n  - Yellow (#eab308) = Warning — elevated failure risk\n  - Red (#ef4444) = Critical — immediate attention needed\n  Colors update automatically every 60 seconds based on AI predictions.\n\n• **Sensors** — Pulsing circles at 6 strategic locations. Each shows its sensor ID and has hover tooltips displaying real-time pressure and flow values.\n\n• **Junctions** — Connection nodes where pipes meet. Hover to see junction pressure.\n\n• **Water Treatment Plant** — The source node at the top of the network, shown as a larger distinct icon.\n\n• **Storage Tanks** — Tank nodes that show fill level indicators.\n\n🎨 **Interactive Features:**\n• Hover over any pipe → stroke width increases + glow filter activates\n• Hover over sensors/junctions → tooltip appears with live data\n• Click a pipe → detailed status panel slides in\n• SVG filter (feGaussianBlur + feComposite) creates the glow effect\n\n💡 **Technical Implementation:**\nThe entire network map is inline SVG — no external mapping libraries like Leaflet or D3. This keeps the bundle size zero for this feature. The pipe paths are hand-drawn to approximate the L-Town topology from the BattLeDIM documentation. JavaScript dynamically updates stroke colors and tooltip content based on API responses.\n\nThe map is contained within a dark container (rgba(15, 23, 42, 0.6)) to make the colored pipes pop visually.`
    },
    {
        keywords: ['api', 'endpoint', 'backend', 'fastapi', 'server', 'route', 'rest'],
        answer: `The backend is a comprehensive RESTful API built with **Python FastAPI**. Here's the complete architecture:\n\n🏗️ **Why FastAPI?**\nFastAPI was chosen for several reasons:\n• **Async support** — handles concurrent sensor poll requests without blocking\n• **Auto-documentation** — generates OpenAPI (Swagger) docs at /docs\n• **Type safety** — Python type hints provide request/response validation\n• **High performance** — one of the fastest Python web frameworks (on par with Node.js)\n\n📡 **Core Endpoints (Real-time Operations):**\n\n• **GET /api/v1/status** — Returns overall system health, zone statuses (North, South, East, West, Central), average pressures per zone, and alert counts. Used by the status indicator in the header.\n\n• **GET /api/v1/stream/current** — Live sensor readings from all 6 SCADA sensors. Returns pressure (Bar), flow rate (L/h), critical status flag, and timestamp. Polled every 10 seconds.\n\n• **GET /api/v1/pipes** — AI pipe predictions from the LSTM model. Returns failure probability, priority level, RUL estimate, and confidence score for each monitored pipe. Polled every 60 seconds.\n\n• **GET /api/v1/history/{sensor_id}** — Historical time-series data for a specific sensor. Used by the pressure analytics chart. Supports time range filtering.\n\n• **GET /api/v1/alerts** — Active alerts and their resolution status.\n\n🔬 **Deep Dive Endpoints:**\n\n• **GET /api/v1/leaks** — All documented leak events from BattLeDIM Year 1. Returns pipe ID, start/end times, duration, leak type, severity, and area.\n\n• **GET /api/v1/model-info** — LSTM model architecture, layer details, training metrics, and performance summary.\n\n• **GET /api/v1/water-loss** — NRW percentage, daily/monthly loss volumes, financial impact in INR, pipe infrastructure breakdown, and prioritized recommendations.\n\n🔄 **Data Pipeline:**\nThe backend has a dedicated data_pipeline service that loads CSV data from the BattLeDIM dataset, maintains a sliding window of readings, and feeds normalized data to the ai_predictor service which runs the LSTM inference.\n\n📦 **Dependencies:** FastAPI, uvicorn, pandas, numpy, tensorflow, scikit-learn`
    },
    {
        keywords: ['delhi', 'jal', 'board', 'djb', 'india', 'smart city', 'scalability'],
        answer: `SmartWater AI is designed as a proof-of-concept specifically relevant to **Delhi Jal Board (DJB)** and India's Smart Cities Mission.\n\n🏙️ **The Delhi Water Crisis:**\nDelhi produces approximately 900 MGD (million gallons per day) of treated water, but nearly 40-50% is lost before reaching consumers. That's roughly 400+ MGD wasted — enough to supply an entire mid-sized city! The causes include:\n• Aging infrastructure (many pipes are 30-50+ years old)\n• Over 22,000 km of pipeline network with limited sensor coverage\n• Illegal connections and water theft\n• Inadequate leak detection systems\n• Manual inspection processes that are slow and expensive\n\n🎯 **How SmartWater AI Addresses This:**\n\n1️⃣ **Affordable Monitoring** — Rather than replacing the entire network (which would cost thousands of crores), strategic SCADA sensor placement at key junctions can monitor large sections with minimal hardware.\n\n2️⃣ **AI-Powered Detection** — The LSTM model can identify leak signatures in pressure data that human operators would miss, especially slow background leaks.\n\n3️⃣ **Predictive Maintenance** — Instead of waiting for pipes to burst (reactive), the system predicts which pipes will fail next (proactive), allowing planned repairs during off-peak hours.\n\n4️⃣ **Financial Optimization** — By prioritizing repairs based on potential water savings and financial impact, utilities can maximize ROI on their maintenance budget.\n\n📈 **Scalability Path:**\nOur demo uses 6 sensors on the L-Town network, but the architecture is designed to scale:\n• The LSTM can be retrained on any SCADA dataset\n• The API supports any number of sensor endpoints\n• The network map SVG can be replaced with any city's pipe topology\n• Database integration (PostgreSQL/TimescaleDB) can replace CSV files for production\n\n🇮🇳 **Smart Cities Mission Alignment:**\nThis project aligns with India's Smart Cities Mission objectives for intelligent water management. Similar systems are being piloted in cities like Pune, Bengaluru, and Nagpur.\n\n💡 The BattLeDIM dataset serves as a validated, internationally recognized benchmark — proving the AI works before deploying on actual Delhi infrastructure where errors could have real consequences.`
    },
    {
        keywords: ['control', 'panel', 'simulate', 'repair', 'report', 'silence', 'alarm', 'button'],
        answer: `The **Control Panel** at the bottom of the dashboard provides three operational tools for water network managers:\n\n🔧 **Simulate Repair:**\nThis button triggers a simulation of what would happen if the most critical pipe (currently flagged by the AI) were repaired. When clicked:\n• It calls the backend to recalculate pressure predictions assuming the leak is fixed\n• Shows a progress animation while "simulating"\n• Displays results showing expected pressure recovery across the network\n• In a production environment, this could integrate with work order management systems to actually dispatch repair crews\n\n📄 **Generate Report:**\nDownloads a comprehensive maintenance report as a text file. The report includes:\n• Current date and timestamp\n• Overall system health status\n• All sensor readings with anomaly flags\n• AI predictions for each monitored pipe\n• Prioritized maintenance recommendations\n• Financial impact estimates\nThis is designed for engineers and managers who need printable documentation for maintenance planning meetings.\n\n🔇 **Silence Alarm:**\nToggles the audio and visual alarm state. When activated:\n• Button turns red and shows "Alarms Silenced"\n• Pulse ring animations on alert tiles pause\n• The alert tile's glow shadow is removed\n• A warning toast confirms alarms are silenced\nClick again to re-enable — the button returns to default state and animations resume. This is useful during known maintenance windows when false alarms are expected.\n\n⏱️ **Time Range Buttons (24h / 7d / 30d):**\nThese buttons change the time window displayed on the pressure analytics chart:\n• 24h — Shows the last 24 hours of pressure data (highest resolution)\n• 7d — Shows the last week (good for spotting weekly patterns)\n• 30d — Shows the last month (good for trend analysis)\n\nAll buttons provide immediate visual feedback with toast notifications confirming the action.`
    },
    {
        keywords: ['help', 'what can', 'features', 'do', 'capable', 'about', 'yourself', 'you'],
        answer: `I'm **AquaBot** 💧 — the built-in AI assistant for the SmartWater AI Dashboard! I was designed to help anyone — from project evaluators to team members to curious visitors — understand every aspect of this project.\n\n🧠 **What I Know:**\n\n**Technical Architecture:**\n• Full tech stack breakdown (HTML/CSS/JS frontend, Python FastAPI backend)\n• LSTM neural network architecture, training details, and performance metrics\n• Data pipeline design and API endpoint documentation\n\n**Data & Science:**\n• BattLeDIM dataset details — what it is, where it comes from, why it matters\n• All 6 SCADA sensor locations, types, and measurement ranges\n• NRW (Non-Revenue Water) concept, global context, and financial calculations\n• Leak detection methodology — how the AI identifies bursts vs background leaks\n\n**Infrastructure:**\n• All 6 monitored pipes — ages, materials, conditions, and failure risks\n• RUL (Remaining Useful Life) prediction methodology\n• Material comparison (Cast Iron vs Ductile Iron vs HDPE)\n\n**Design & UX:**\n• Glassmorphism design system, color palette, and typography choices\n• Digital Twin / Network Map implementation\n• Control Panel functionality\n\n📡 **Live Data Access:**\nI can also fetch real-time information directly from the backend API! Try:\n• "What are the current sensor readings?" — Live pressure & flow data\n• "How many leaks have been detected?" — Leak event statistics\n• "Show me pipe predictions" — Current AI failure risk assessments\n\n❓ **Example Questions:**\n• "How was this dashboard built?"\n• "Explain the LSTM architecture"\n• "What is NRW and why does it matter?"\n• "Tell me about the BattLeDIM dataset"\n• "How does leak detection work?"\n• "What pipes are in critical condition?"\n\nJust type naturally — I'll understand! 🚀`
    },
    {
        keywords: ['hello', 'hi', 'hey', 'greet', 'sup', 'good'],
        answer: `Hey there! 👋 I'm **AquaBot**, your dedicated SmartWater AI assistant.\n\nI'm an AI-powered knowledge agent embedded right into this dashboard. I know every detail about how this project was built — from the LSTM neural network architecture to the BattLeDIM dataset, from the glassmorphism CSS design to the FastAPI backend endpoints.\n\nI can also pull **live data** from the running backend — just ask about current sensor readings, pipe predictions, or leak events!\n\n🎯 **Popular Questions:**\n• "How was this dashboard built?" — Full tech stack breakdown\n• "Tell me about the AI model" — LSTM architecture & training metrics\n• "What data does this use?" — BattLeDIM dataset deep dive\n• "What is NRW?" — Non-Revenue Water explained with financials\n• "How does leak detection work?" — Detection methodology\n• "Current sensor readings?" — Live data from the API\n\nOr click one of the suggestion chips below to get started! 💧`
    },
    {
        keywords: ['accuracy', 'performance', 'training', 'epoch', 'validation', 'f1', 'precision', 'recall'],
        answer: `Here's a comprehensive breakdown of the LSTM model's training and performance:\n\n📊 **Core Metrics:**\n• **Training Accuracy:** 96.5% — how well the model fits the training data\n• **Validation Accuracy:** 94.7% — how well it performs on unseen data\n• **Accuracy Gap:** Only ~2% — indicates excellent generalization without overfitting\n\n⚙️ **Training Configuration:**\n• **Epochs:** 50 (with early stopping if validation loss plateaus for 5 epochs)\n• **Batch Size:** 32 sequences per gradient update\n• **Optimizer:** Adam (Adaptive Moment Estimation) — combines benefits of AdaGrad and RMSProp\n• **Loss Function:** Binary cross-entropy (since we're predicting failure probability)\n• **Learning Rate:** 0.001 (Adam default, with adaptive scheduling)\n\n📐 **Data Configuration:**\n• **Input Shape:** 24 timesteps × number of features per sensor\n• **Sequence Length:** 24 hours of readings (each timestep = 1 hour aggregate)\n• **Total Sensors:** 6 (each contributing pressure + flow features)\n• **Augmentation Factor:** 2x — applied through noise injection and temporal shifting\n• **Train/Validation Split:** 80% training, 20% validation\n\n📦 **Model Specifications:**\n• **Total Parameters:** ~85,000 trainable weights\n• **Model Size on Disk:** ~15.2 MB (saved as HDF5/Keras format)\n• **Inference Time:** <50ms per prediction (runs in real-time)\n• **Model Version:** LSTM-v2.1\n\n🎯 **What the Accuracy Means in Practice:**\nA 94.7% validation accuracy means that for every 100 pipe-hour windows the model evaluates, it correctly identifies ~95 as either "at risk" or "safe." The remaining ~5% might be false positives (safe pipes flagged as risky) or false negatives (risky pipes missed). In water infrastructure, we deliberately tune the model to prefer false positives over false negatives — it's better to inspect a healthy pipe than to miss an impending burst.\n\n📈 **Training History:**\nAccuracy improved rapidly in the first 10 epochs, then gradually refined through epochs 10-30, and plateaued around epoch 40-50. The early stopping mechanism ensures we use the model checkpoint with the best validation performance.`
    },
    {
        keywords: ['who', 'creator', 'developer', 'team', 'made by', 'author'],
        answer: `SmartWater AI was designed and developed as an innovative smart city project demonstrating how artificial intelligence can revolutionize urban water infrastructure management.\n\n🎓 **Project Purpose:**\nThis is an academic and innovation project that serves as a proof-of-concept for AI-powered water distribution monitoring. The goal is to demonstrate that affordable, intelligent monitoring can dramatically reduce water losses in developing cities — particularly in India where water infrastructure losses are among the highest globally.\n\n🧰 **Development Approach:**\nThe entire application was built from scratch — no templates, no boilerplate, no drag-and-drop builders. Every component was hand-crafted:\n• ~1000+ lines of HTML for the dashboard layout\n• ~3000+ lines of CSS for the glassmorphism design system\n• ~2500+ lines of JavaScript for data fetching, visualization, and interactivity\n• ~650+ lines of Python for the backend API\n• Custom LSTM model trained and integrated\n\n📊 **Data Science Foundation:**\nThe project uses the internationally recognized BattLeDIM competition dataset, ensuring that the AI predictions are validated against real ground truth data — not just synthetic benchmarks. This gives the project scientific credibility and demonstrates real-world applicability.\n\n🏆 **Innovation Highlights:**\n• Real-time Digital Twin visualization of water network\n• LSTM-based predictive maintenance with RUL estimation\n• Financial impact quantification (NRW in ₹ Lakhs/Crores)\n• Interactive AI assistant (that's me — AquaBot! 💧)\n• Comprehensive deep-dive analytics sections\n• Fully responsive glassmorphism design\n\n🌍 **Vision:**\nThe long-term vision is to show that cities like Delhi can deploy similar AI-powered monitoring systems at scale, using affordable SCADA sensors and locally-trained ML models, to save billions of liters of water and crores of rupees annually.`
    }
];

// Live data fetcher for real-time answers
async function aquaBotFetchLive(type) {
    try {
        if (type === 'sensors') {
            const resp = await fetch(`${API_BASE_URL}/stream/current`);
            if (!resp.ok) throw new Error();
            const data = await resp.json();
            const readings = data.readings || [];
            let msg = `📡 **Live Sensor Readings** (fetched just now from the backend API):\n\nHere are the current pressure and flow measurements from all 6 SCADA sensors across the L-Town network:\n\n`;
            readings.forEach(r => {
                const status = r.is_critical ? '🔴 CRITICAL' : '🟢 Normal';
                msg += `**${r.sensor_id}** (Pipe ${r.pipe_id || 'N/A'}) — Pressure: ${r.pressure?.toFixed(2)} Bar | Flow: ${r.flow_rate?.toFixed(1)} L/h | Status: ${status}\n`;
            });
            msg += `\n⏱️ These readings update every 10 seconds. Normal pressure range is 3.0-5.5 Bar. Any sensor showing below 2.0 Bar is flagged as critical and indicates a potential leak or demand surge.`;
            return msg;
        }
        if (type === 'leaks') {
            const resp = await fetch(`${API_BASE_URL}/leaks`);
            if (!resp.ok) throw new Error();
            const data = await resp.json();
            return `📋 **Leak Events Summary** (fetched from the BattLeDIM dataset via API):\n\nHere's the complete leak analysis from the L-Town Year 1 monitoring period:\n\n• Total leaks documented: **${data.total_leaks}** events\n• Resolved leaks: **${data.resolved_leaks || 'N/A'}**\n• Burst leaks (sudden failures): **${data.burst_leaks || 'N/A'}**\n• Background leaks (slow seepage): **${data.bg_leaks || 'N/A'}**\n\n💡 **What this means:** Each leak event was documented with its exact pipe location, start time, duration, and severity. The LSTM model was trained on this data — it learned to recognize the pressure patterns that precede each type of leak.\n\n📊 Scroll down to the **Leak Event Timeline** section on the dashboard for the full chronological view with individual event cards showing duration, severity, and affected area.`;
        }
        if (type === 'pipes') {
            const resp = await fetch(`${API_BASE_URL}/pipes`);
            if (!resp.ok) throw new Error();
            const data = await resp.json();
            let msg = `🔧 **Current Pipe Predictions** (AI Model: ${data.model_version})\n\nThe LSTM neural network has analyzed the latest 24 hours of sensor data and calculated failure risk for each monitored pipe:\n\n`;
            (data.pipes || []).forEach(p => {
                const icon = p.priority === 'critical' ? '🔴' : p.priority === 'warning' ? '🟡' : '🟢';
                msg += `${icon} **${p.pipe_id}** | Failure Risk: **${p.failure_probability?.toFixed(1)}%** | Priority: ${p.priority?.toUpperCase()} | RUL: ${p.rul_text} | AI Confidence: ${(p.confidence * 100)?.toFixed(0)}%\n`;
            });
            msg += `\n📊 **How to read this:** Failure probability is the AI's estimated chance of a leak occurring on this pipe in the near future. RUL (Remaining Useful Life) estimates how long until the pipe likely needs replacement. Confidence shows how certain the model is about its prediction.\n\n⚠️ Pipes marked CRITICAL should be prioritized for inspection. Use the "Simulate Repair" button in the Control Panel to see the predicted impact of fixing the top-priority pipe.`;
            return msg;
        }
    } catch {
        return `⚠️ Sorry, I couldn't fetch live data right now. This could mean the backend server is restarting or the API endpoint is temporarily unavailable.\n\n🔄 **Troubleshooting:**\n• Make sure the backend is running (python main.py in the backend/ directory)\n• Check that port 8000 is not blocked\n• Try refreshing the page and asking again in a moment\n\nIn the meantime, I can still answer any knowledge questions about the project!`;
    }
}

function aquaBotGetAnswer(question) {
    const q = question.toLowerCase().trim();

    // Check for live data requests first
    if (/current|reading|live|real.?time|sensor.*(now|status|data)/.test(q)) {
        return { live: 'sensors' };
    }
    if (/how many leak|leak.*(count|number|total|summary|data)/.test(q)) {
        return { live: 'leaks' };
    }
    if (/pipe.*(predict|status|risk|failure)|show.*pipe|predict/.test(q)) {
        return { live: 'pipes' };
    }

    // Score each knowledge item
    let bestScore = 0;
    let bestAnswer = null;
    for (const item of AQUABOT_KNOWLEDGE) {
        let score = 0;
        for (const kw of item.keywords) {
            if (q.includes(kw)) {
                score += kw.length; // Longer keyword matches score higher
            }
        }
        if (score > bestScore) {
            bestScore = score;
            bestAnswer = item.answer;
        }
    }

    if (bestScore >= 3) return { text: bestAnswer };

    return {
        text: `🤔 I'm not sure about that specific question, but I can help with:\n\n• **Tech stack** — "How was this built?"\n• **AI model** — "Tell me about the LSTM"\n• **Data source** — "What data does this use?"\n• **Water loss** — "What is NRW?"\n• **Sensors** — "What sensors are used?"\n• **Live data** — "Current sensor readings?"\n\nTry rephrasing or click a suggestion below!`
    };
}

function initChatAgent() {
    const fab = document.getElementById('chatFab');
    const panel = document.getElementById('chatPanel');
    const closeBtn = document.getElementById('chatClose');
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSend');
    const messagesEl = document.getElementById('chatMessages');
    const suggestionsEl = document.getElementById('chatSuggestions');

    if (!fab || !panel) return;

    let isOpen = false;
    let welcomed = false;

    function toggleChat() {
        isOpen = !isOpen;
        panel.classList.toggle('open', isOpen);
        fab.classList.toggle('hidden', isOpen);
        if (isOpen && !welcomed) {
            welcomed = true;
            addBotMessage(`👋 Hi! I'm **AquaBot**, your SmartWater AI assistant.\n\nI know everything about this dashboard — from the tech stack to the LSTM model to live sensor data.\n\nAsk me anything or tap a suggestion below!`);
        }
        if (isOpen) setTimeout(() => input.focus(), 300);
    }

    function addUserMessage(text) {
        const div = document.createElement('div');
        div.className = 'chat-msg user';
        div.textContent = text;
        messagesEl.appendChild(div);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function addBotMessage(text) {
        const div = document.createElement('div');
        div.className = 'chat-msg bot';
        // Simple markdown-like formatting
        div.innerHTML = text
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
        messagesEl.appendChild(div);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function showTyping() {
        const div = document.createElement('div');
        div.className = 'chat-typing';
        div.id = 'chatTyping';
        div.innerHTML = '<span></span><span></span><span></span>';
        messagesEl.appendChild(div);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function hideTyping() {
        const typing = document.getElementById('chatTyping');
        if (typing) typing.remove();
    }

    async function handleSend() {
        const text = input.value.trim();
        if (!text) return;

        addUserMessage(text);
        input.value = '';

        // Hide suggestions after first real message
        if (suggestionsEl) suggestionsEl.style.display = 'none';

        showTyping();

        const result = aquaBotGetAnswer(text);

        if (result.live) {
            // Fetch live data
            const liveData = await aquaBotFetchLive(result.live);
            // Simulate a short delay for natural feel
            await new Promise(r => setTimeout(r, 600));
            hideTyping();
            addBotMessage(liveData);
        } else {
            // Simulate thinking delay (300-800ms)
            const delay = 300 + Math.random() * 500;
            await new Promise(r => setTimeout(r, delay));
            hideTyping();
            addBotMessage(result.text);
        }
    }

    // Event listeners
    fab.addEventListener('click', toggleChat);
    closeBtn.addEventListener('click', toggleChat);
    sendBtn.addEventListener('click', handleSend);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleSend();
    });

    // Suggestion chip clicks
    if (suggestionsEl) {
        suggestionsEl.addEventListener('click', (e) => {
            const chip = e.target.closest('.chat-suggestion');
            if (chip) {
                input.value = chip.dataset.q;
                handleSend();
            }
        });
    }

    console.log('[AquaBot] Chat agent initialized');
}

// ===================================
// Initialization
// ===================================

async function init() {
    console.log('🚀 Initializing SmartWater AI Dashboard...');

    initNavigation();
    initNetworkInteractions();
    initCharts();
    initControlPanel();
    initPredictionTable();
    initTimeButtons();
    initHelpSystem();
    initChatAgent();


    // Fetch real data from backend
    await updateSensorData();
    await fetchAndUpdatePipeTable();
    updateLastRefreshed();

    // Deep dive sections (non-blocking)
    fetchLeakTimeline();
    fetchSensorDeepDive();
    fetchWaterLossAnalytics();
    fetchModelInfo();

    // Start real-time update loop
    setInterval(() => { updateSensorData(); updateLastRefreshed(); }, 10000);
    setInterval(fetchAndUpdatePipeTable, 60000);
    setInterval(fetchSensorDeepDive, 15000); // Refresh sensors every 15s

    showToast('success', 'Dashboard Ready', 'SmartWater AI connected to L-Town water network.');
    console.log('✅ Dashboard initialization complete');
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
