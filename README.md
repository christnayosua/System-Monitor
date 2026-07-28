# System Monitor Widget

System Monitor Widget is a high-performance, minimalist desktop widget designed for real-time monitoring of system resource usage. Built with **Tauri v2** and **Rust** for the core engine, coupled with modern web standards (Vanilla HTML5, CSS3 Glassmorphism, and Chart.js), it offers low memory footprint and high responsiveness.

## Key Features

- **Real-Time Resource Tracking**: Monitors CPU and RAM usage with instant visual indicators and doughnut telemetry charts.
- **Window Management Controls**: Dedicated close and minimize controls integrated seamlessly into a frameless glassmorphism title bar.
- **Process Management & Termination**: Displays top resource-consuming processes sorted by CPU or RAM, with instant process termination capabilities.
- **Process Filtering**: Search bar to quickly locate and inspect specific running processes by name or PID.
- **Monitoring Control**: Ability to pause and resume real-time metrics updates to optimize system resources when needed.
- **Autostart Integration**: Option to launch automatically upon system boot.
- **Frameless Glassmorphism UI**: Floating overlay with transparent background, drag-region support, and always-on-top window placement.

## Technology Stack

- **Framework**: Tauri v2
- **Backend Core**: Rust (sysinfo library)
- **Frontend Engine**: HTML5, Vanilla JavaScript (ES6+), CSS3
- **Visualization**: Chart.js
- **Fonts**: Google Fonts (Inter)

## Architecture

The system operates via a decoupled architecture:
1. **Rust Core**: Interfaces with the operating system kernel using `sysinfo` to aggregate telemetry and execute process termination calls.
2. **IPC Protocol**: Commands (`get_system_metrics`, `get_processes`, `kill_process`, `minimize_window`, `close_window`) handle asynchronous data exchange between Rust and the JavaScript frontend.
3. **Frontend Presentation**: Renders responsive UI components, live updates, and user interaction modals.

## Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **Rust Toolchain**: Cargo v1.75.0 or higher
- **C++ Build Tools**: Visual Studio C++ Build Tools (Windows)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/christnayosua/System-Monitor.git
   cd System-Monitor
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run in development mode:
   ```bash
   npm run tauri dev
   ```

4. Build production binary:
   ```bash
   npm run tauri build
   ```

The compiled application binary will be located in `src-tauri/target/release/`.

## License

This project is licensed under the MIT License.
