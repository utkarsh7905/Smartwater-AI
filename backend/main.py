# SmartWater AI Backend - main entry point
# runs the FastAPI server and serves the dashboard

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, HTMLResponse, FileResponse
from contextlib import asynccontextmanager
from pathlib import Path
import uvicorn

from routes.api import router as api_router
from services.data_pipeline import data_pipeline

# frontend is one folder up
FRONTEND_DIR = Path(__file__).parent.parent


@asynccontextmanager
async def lifespan(app: FastAPI):
    # load data when server starts
    print("[+] Starting SmartWater AI Backend...")
    print("[+] Loading L-Town sensor data...")
    data_pipeline.load_csv_data()
    print("[+] Data pipeline ready")
    print("[+] Server running at http://localhost:8000")
    print("[+] API docs: http://localhost:8000/docs")
    
    yield
    
    print("[+] Shutting down...")


app = FastAPI(
    title="SmartWater AI Backend",
    description="API for water infrastructure monitoring and leak prediction using LSTM",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# cors - allow everything for now, might restrict later
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# error handlers
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"error": "Internal Server Error", "message": str(exc)}
    )


# mount API routes
app.include_router(api_router, prefix="/api/v1")
app.include_router(api_router, prefix="/api")  # also at /api for convenience


# serve frontend files
@app.get("/", response_class=HTMLResponse)
async def serve_dashboard():
    index_path = FRONTEND_DIR / "index.html"
    if index_path.exists():
        return FileResponse(index_path, media_type="text/html")
    return HTMLResponse("<h1>Dashboard not found</h1>", status_code=404)


@app.get("/styles.css")
async def serve_css():
    css_path = FRONTEND_DIR / "styles.css"
    if css_path.exists():
        return FileResponse(css_path, media_type="text/css")
    return JSONResponse({"error": "CSS not found"}, status_code=404)


@app.get("/app.js")
async def serve_js():
    js_path = FRONTEND_DIR / "app.js"
    if js_path.exists():
        return FileResponse(js_path, media_type="application/javascript")
    return JSONResponse({"error": "JS not found"}, status_code=404)


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "SmartWater AI"}


if __name__ == "__main__":
    print("\n  SmartWater AI Server")
    print("  Open browser: http://localhost:8000")
    print("  API docs: http://localhost:8000/docs\n")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
