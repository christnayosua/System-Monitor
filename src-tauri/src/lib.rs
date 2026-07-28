use std::sync::Mutex;
use sysinfo::System;

pub struct SystemState {
    pub sys: Mutex<System>,
}

#[derive(serde::Serialize)]
pub struct SystemMetrics {
    pub cpu: f32,
    pub ram: f32,
    pub used_ram_mb: u64,
    pub total_ram_mb: u64,
}

#[derive(serde::Serialize, Clone)]
pub struct ProcessInfo {
    pub pid: u32,
    pub name: String,
    pub cpu: f32,
    pub memory: u64, // dalam byte
}

#[tauri::command]
fn get_system_metrics(state: tauri::State<SystemState>) -> SystemMetrics {
    let mut sys = state.sys.lock().unwrap();
    sys.refresh_cpu_usage();
    sys.refresh_memory();

    let cpu = sys.global_cpu_info().cpu_usage();
    let total_ram = sys.total_memory();
    let used_ram = sys.used_memory();
    let ram = if total_ram > 0 {
        (used_ram as f32 / total_ram as f32) * 100.0
    } else {
        0.0
    };

    SystemMetrics {
        cpu,
        ram,
        used_ram_mb: used_ram / (1024 * 1024),
        total_ram_mb: total_ram / (1024 * 1024),
    }
}

#[tauri::command]
fn get_processes(
    state: tauri::State<SystemState>,
    sort_by: String,
    limit: usize,
) -> Vec<ProcessInfo> {
    let mut sys = state.sys.lock().unwrap();
    sys.refresh_processes();

    let mut processes: Vec<ProcessInfo> = sys
        .processes()
        .iter()
        .map(|(pid, process)| {
            let pid_val = pid.to_string().parse::<u32>().unwrap_or(0);
            ProcessInfo {
                pid: pid_val,
                name: process.name().to_string(),
                cpu: process.cpu_usage(),
                memory: process.memory(),
            }
        })
        .collect();

    if sort_by == "cpu" {
        processes.sort_by(|a, b| {
            b.cpu
                .partial_cmp(&a.cpu)
                .unwrap_or(std::cmp::Ordering::Equal)
        });
    } else {
        processes.sort_by(|a, b| b.memory.cmp(&a.memory));
    }

    processes.into_iter().take(limit).collect()
}

#[tauri::command]
fn kill_process(state: tauri::State<SystemState>, pid: u32) -> Result<(), String> {
    let sys = state.sys.lock().unwrap();

    let pid_usize = pid as usize;
    let sys_pid = sysinfo::Pid::from(pid_usize);

    if let Some(process) = sys.process(sys_pid) {
        if process.kill() {
            Ok(())
        } else {
            Err("Gagal mematikan proses. Kemungkinan masalah hak akses.".to_string())
        }
    } else {
        Err("Proses tidak ditemukan.".to_string())
    }
}

#[tauri::command]
fn minimize_window(window: tauri::Window) -> Result<(), String> {
    window.minimize().map_err(|e| e.to_string())
}

#[tauri::command]
fn close_window(window: tauri::Window) -> Result<(), String> {
    window.close().map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut sys = System::new_all();
    sys.refresh_cpu_usage();

    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::Builder::new().build())
        .manage(SystemState {
            sys: Mutex::new(sys),
        })
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            get_system_metrics,
            get_processes,
            kill_process,
            minimize_window,
            close_window
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

