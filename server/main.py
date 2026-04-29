import os
import json
import time
import threading
import requests
from datetime import datetime
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Body, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio  

LOG_FILE = "backend/logs/app.log"
SERVER_URL = "http://localhost:8000/ingest"
SERVER_ID = "server-1"

os.makedirs(os.path.dirname(LOG_FILE), exist_ok=True)

if not os.path.exists(LOG_FILE):
    with open(LOG_FILE, "w") as f:
        f.write("Server started\n")
    print(f"⚠️ Log file not found — created new: {LOG_FILE}")
else:
    print(f"✅ Log file found: {LOG_FILE}")


class ServerState(BaseModel):
    server_id: str
    hp: int = 100
    mood: str = "happy"
    last_log: str = ""
    status: str = "healthy"


class LogData(BaseModel):
    server: str = SERVER_ID
    log: str = "Info: Server initialized"


def log_request(method: str, path: str, status_code: int):
    """Append API request log with timestamp."""
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open(LOG_FILE, "a") as f:
        f.write(f'[{timestamp}] "{method} {path} HTTP/1.1" {status_code} OK\n')


def parse_log_line(line: str):
    level = "INFO"
    text = line.lower()
    if "error" in text:
        level = "ERROR"
    elif "warn" in text:
        level = "WARNING"
    return {"level": level, "message": line.strip()}


def update_server_state(state: ServerState, parsed_log: dict) -> ServerState:
    """Update server's HP and mood based on log content."""
    level = parsed_log["level"]

    if level == "ERROR":
        state.hp = max(state.hp - 10, 0)
        state.mood = "stressed"
        state.status = "critical"
    elif level == "WARNING":
        state.hp = max(state.hp - 5, 0)
        state.mood = "concerned"
        state.status = "warning"
    else:
        state.hp = min(state.hp + 2, 100)
        state.mood = "happy" if state.hp > 80 else "neutral"
        state.status = "healthy"

    state.last_log = parsed_log["message"]
    return state

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []
        self.log_clients: list[WebSocket] = []

    async def connect(self, websocket: WebSocket, log_stream=False):
        await websocket.accept()
        if log_stream:
            self.log_clients.append(websocket)
            print(f"🟢 Log client connected ({len(self.log_clients)} total)")
        else:
            self.active_connections.append(websocket)
            print(f"🟢 Client connected ({len(self.active_connections)} total)")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        if websocket in self.log_clients:
            self.log_clients.remove(websocket)
        print(f"🔴 WebSocket disconnected")

    async def broadcast(self, message: dict):
        data = json.dumps(message)
        for connection in list(self.active_connections):
            try:
                await connection.send_text(data)
            except Exception:
                self.disconnect(connection)

    async def broadcast_log(self, line: str):
        data = json.dumps({"type": "log_update", "line": line})
        for connection in list(self.log_clients):
            try:
                await connection.send_text(data)
            except Exception:
                self.disconnect(connection)

app = FastAPI(title="Server Shepherd - Gamified Log Monitor")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

manager = ConnectionManager()
server_states: dict[str, ServerState] = {}
true_log_count = 0 

@app.get("/health")
async def health_check(request: Request):
    log_request(request.method, request.url.path, 200)
    return {"status": "ok", "message": "FastAPI backend running!"}


@app.get("/logs")
async def get_logs(request: Request):
    log_request(request.method, request.url.path, 200)
    with open(LOG_FILE, "r") as f:
        lines = f.readlines()[-100:]
    return {"logs": [line.strip() for line in lines]}


@app.post("/ingest")
async def ingest_logs(data: LogData = Body(...), request: Request = None):
    """Receive new log entries and update server state."""
    global true_log_count

    server_id = data.server
    log_line = data.log.strip()
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    with open(LOG_FILE, "a") as f:
        f.write(f"[{timestamp}] {log_line}\n")

    parsed = parse_log_line(log_line)
    state = server_states.get(server_id, ServerState(server_id=server_id))
    updated_state = update_server_state(state, parsed)
    server_states[server_id] = updated_state

    log_request(request.method if request else "POST", "/ingest", 200)

    await manager.broadcast({
        "type": "update",
        "server": server_id,
        "state": updated_state.dict()
    })
    await manager.broadcast_log(f"[{timestamp}] {log_line}")

    if parsed["level"] == "INFO":
        true_log_count += 1
        if true_log_count >= 5:
            true_log_count = 0
            fake_error = f"ERROR: Simulated issue triggered after 5 healthy logs"
            error_timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            with open(LOG_FILE, "a") as f:
                f.write(f"[{error_timestamp}] {fake_error}\n")

            error_state = update_server_state(updated_state, {"level": "ERROR", "message": fake_error})
            server_states[server_id] = error_state

            await manager.broadcast({
                "type": "update",
                "server": server_id,
                "state": error_state.dict()
            })
            await manager.broadcast_log(f"[{error_timestamp}] {fake_error}")
            print("⚠️ Injected simulated error log")

    print(f"📩 Received log from {server_id}: {log_line}")
    return {"status": "ok", "server": server_id, "state": updated_state.dict()}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            msg = json.loads(data)
            if msg.get("type") == "ack":
                print(f"✅ Acknowledged alert from {msg.get('user')}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)


@app.websocket("/ws/logs")
async def log_stream(websocket: WebSocket):
    await manager.connect(websocket, log_stream=True)
    try:
        with open(LOG_FILE, "r") as f:
            lines = f.readlines()[-50:]
        for line in lines:
            await websocket.send_text(json.dumps({"type": "log_update", "line": line.strip()}))

        while True:
            await asyncio.sleep(1)
    except WebSocketDisconnect:
        manager.disconnect(websocket)


class LogHandler(FileSystemEventHandler):
    def on_modified(self, event):
        if event.is_directory:
            return
        if os.path.abspath(event.src_path) == os.path.abspath(LOG_FILE):
            try:
                with open(LOG_FILE, "r") as f:
                    lines = f.readlines()
                if lines:
                    last_line = lines[-1].strip()
                    if last_line:
                        print(f"📤 Sending new log line: {last_line}")
                        requests.post(SERVER_URL, json={
                            "server": SERVER_ID,
                            "log": last_line
                        }, timeout=5)
            except Exception as e:
                print(f"❌ Failed to send log: {e}")


def start_log_watcher():
    event_handler = LogHandler()
    observer = Observer()
    log_dir = os.path.dirname(LOG_FILE) or "."
    observer.schedule(event_handler, path=log_dir, recursive=False)
    observer.start()
    print(f"🟢 Log watcher started — monitoring {LOG_FILE} ...")

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        observer.stop()
    observer.join()


def start_background_log_agent():
    watcher_thread = threading.Thread(target=start_log_watcher, daemon=True)
    watcher_thread.start()


@app.on_event("startup")
async def on_startup():
    print("🚀 Server Shepherd starting up...")
    start_background_log_agent()

if __name__ == "__main__":
    import uvicorn
    print("🚀 Launching Server Shepherd on http://localhost:8000")
    start_background_log_agent()
    uvicorn.run(app, host="0.0.0.0", port=8000)
