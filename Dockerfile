# ---- Build the frontend ----
FROM node:18-alpine AS frontend-builder
WORKDIR /app/client

# Copy only what we need for install to leverage cache
COPY client/package.json client/package-lock.json* client/yarn.lock* ./ 
# If you use pnpm or yarn, adjust above accordingly
RUN npm ci --silent

# Copy the rest of the client code and build
COPY client/ .
RUN npm run build

# ---- Build the python backend ----
FROM python:3.11-slim AS backend-builder
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Install system deps required by some Python packages
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential gcc libpq-dev curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app/server

# Copy requirements and install
# Ensure server/requirements.txt exists and lists your Python deps (fastapi, uvicorn, watchdog, requests, etc.)
COPY server/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy server code
COPY server/ ./

# Copy built frontend from the previous stage into the backend image.
# We'll copy the frontend build into /app/server/frontend_dist
COPY --from=frontend-builder /app/dist ./frontend_dist

# Ensure logs directory exists and is writable
RUN mkdir -p backend/logs && touch backend/logs/app.log && chmod -R 0777 backend/logs frontend_dist

# Expose backend port
EXPOSE 8000

# Healthcheck (optional)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD curl -fsS http://127.0.0.1:8000/health || exit 1

# Entrypoint: run uvicorn
# Note: `main:app` must point to your FastAPI app (server/main.py).
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--log-level", "info"]
