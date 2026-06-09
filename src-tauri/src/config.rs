use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Serialize, Deserialize, Default)]
pub struct AppConfig {
    pub theme: Option<String>,
    pub is_pinned: Option<bool>,
    pub font_size: Option<f64>,
    pub line_spacing: Option<f64>,
    pub opacity: Option<f64>,
}

pub fn config_dir() -> Result<PathBuf, String> {
    let home = dirs::home_dir().ok_or_else(|| "Could not find home directory".to_string())?;
    Ok(home.join(".pinnote"))
}

pub fn ensure_config_dir() -> Result<PathBuf, String> {
    let dir = config_dir()?;
    fs::create_dir_all(&dir).map_err(|e| format!("Could not create config directory: {}", e))?;
    Ok(dir)
}

pub fn load_config() -> AppConfig {
    let path = match config_dir() {
        Ok(dir) => dir.join("config.json"),
        Err(_) => return AppConfig::default(),
    };
    match fs::read_to_string(&path) {
        Ok(contents) => serde_json::from_str(&contents).unwrap_or_default(),
        Err(_) => AppConfig::default(),
    }
}

pub fn save_config(config: &AppConfig) -> Result<(), String> {
    let dir = ensure_config_dir()?;
    let path = dir.join("config.json");
    let json = serde_json::to_string_pretty(config)
        .map_err(|e| format!("Could not serialize config: {}", e))?;
    fs::write(path, json).map_err(|e| format!("Could not write config: {}", e))?;
    Ok(())
}
