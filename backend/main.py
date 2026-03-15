"""
SmartWater AI - FastAPI Backend
Main application entry point - Serves both API and Frontend
"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, HTMLResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from contextlib import asynccontextmanager
from pathlib import Path
import uvicorn

from routes.api import router as api_router
from services.data_pipeline import data_pipeline

# Path to frontend files (one level up from backend)
FRONTEND_DIR = Path(__file__).parent.parent
STATIC_DIR = FRONTEND_DIR


# ===================================
# Application Lifespan
# ===================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan handler.
    Initializes services on startup, cleans up on shutdown.
    """
    # Startup: Load data and initialize services
    print("[+] Starting SmartWater AI Backend...")
    print("[+] Loading L-Town sensor data...")
    data_pipeline.load_csv_data()
    print("[+] Data pipeline initialized")
    print("[+] AI Predictor ready")
    print("="*50)
    print("[+] Server is running at http://localhost:8000")
    print("[+] API Documentation: http://localhost:8000/docs")
    print("="*50)
    
    yield
    
    # Shutdown: Cleanup
    print("[+] Shutting down SmartWater AI Backend...")


# ===================================
# Application Configuration
# ===================================

app = FastAPI(
    title="SmartWater AI Backend",
    description="""
    ## Smart Water Infrastructure Monitoring & Predictive Maintenance API
    
    This API powers the SmartWater AI Dashboard, providing:
    
    * **Real-time Monitoring**: Live sensor data from the L-Town water network
    * **AI Predictions**: LSTM-based leak detection and RUL estimation
    * **Historical Analytics**: Time-series data for trend analysis
    * **Alert Management**: Automated alert triggering based on AI confidence
    
    ### Key Features
    
    - 🔍 **Digital Twin Integration**: Bridge between IoT sensors and dashboard
    - 🧠 **LSTM Neural Network**: Predictive maintenance using deep learning
    - ⚡ **Real-time Streaming**: Simulated live data feeds
    - 🔔 **Smart Alerts**: Threshold-based notification system
    
    ### Data Source
    
    Based on the BattLeDIM (L-Town) water distribution network benchmark dataset.
    """,
    version="1.0.0",
    contact={
        "name": "SmartWater AI Team",
        "email": "api@smartwater.ai"
    },
    license_info={
        "name": "MIT",
        "url": "https://opensource.org/licenses/MIT"
    },
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)


# ===================================
# CORS Middleware
# ===================================

# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",      # React dev server
        "http://localhost:5173",      # Vite dev server
        "http://127.0.0.1:5500",      # Live Server (VS Code)
        "http://localhost:5500",
        "null",                        # Local file:// protocol
        "*"                            # Allow all origins for development
    ],
    allow_credentials=True,
    allow_methods=["*"],              # Allow all HTTP methods
    allow_headers=["*"],              # Allow all headers
)


# ===================================
# Exception Handlers
# ===================================

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler for unhandled errors"""
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": str(exc),
            "path": str(request.url)
        }
    )


@app.exception_handler(404)
async def not_found_handler(request, exc):
    """Custom 404 handler"""
    return JSONResponse(
        status_code=404,
        content={
            "error": "Not Found",
            "message": f"The requested resource was not found: {request.url.path}",
            "available_endpoints": ["/", "/api/v1/status", "/api/v1/history/{sensor_id}", "/api/v1/predict"]
        }
    )


# ===================================
# Include API Routes
# ===================================

app.include_router(api_router, prefix="/api/v1", tags=["API v1"])

# Also mount at root for backward compatibility (but API routes should use /api/v1)
app.include_router(api_router, prefix="/api", tags=["API"])


# ===================================
# Frontend Routes - Serve Dashboard
# ===================================

@app.get("/", response_class=HTMLResponse)
async def serve_dashboard():
    """Serve the main dashboard page"""
    index_path = FRONTEND_DIR / "index.html"
    if index_path.exists():
        return FileResponse(index_path, media_type="text/html")
    return HTMLResponse("<h1>Dashboard not found</h1>", status_code=404)


@app.get("/styles.css")
async def serve_css():
    """Serve the stylesheet"""
    css_path = FRONTEND_DIR / "styles.css"
    if css_path.exists():
        return FileResponse(css_path, media_type="text/css")
    return JSONResponse({"error": "CSS not found"}, status_code=404)


@app.get("/app.js")
async def serve_js():
    """Serve the JavaScript"""
    js_path = FRONTEND_DIR / "app.js"
    if js_path.exists():
        return FileResponse(js_path, media_type="application/javascript")
    return JSONResponse({"error": "JS not found"}, status_code=404)


# ===================================
# Health Check
# ===================================

@app.get("/health")
async def health_check():
    """Simple health check endpoint"""
    return {"status": "healthy", "service": "SmartWater AI"}


# ===================================
# Run Server
# ===================================

if __name__ == "__main__":
    print("\n" + "="*60)
    print("  SmartWater AI - Unified Dashboard Server")
    print("="*60)
    print("\n  >> Open your browser: http://localhost:8000")
    print("  >> API Documentation: http://localhost:8000/docs")
    print("\n" + "="*60 + "\n")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
