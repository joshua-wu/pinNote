use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Serialize, Deserialize, Default)]
pub struct AppConfig {
    pub theme: Option<String>,
    pub is_pinned: Option<bool>,
}

pub fn config_dir() -> PathBuf {
    let home = dirs::home_dir().expect("Could not find home directory");
    home.join(".pinnote")
}

pub fn ensure_config_dir() -> PathBuf {
    let dir = config_dir();
    fs::create_dir_all(&dir).expect("Could not create config directory");
    dir
}

pub fn load_config() -> AppConfig {
    let path = config_dir().join("config.json");
    match fs::read_to_string(&path) {
        Ok(contents) => serde_json::from_str(&contents).unwrap_or_default(),
        Err(_) => AppConfig::default(),
    }
}

pub fn save_config(config: &AppConfig) {
    let dir = ensure_config_dir();
    let path = dir.join("config.json");
    let json = serde_json::to_string_pretty(config).expect("Could not serialize config");
    fs::write(path, json).expect("Could not write config");
}
