mod commands;
mod config;

use commands::{file, wal, window};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            file::read_file,
            file::save_file,
            window::set_always_on_top,
            window::load_window_state,
            window::save_window_state,
            window::load_app_config,
            wal::wal_append,
            wal::wal_recover,
            wal::wal_clear,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
