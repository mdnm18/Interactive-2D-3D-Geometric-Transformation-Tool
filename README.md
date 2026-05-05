# 📐 Interactive 2D & 3D Geometric Transformation Tool

![App Preview](app/assets/favicon.svg)


An interactive, pedagogical web application designed to visualize mathematical 2D and 3D geometric transformations in real-time. Built entirely with vanilla web technologies, this tool bridges the gap between abstract homogeneous coordinates and tangible visual outcomes, making it the perfect companion for learning computer graphics mathematics.

---


## 📁 File Structure Overview

```text
├── app/
│   ├── index.html              # Core application DOM Shell
│   ├── css/                    # Pure CSS Design System
│   │   ├── reset.css           # Resets browser defaults
│   │   ├── design-tokens.css   # Color palette and typography vars
│   │   └── ...                 # Component specific styling
│   ├── js/
│   │   ├── main.js             # Main orchestrator
│   │   ├── core/               # State, Events, and History Logic
│   │   ├── 2d/                 # 2D Geometry, HTML5 Canvas, and 3x3 Math
│   │   ├── 3d/                 # Three.js Scenes and 4x4 Math
│   │   └── ui/                 # DOM manipulators (Tabs, Toasts, Matrices)
│   └── assets/                 # SVGs and Exports
└── README.md                   # Project Documentation
```

---

## 🚀 Features

### 2D Transformations
* **Translation:** Manipulate shapes along the X and Y axes independently.
* **Rotation:** Rotate geometry around the origin, the shape's centroid, or any custom arbitrary coordinate.
* **Scaling:** Apply uniform scaling to preserve aspect ratio, or non-uniform scaling to stretch.
* **Reflection:** Reflect shapes across the X-axis, Y-axis, or diagonal lines ($Y = X$, $Y = -X$).
* **Shear:** Skew the shape proportionally along the X or Y axis.
* **Composite Transformation Builder:** Queue multiple operations (e.g., Translate $\rightarrow$ Rotate $\rightarrow$ Scale) to observe the non-commutative nature of matrix multiplication.
* **Custom Polygons:** An interactive draw mode allowing you to click on the canvas to place custom vertices and build your own shapes.

### 3D Transformations
* **Interactive Viewport:** Navigate a 3D scene (orbit, zoom, pan) containing wireframe cubes and pyramids.
* **Translation & Scaling:** Manipulate the object fully in $X, Y, Z$ dimensions.
* **Euler Rotations:** Rotate independently around $X, Y$, and $Z$ axes.
* **Camera Projections:** Toggle instantly between Perspective and Orthographic rendering modes.

### Pedagogical Tools
* **Real-time Matrix Visualization:** Instantly displays the mathematical $3 \times 3$ (2D) or $4 \times 4$ (3D) transformation matrices as you move sliders.
* **Undo / Redo System:** Command-pattern based history allows you to revert or replay transformations.
* **Ghost Projections:** Toggle the visibility of the original, pre-transformed shape as an underlay to compare geometric changes.
* **PNG Export:** Download high-resolution screenshots of the canvas for reports and analysis.

---

## 🛠️ Technical Stack
* **Core:** HTML5, CSS3, ES6 JavaScript Modules (No bundlers like Webpack or Node.js required)
* **2D Engine:** Native `HTML5 Canvas API`
* **3D Engine:** `Three.js` (Loaded dynamically via ES module import maps)
* **Math:** Custom built $3 \times 3$ and $4 \times 4$ homogeneous matrix math libraries.

---

## ⚙️ How to Run
This project requires **zero build steps**.

1. Clone or extract the repository folder to your local machine.
2. Open the `app/` directory.
3. Because ES Modules (`<script type="module">`) have strict CORS policies when loaded via `file://`, it is highly recommended to serve the folder over a local HTTP server.
   * If you have Python installed: run `python3 -m http.server 8000` in the terminal.
   * Or use the "Live Server" extension in VS Code.
4. Open your browser (Google Chrome or Firefox recommended) and navigate to `http://localhost:8000/app/index.html`.
5. *(Note: An internet connection is required on the first load to fetch Three.js from the CDN. Afterwards, it runs locally.)*

---

## 🏗️ System Architecture

The application relies on an Event-Driven MVC architecture, completely decoupling the UI controls from the heavy mathematics and rendering logic.

```mermaid
graph TD
    subgraph Client Layer
        DOM["DOM (index.html)<br>Responsive UI & Canvas Wrappers"]
        CSS["CSS Design System<br>(Tokens, Grid, Animations)"]
    end

    subgraph Core Logic Layer
        Main["main.js<br>(App Bootstrap & Controller)"]
        AppState[("AppState.js<br>(Singleton Global State)")]
        EventBus[s26]
        History["History.js<br>(Command Pattern Undo/Redo)"]
    end

    subgraph 2D Math & Rendering Engine
        Controls2D["Controls2D.js<br>(Slider/Input Bindings)"]
        Transform2D["Transform2D.js<br>(Geometric Operations)"]
        Matrix2D["Matrix2D.js<br>(3x3 Homogeneous Math)"]
        Shape2D["Shape2D.js<br>(Polygon/Centroid Logic)"]
        Canvas2D["Canvas2D.js<br>(Native HTML5 API)"]
    end

    subgraph 3D Math & Rendering Engine
        Controls3D["Controls3D.js<br>(Slider/Input Bindings)"]
        Transform3D["Transform3D.js<br>(Geometric Operations)"]
        Matrix3D["Matrix3D.js<br>(4x4 Homogeneous Math)"]
        Object3D["Object3D.js<br>(Cube/Pyramid Geometries)"]
        Scene3D["Scene3D.js<br>(Three.js Context & Cameras)"]
    end

    subgraph UI Component Managers
        TabManager["TabManager.js<br>(2D/3D Routing)"]
        MatrixPanel["MatrixPanel.js<br>(Real-time Math Vis)"]
        ToastManager["ToastManager.js<br>(Notifications)"]
        ExportManager["ExportManager.js<br>(PNG Extraction)"]
    end

    %% Connections - DOM to Core
    DOM <--> Main
    CSS --> DOM

    %% Connections - Core
    Main --> AppState
    Main --> EventBus
    Main --> History

    %% EventBus driving the subsystems (Decoupling)
    EventBus <--> Controls2D
    EventBus <--> Controls3D
    EventBus <--> MatrixPanel
    EventBus <--> Canvas2D
    EventBus <--> Scene3D

    %% 2D Subsystem Flow
    Controls2D -->|Requests Transform| Transform2D
    Transform2D -->|Computes Math| Matrix2D
    Transform2D -->|Updates Vertices| Shape2D
    Transform2D -->|Renders Path| Canvas2D

    %% 3D Subsystem Flow
    Controls3D -->|Requests Transform| Transform3D
    Transform3D -->|Computes Math| Matrix3D
    Transform3D -->|Updates Mesh| Object3D
    Transform3D -->|Renders WebGL| Scene3D

    %% UI Manager assignments
    Main --> TabManager
    Main --> ToastManager
    Main --> ExportManager
    
    classDef ui fill:#1e2230,stroke:#00e5ff,stroke-width:2px,color:#e8eaf0;
    classDef core fill:#151820,stroke:#ff6b35,stroke-width:2px,color:#e8eaf0;
    classDef math fill:#151820,stroke:#aaff00,stroke-width:2px,color:#e8eaf0;
    classDef engine fill:#151820,stroke:#aaff00,stroke-width:2px,color:#e8eaf0,stroke-dasharray: 5 5;
    
    class DOM,CSS,TabManager,MatrixPanel,ToastManager,ExportManager ui;
    class Main,AppState,EventBus,History core;
    class Transform2D,Matrix2D,Shape2D,Transform3D,Matrix3D,Object3D math;
    class Canvas2D,Scene3D engine;
```

---

## 🔄 Interaction Sequence Diagram
The following sequence details how the application handles a user manipulating a slider (e.g., Rotating a shape), guaranteeing fluid, 60fps mathematical visualization.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Controls as Controls2D.js
    participant EventBus as EventBus.js
    participant Main as main.js
    participant Transform as Transform2D.js
    participant Matrix as Matrix2D.js
    participant Canvas as Canvas2D.js
    participant Panel as MatrixPanel.js

    User->>Controls: Adjusts Rotation Slider (e.g., 45°)
    Controls->>EventBus: emit('preview-transform-2d', { angle: 45 })
    EventBus->>Main: Captures 'preview' event
    Main->>Transform: computeTransform2D(vertices, params)
    Transform->>Matrix: Generate rotation matrix R(45°)
    Matrix-->>Transform: Returns 3x3 Matrix
    Transform->>Transform: Multiply current vertices by Matrix
    Transform-->>Main: Returns { newVertices, matrix, symbolicRows }
    
    par Render Visuals
        Main->>Canvas: render(newVertices)
        Canvas-->>User: Visually updates shape on grid
    and Render Math
        Main->>Panel: updateMatrixPanel2D(matrixData)
        Panel-->>User: Flashes updated DOM matrix equations
    end
```

---
