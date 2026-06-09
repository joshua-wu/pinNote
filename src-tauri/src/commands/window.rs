use serde::{Deserialize, Serialize};
use std::fs;
use tauri::{command, AppHandle, Manager};

use crate::config;

#[derive(Debug, Serialize, Deserialize)]
pub struct WindowState {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    pub is_outline_open: bool,
}

#[command]
pub fn set_always_on_top(app: AppHandle, pinned: bool) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or("Window not found")?;
    window
        .set_always_on_top(pinned)
        .map_err(|e| format!("Failed to set always on top: {}", e))?;

    let mut cfg = config::load_config();
    cfg.is_pinned = Some(pinned);
    config::save_config(&cfg)?;
    Ok(())
}

#[command]
pub fn load_window_state() -> Result<Option<WindowState>, String> {
    let path = config::config_dir()?.join("window-state.json");
    match fs::read_to_string(&path) {
        Ok(contents) => {
            let state: WindowState =
                serde_json::from_str(&contents).map_err(|e| format!("Parse error: {}", e))?;
            Ok(Some(state))
        }
        Err(_) => Ok(None),
    }
}

#[command]
pub fn save_window_state(state: WindowState) -> Result<(), String> {
    let dir = config::ensure_config_dir()?;
    let path = dir.join("window-state.json");
    let json =
        serde_json::to_string_pretty(&state).map_err(|e| format!("Serialize error: {}", e))?;
    fs::write(path, json).map_err(|e| format!("Write error: {}", e))?;
    Ok(())
}

#[command]
pub fn load_app_config() -> Result<config::AppConfig, String> {
    Ok(config::load_config())
}

#[command]
pub fn save_app_config(config_data: config::AppConfig) -> Result<(), String> {
    config::save_config(&config_data)
}
