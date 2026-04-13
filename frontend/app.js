// SmartWater AI Dashboard - main JS
// connects to the FastAPI backend and renders data

const API_BASE = 'http://localhost:8000/api/v1';

// tab switching
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('tab-' + tab.dataset.tab).classList.add('active');

        // load data for the tab
        if (tab.dataset.tab === 'analytics') loadChart();
        if (tab.dataset.tab === 'predictions') { loadPipes(); loadWaterLoss(); loadModelInfo(); }
        if (tab.dataset.tab === 'network') updateNetworkMap();
    });
});


// fetch helper
async function apiFetch(endpoint) {
    try {
        const res = await fetch(API_BASE + endpoint);
        if (!res.ok) throw new Error('API error: ' + res.status);
        return await res.json();
    } catch (err) {
        console.error('Failed to fetch ' + endpoint, err);
        return null;
    }
}


// ---- Overview tab ----

async function refreshSensors() {
    const data = await apiFetch('/sensors');
    if (!data) return;

    const grid = document.getElementById('sensor-grid');
    grid.innerHTML = '';

    let totalP = 0, totalF = 0;
    data.readings.forEach(s => {
        totalP += s.pressure;
        totalF += s.flow_rate;

        const status = s.is_critical ? 'critical' : (s.pressure < 3.5 ? 'warning' : 'normal');
        const card = document.createElement('div');
        card.className = 'sensor-card';
        card.innerHTML = `
            <div class="sensor-header">
                <span class="sensor-id">${s.sensor_id}</span>
                <span class="sensor-status status-${status}">${status}</span>
            </div>
            <div class="sensor-reading">${s.pressure.toFixed(2)} Bar</div>
            <div class="sensor-meta">Flow: ${s.flow_rate.toFixed(1)} L/s</div>
        `;
        grid.appendChild(card);
    });

    // update KPIs
    const avgP = totalP / data.readings.length;
    document.getElementById('kpi-pressure').textContent = avgP.toFixed(2);
    document.getElementById('kpi-flow').textContent = totalF.toFixed(1);

    // load status for alerts and confidence
    const status = await apiFetch('/status');
    if (status) {
        document.getElementById('kpi-alerts').textContent = status.critical_zones + status.warning_zones;
        document.getElementById('kpi-confidence').textContent = (status.ai_confidence * 100).toFixed(1);

        // update zones
        const zoneGrid = document.getElementById('zone-grid');
        zoneGrid.innerHTML = '';
        status.zones.forEach(z => {
            const card = document.createElement('div');
            card.className = 'zone-card';
            card.innerHTML = `
                <div class="zone-name">
                    <span class="sensor-status status-${z.status}" style="margin-right:8px">${z.status}</span>
                    ${z.zone_name}
                </div>
                <div class="zone-detail">Pressure: ${z.avg_pressure.toFixed(2)} Bar</div>
                <div class="zone-detail">Flow: ${z.total_flow.toFixed(1)} L/s</div>
                <div class="zone-detail">Sensors: ${z.active_sensors}</div>
            `;
            zoneGrid.appendChild(card);
        });
    }

    document.getElementById('connection-status').textContent = 'Connected';
}


// ---- Network Map ----

async function updateNetworkMap() {
    const data = await apiFetch('/sensors');
    if (!data) return;

    // color each sensor node based on status
    const statusMap = {};
    data.readings.forEach(s => {
        const st = s.is_critical ? 'critical' : (s.pressure < 3.5 ? 'warning' : 'normal');
        statusMap[s.sensor_id] = st;
    });

    // update SVG nodes
    ['S-001','S-002','S-003','S-004','S-005','S-006'].forEach(sid => {
        const nodeId = 'node-' + sid.toLowerCase().replace('-','');
        const el = document.getElementById(nodeId);
        if (el) {
            el.classList.remove('warning', 'critical');
            if (statusMap[sid] === 'warning') el.classList.add('warning');
            if (statusMap[sid] === 'critical') el.classList.add('critical');
        }
    });

    // color pipes based on nearby sensor status
    const pipeMap = {
        'pipe-north': statusMap['S-001'],
        'pipe-n2': statusMap['S-002'],
        'pipe-central': statusMap['S-003'],
        'pipe-south': statusMap['S-004'],
        'pipe-east1': statusMap['S-005'],
        'pipe-east2': statusMap['S-006'],
    };
    Object.entries(pipeMap).forEach(([pipeId, st]) => {
        const el = document.getElementById(pipeId);
        if (el) {
            el.classList.remove('warning', 'critical');
            if (st === 'warning') el.classList.add('warning');
            if (st === 'critical') el.classList.add('critical');
        }
    });
}


// ---- Analytics - pressure chart ----

async function loadChart() {
    const sensorId = document.getElementById('chart-sensor').value;
    const data = await apiFetch('/history/' + sensorId + '?hours=24');
    if (!data || !data.data_points) return;

    const canvas = document.getElementById('pressure-chart');
    const ctx = canvas.getContext('2d');

    // clear
    canvas.width = canvas.clientWidth * 2;
    canvas.height = 700;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const points = data.data_points;
    if (points.length === 0) return;

    const pressures = points.map(p => p.pressure);
    const minP = Math.min(...pressures) - 0.5;
    const maxP = Math.max(...pressures) + 0.5;
    const rangeP = maxP - minP || 1;

    const padL = 80, padR = 40, padT = 40, padB = 60;
    const w = canvas.width - padL - padR;
    const h = canvas.height - padT - padB;

    // axes
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + h);
    ctx.lineTo(padL + w, padT + h);
    ctx.stroke();

    // y-axis labels
    ctx.fillStyle = '#888';
    ctx.font = '20px Inter';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const val = minP + (rangeP * i / 5);
        const y = padT + h - (h * i / 5);
        ctx.fillText(val.toFixed(1), padL - 10, y + 5);
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + w, y);
        ctx.stroke();
    }

    // draw pressure line
    ctx.strokeStyle = '#4dd0e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach((p, i) => {
        const x = padL + (w * i / (points.length - 1));
        const y = padT + h - (h * (p.pressure - minP) / rangeP);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // highlight anomalies
    points.forEach((p, i) => {
        if (p.is_anomaly) {
            const x = padL + (w * i / (points.length - 1));
            const y = padT + h - (h * (p.pressure - minP) / rangeP);
            ctx.fillStyle = 'rgba(244, 67, 54, 0.6)';
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    // update anomaly stats
    const anomCount = points.filter(p => p.is_anomaly).length;
    document.getElementById('stat-total').textContent = points.length;
    document.getElementById('stat-anomalies').textContent = anomCount;
    document.getElementById('stat-rate').textContent = ((anomCount / points.length) * 100).toFixed(1) + '%';

    // title
    ctx.fillStyle = '#aaa';
    ctx.font = '22px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('Pressure over time - ' + sensorId, canvas.width / 2, 25);
}


// ---- Predictions tab ----

async function loadPipes() {
    const data = await apiFetch('/pipes');
    if (!data) return;

    const tbody = document.getElementById('pipe-tbody');
    tbody.innerHTML = '';

    data.pipes.forEach(pipe => {
        const statusClass = pipe.priority === 'critical' ? 'status-critical' :
                           pipe.priority === 'warning' ? 'status-warning' : 'status-normal';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${pipe.pipe_id}</td>
            <td>${pipe.location}</td>
            <td>${pipe.age_years} yrs</td>
            <td>${pipe.material}</td>
            <td>${pipe.failure_probability}%</td>
            <td>${pipe.rul_text || '--'}</td>
            <td><span class="priority-tag ${statusClass}">${pipe.priority}</span></td>
        `;
        tbody.appendChild(row);
    });
}


async function loadWaterLoss() {
    const data = await apiFetch('/water-loss');
    if (!data) return;

    const container = document.getElementById('water-loss');
    const wl = data.water_loss;
    const fi = data.financial_impact;

    container.innerHTML = `
        <div class="wl-card">
            <div class="wl-label">NRW Rate</div>
            <div class="wl-value">${wl.nrw_percent}%</div>
        </div>
        <div class="wl-card">
            <div class="wl-label">Daily Loss</div>
            <div class="wl-value">${(wl.daily_loss_liters / 1000000).toFixed(1)} ML</div>
        </div>
        <div class="wl-card">
            <div class="wl-label">Monthly Cost</div>
            <div class="wl-value">Rs ${(fi.monthly_cost / 100000).toFixed(1)}L</div>
        </div>
        <div class="wl-card">
            <div class="wl-label">Annual Cost</div>
            <div class="wl-value">Rs ${(fi.annual_cost / 100000).toFixed(1)}L</div>
        </div>
        <div class="wl-card">
            <div class="wl-label">Tariff Rate</div>
            <div class="wl-value">Rs ${fi.cost_per_kl}/kL</div>
        </div>
    `;
}


async function loadModelInfo() {
    const data = await apiFetch('/model-info');
    if (!data) return;

    const container = document.getElementById('model-info');
    const perf = data.performance || {};

    container.innerHTML = `
        <div class="info-row">
            <span class="info-label">Model Type</span>
            <span class="info-value">${data.model_type}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Version</span>
            <span class="info-value">${data.model_version}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Trained Model Available</span>
            <span class="info-value">${data.model_trained ? 'Yes' : 'No (using simulation)'}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Architecture</span>
            <span class="info-value">LSTM(64) -> LSTM(32) -> Dense(16) -> Softmax(3)</span>
        </div>
        <div class="info-row">
            <span class="info-label">Optimizer</span>
            <span class="info-value">${data.architecture.optimizer}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Loss</span>
            <span class="info-value">${data.architecture.loss}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Training Accuracy</span>
            <span class="info-value">${perf.training_accuracy ? (perf.training_accuracy * 100).toFixed(1) + '%' : 'N/A'}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Validation Accuracy</span>
            <span class="info-value">${perf.validation_accuracy ? (perf.validation_accuracy * 100).toFixed(1) + '%' : 'N/A'}</span>
        </div>
    `;
}


// ---- auto refresh ----

// load everything on start
refreshSensors();

// refresh every 30 seconds
setInterval(refreshSensors, 30000);
