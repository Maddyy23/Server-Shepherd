# 🐑 Server Shepherd - Real Time Log Monitoring System

A gamified server log monitoring dashboard that transforms the typically dry task of log monitoring into an engaging, visual, and intuitive experience. Monitor your server health through a metaphorical flock of sheep that represent your log entries in real-time.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.8+-blue.svg)
![React](https://img.shields.io/badge/react-18.0+-61dafb.svg)

## 🎯 Project Overview

Server Shepherd provides an at-a-glance, metaphorical view of server health by visualizing server logs as a flock of sheep. Each log entry becomes a sheep with different behaviors based on the log status - healthy requests appear as happy, wandering sheep, while errors show up as sheep that fall over, making it immediately clear when something goes wrong.

This project was developed during an internship to make server monitoring more intuitive and engaging for developers and system administrators.

## ✨ Features

- **Real-time Log Streaming**: Lightweight Python agent monitors log files and streams data instantly
- **Visual Metaphor**: Log entries visualized as animated sheep with status-based behaviors
- **Interactive Dashboard**: Click on error sheep to view full log details and acknowledge issues
- **WebSocket Communication**: Real-time updates without polling
- **Gamified Experience**: Makes monitoring engaging rather than tedious
- **Single Log Type Support**: Optimized for NGINX access logs (extensible to other formats)

## 🏗️ System Architecture
```
[Server Log File] → [Python Agent (watchdog)] → [TCP Socket]
                                                      ↓
                                            [FastAPI Backend]
                                                      ↓
                                              [WebSocket Endpoint]
                                                      ↓
                                         [React Frontend + p5.js/Three.js]
                                                      ↓
                                            [Interactive Visualization]
```

### Architecture Components

1. **Log Agent**: Monitors log files using Python's `watchdog` library and sends new entries via TCP
2. **Central Backend**: FastAPI application that receives, parses, and broadcasts log data
3. **WebSocket Server**: Real-time communication channel for instant updates
4. **Visualization Dashboard**: React-based UI with animated graphics

## 🛠️ Technology Stack

### Backend
- **Python 3.8+**
- **FastAPI** - High-performance web framework
- **WebSockets** - Real-time bidirectional communication
- **watchdog** - File system event monitoring

### Frontend
- **React.js** - UI framework
- **p5.js / Three.js** - Graphics and animation
- **WebSocket Client** - Real-time data reception

### DevOps
- **Docker** - Containerization
- **Git** - Version control

## 📋 Prerequisites

- Python 3.8 or higher
- Node.js 14+ and npm/yarn
- Docker (optional, for containerized deployment)
- A server with log files to monitor (e.g., NGINX)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Maddyy23/Server-Shepherd.git
cd server-shepherd
```

### 2. Backend Setup
```bash
cd server

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # (Windows)
source venv/bin/activate  # (Mac/Linux)

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Log Agent Setup
```bash
cd agent

# Install dependencies
pip install -r requirements.txt

# Configure your log file path in config.py
# Run the agent
python agent.py --log-file /path/to/your/logfile --server localhost:8000
```

### 4. Frontend Setup
```bash
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`

## 🐳 Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📖 Usage

1. **Start the Backend**: Launch the FastAPI server to receive and process log data
2. **Deploy the Agent**: Run the log agent on your target server pointing to your log file
3. **Open Dashboard**: Access the web interface to see your sheep flock
4. **Monitor in Real-time**: Watch as new requests appear as sheep
   - Green/happy sheep = successful requests (2xx status codes)
   - Red/fallen sheep = errors (4xx, 5xx status codes)
5. **Interact**: Click on error sheep to view details and acknowledge issues

## 🎮 Gamification Features

- **Status-based Animations**: Sheep behavior reflects log status
- **Interactive Acknowledgment**: Click to "heal" error sheep
- **Real-time Metrics**: Counters for total requests and error rates
- **Visual Patterns**: Spot anomalies at a glance through flock behavior

## 📊 Project Phases

This project was implemented in four phases:

1. **Phase 1**: Log streaming infrastructure (agent → backend)
2. **Phase 2**: Visualization foundation with basic shapes
3. **Phase 3**: Gamification with sheep sprites and interactions
4. **Phase 4**: Polish, deployment, and documentation

## 🔧 Configuration

### Agent Configuration

Edit `agent/config.py`:
```python
LOG_FILE_PATH = "/var/log/nginx/access.log"
SERVER_HOST = "localhost"
SERVER_PORT = 8000
POLL_INTERVAL = 0.1  # seconds
```

### Backend Configuration

Edit `backend/config.py`:
```python
WEBSOCKET_HEARTBEAT = 30  # seconds
MAX_CONNECTIONS = 100
LOG_RETENTION = 1000  # number of logs to keep in memory
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Developed during an internship project
- Inspired by the need to make server monitoring more intuitive and engaging
- Based on the implementation document for gamified log monitoring

## 🔮 Future Enhancements

- Support for multiple log formats (Apache, custom application logs)
- Historical log analysis and replay
- Advanced alerting rules and notifications
- Mobile responsive design
- Multi-server support with separate flocks
- Customizable sheep appearances and behaviors
- Export functionality for reports

---

**Note**: This is a monitoring visualization tool. For production environments, use in conjunction with traditional monitoring solutions.
