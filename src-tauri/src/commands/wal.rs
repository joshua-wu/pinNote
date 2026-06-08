use std::fs::{self, OpenOptions};
use std::io::Write;
use tauri::command;

use crate::config;

fn wal_dir() -> Result<std::path::PathBuf, String> {
    let dir = config::config_dir()?.join("wal");
    fs::create_dir_all(&dir).map_err(|e| format!("Could not create WAL directory: {}", e))?;
    Ok(dir)
}

fn wal_path() -> Result<std::path::PathBuf, String> {
    Ok(wal_dir()?.join("current.wal"))
}

#[command]
pub fn wal_append(content: String, timestamp: f64) -> Result<(), String> {
    let path = wal_path()?;
    let entry = serde_json::json!({
        "content": content,
        "timestamp": timestamp,
    });
    let mut line = serde_json::to_string(&entry).map_err(|e| format!("Serialize error: {}", e))?;
    line.push('\n');

    let mut file = OpenOptions::new()
        .create(true)
        .append(true)
        .open(&path)
        .map_err(|e| format!("Failed to open WAL: {}", e))?;

    file.write_all(line.as_bytes())
        .map_err(|e| format!("Failed to write WAL: {}", e))?;
    file.sync_all()
        .map_err(|e| format!("Failed to fsync WAL: {}", e))?;

    Ok(())
}

#[derive(serde::Serialize)]
pub struct WalRecovery {
    pub content: Option<String>,
    pub timestamp: Option<f64>,
    pub recovered: bool,
}

#[command]
pub fn wal_recover() -> Result<WalRecovery, String> {
    let path = wal_path()?;
    match fs::read_to_string(&path) {
        Ok(data) => {
            let mut latest_content: Option<String> = None;
            let mut latest_ts: f64 = 0.0;

            for line in data.lines() {
                if line.trim().is_empty() {
                    continue;
                }
                if let Ok(entry) = serde_json::from_str::<serde_json::Value>(line) {
                    let ts = entry["timestamp"].as_f64().unwrap_or(0.0);
                    if ts >= latest_ts {
                        latest_ts = ts;
                        latest_content = entry["content"].as_str().map(|s| s.to_string());
                    }
                }
            }

            match latest_content {
                Some(content) => Ok(WalRecovery {
                    content: Some(content),
                    timestamp: Some(latest_ts),
                    recovered: true,
                }),
                None => Ok(WalRecovery {
                    content: None,
                    timestamp: None,
                    recovered: false,
                }),
            }
        }
        Err(_) => Ok(WalRecovery {
            content: None,
            timestamp: None,
            recovered: false,
        }),
    }
}

#[command]
pub fn wal_clear() -> Result<(), String> {
    let path = wal_path()?;
    if path.exists() {
        fs::remove_file(&path).map_err(|e| format!("Failed to clear WAL: {}", e))?;
    }
    Ok(())
}
