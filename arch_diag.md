# DistDrive Architecture Overview

Here is the complete start-to-finish architectural diagram of our newly constructed geo-distributed system. It visually breaks down everything from the incoming tunnel traffic down to the low-level Spark analytics engine.

```mermaid
flowchart TD
    %% Define Styles
    classDef client fill:#3b82f6,stroke:#1e40af,stroke-width:2px,color:#fff,rx:8px,ry:8px;
    classDef frontend fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff,rx:8px,ry:8px;
    classDef proxy fill:#8b5cf6,stroke:#5b21b6,stroke-width:2px,color:#fff,rx:8px,ry:8px;
    classDef gateway fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:#fff,rx:8px,ry:8px;
    classDef node fill:#ef4444,stroke:#b91c1c,stroke-width:2px,color:#fff,rx:8px,ry:8px;
    classDef storage fill:#64748b,stroke:#334155,stroke-width:2px,color:#fff,rx:8px,ry:8px;
    classDef db fill:#0ea5e9,stroke:#0369a1,stroke-width:2px,color:#fff,rx:8px,ry:8px;
    classDef spark fill:#f97316,stroke:#c2410c,stroke-width:2px,color:#fff,rx:8px,ry:8px;

    %% Client Layer
    Client["Web Browser\nClient"]:::client

    %% Frontend Proxy Layer
    subgraph Edge Layer
        Ngrok("Tunnels (Ngrok/Localhost)")
        UI["React Application\nUI Components"]:::frontend
        ProxyServer["Uvicorn Frontend Proxy\nPort: 3000"]:::proxy
    end

    %% Gateway Layer
    subgraph Load Balancer
        Gateway["FastAPI Gateway Router\nPort: 8000"]:::gateway
    end

    %% Storage Nodes Layer (The Ring)
    subgraph Node Storage Ring
        Node1["Node Server\nPort: 8001"]:::node
        Node2["Node Server\nPort: 8002"]:::node
        Node3["Node Server\nPort: 8003"]:::node
        
        Disk1[("Local OS Storage\n(/storage/node_8001)")]:::storage
        Disk2[("Local OS Storage\n(/storage/node_8002)")]:::storage
        Disk3[("Local OS Storage\n(/storage/node_8003)")]:::storage

        Node1 -. "P2P Delete / Download Proxies" .-> Node2
        Node2 -. "P2P Delete / Download Proxies" .-> Node3
        Node1 -. "P2P Delete / Download Proxies" .-> Node3
    end

    %% Data Layer
    subgraph Global Cloud State
        MongoDB[("MongoDB Atlas")]:::db
        Users[("users")]:::db
        Files[("files")]:::db
        Logs[("access_logs")]:::db
        Analytics[("analytics")]:::db
        
        MongoDB --- Users
        MongoDB --- Files
        MongoDB --- Logs
        MongoDB --- Analytics
    end

    %% Analytics Layer
    subgraph Telemetry Engine
        SparkJob(["Apache Spark Engine\n(PyArrow + JVM 17 Daemon)"]):::spark
    end

    %% Relationships Definition
    Client <-->|"HTTP / HTTPS"| Ngrok
    Ngrok <--> ProxyServer
    ProxyServer -->|"Serves index.html"| UI
    ProxyServer <-->|"/api/* requests"| Gateway
    
    Gateway -->|"Random Sub-route"| Node1
    Gateway -->|"Random Sub-route"| Node2
    Gateway -->|"Random Sub-route"| Node3

    Node1 <-->|"Disk I/O"| Disk1
    Node2 <-->|"Disk I/O"| Disk2
    Node3 <-->|"Disk I/O"| Disk3

    Node1 <-->|"JWT / State Management"| MongoDB
    Node2 <-->|"JWT / State Management"| MongoDB
    Node3 <-->|"JWT / State Management"| MongoDB

    SparkJob -->|"30-Second Polling"| Files
    SparkJob -->|"30-Second Polling"| Logs
    SparkJob -->|"Write Aggregations"| Analytics
```

### Request Lifecycle Examples

1. **Authentication:** The `ProxyServer` handles your React app's login. The request bounces evenly through the `Gateway` onto a single random `Node Server`. That node uses `bcrypt` cryptographic hashing against the `Users` MongoDB collection and bounces a JWT token back up the chain.
2. **Uploading:** A large file is continuously buffered through the ASGI pipelines over the `Gateway` directly into `Node 2`. `Node 2` saves the raw data dynamically arrayed into `Disk 2` and pushes global metadata references to the `Files` MongoDB collection.
3. **Downloading/Deleting:** The client asks to access a specific document. `Gateway` unexpectedly routes the call incorrectly to `Node 3`, but `Node 3` detects the file rests logically inside `Node 2`. Utilizing the P2P proxy routes, `Node 3` seamlessly handshakes with `Node 2` across their underlying infrastructure layers to extract or irreversibly wipe the memory entirely unseen by the end-user.
4. **Analytics Background Loop:** Completely independent of user demand, your `Spark Engine` loops continuously over raw Big Data chunks pulled straight out of `Logs` and `Files`. It processes the metrics rapidly across Arrow streams and maps the calculations exclusively targeting the `Analytics` table for frontend API retrievals!
