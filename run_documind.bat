@echo off
echo Starting DocuMind AI...

echo Starting Backend Server (FastAPI + SQLite)...
start "Backend Server" cmd /k "cd backend && C:\Users\Vishw\AppData\Local\Programs\Python\Python310\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000"

echo Starting Frontend Server (React + Vite)...
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo DocuMind AI is starting up!
echo - The Backend API will be available at http://localhost:8000
echo - The Frontend UI will be available at http://localhost:5173
echo.
echo Please allow about 40 seconds for the backend to fully start on the first run as it loads the AI models.
echo Close this window at any time. To stop the servers, close the two new command prompt windows that just opened.
