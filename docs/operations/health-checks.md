# System Health Checks

**Document Version:** 1.0  
**Status:** Active  
**Component Scope:** Runtime Health Probe (`/api/health`)

---

## 1. System Health Probing (`/api/health`)

The application exposes a lightweight, non-blocking health probe endpoint at `/api/health` designed for container orchestrator readiness/liveness checks (e.g., Docker Compose, Kubernetes, or edge reverse proxies).

### 1.1 Metrics Monitored

| Metric                  | Target Threshold               | Description                                   |
| :---------------------- | :----------------------------- | :-------------------------------------------- |
| **Status**              | `healthy` / `degraded`         | Overall application operational state         |
| **Uptime**              | Continuous (seconds)           | Duration since Node.js process initialization |
| **Memory (Heap Used)**  | `< 85%` of allocated heap      | V8 JavaScript heap consumption                |
| **Memory (RSS)**        | Monitored                      | Resident Set Size memory footprint            |
| **Event Loop Lag**      | `< 100ms`                      | Latency in Node.js libuv event loop iteration |
| **Database Connection** | `ok` (if active DB configured) | Live ping to primary database or ORM client   |

### 1.2 Health Probe Response Schema

```json
{
  "status": "healthy",
  "timestamp": "2026-09-14T09:30:00.000Z",
  "uptime": 3600,
  "checks": {
    "memory": {
      "status": "pass",
      "heapUsedBytes": 52428800,
      "heapTotalBytes": 104857600
    },
    "eventLoop": {
      "status": "pass",
      "lagMs": 4.2
    },
    "database": {
      "status": "pass",
      "latencyMs": 12
    }
  }
}
```
