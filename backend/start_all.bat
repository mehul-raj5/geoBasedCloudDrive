@echo off
echo Starting DistDrive Backend Ecosystem...

start cmd /k "set NODE_PORT=8001 && python -m uvicorn node:app --host 127.0.0.1 --port 8001 --reload"
start cmd /k "set NODE_PORT=8002 && python -m uvicorn node:app --host 127.0.0.1 --port 8002 --reload"
start cmd /k "set NODE_PORT=8003 && python -m uvicorn node:app --host 127.0.0.1 --port 8003 --reload"

echo Nodes started.
start cmd /k "python -m uvicorn gateway:app --host 0.0.0.0 --port 8000 --reload"
echo Gateway started on port 8000.

echo Starting Frontend on port 3000...
start cmd /k "cd ..\frontend && python -m uvicorn proxy_server:app --host 0.0.0.0 --port 3000"

echo Starting Apache Spark Analytics Engine...
start cmd /k "python spark_job.py"

echo Done! Use http://localhost:3000 or your IP Address.
