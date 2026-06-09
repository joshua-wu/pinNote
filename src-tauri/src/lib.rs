mod commands;
mod config;

use commands::{file, wal, window};
use tauri::menu::{Menu, MenuItem, Submenu};
use tauri::{Emitter, Manager};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            let shortcut = Shortcut::new(Some(Modifiers::CONTROL), Code::Space);
            let app_handle = app.handle().clone();
            app.global_shortcut().on_shortcut(shortcut, move |_, _, _| {
                if let Some(win) = app_handle.get_webview_window("main") {
                    if win.is_visible().unwrap_or(false) {
                        let _ = win.hide();
                    } else {
                        let _ = win.show();
                        let _ = win.set_focus();
                    }
                }
            }).unwrap();
            let menu = Menu::with_items(
                app,
                &[
                    &Submenu::with_items(
                        app,
                        "pinNote",
                        true,
                        &[
                            &MenuItem::with_id(app, "about", "About pinNote", true, None::<&str>)?,
                            &MenuItem::with_id(app, "quit", "Quit", true, Some("CmdOrCtrl+Q"))?,
                        ],
                    )?,
                    &Submenu::with_items(
                        app,
                        "File",
                        true,
                        &[
                            &MenuItem::with_id(app, "new", "New", true, Some("CmdOrCtrl+N"))?,
                            &MenuItem::with_id(app, "open", "Open", true, Some("CmdOrCtrl+O"))?,
                            &MenuItem::with_id(app, "save", "Save", true, Some("CmdOrCtrl+S"))?,
                            &MenuItem::with_id(
                                app,
                                "save_as",
                                "Save As…",
                                true,
                                Some("CmdOrCtrl+Shift+S"),
                            )?,
                        ],
                    )?,
                    &Submenu::with_items(
                        app,
                        "Edit",
                        true,
                        &[
                            &MenuItem::with_id(app, "undo", "Undo", true, Some("CmdOrCtrl+Z"))?,
                            &MenuItem::with_id(
                                app,
                                "redo",
                                "Redo",
                                true,
                                Some("CmdOrCtrl+Shift+Z"),
                            )?,
                            &MenuItem::with_id(app, "cut", "Cut", true, Some("CmdOrCtrl+X"))?,
                            &MenuItem::with_id(app, "copy", "Copy", true, Some("CmdOrCtrl+C"))?,
                            &MenuItem::with_id(app, "paste", "Paste", true, Some("CmdOrCtrl+V"))?,
                            &MenuItem::with_id(app, "find", "Find", true, Some("CmdOrCtrl+F"))?,
                            &MenuItem::with_id(
                                app,
                                "replace",
                                "Find and Replace",
                                true,
                                Some("CmdOrCtrl+Shift+F"),
                            )?,
                        ],
                    )?,
                    &Submenu::with_items(
                        app,
                        "Format",
                        true,
                        &[
                            &MenuItem::with_id(app, "bold", "Bold", true, Some("CmdOrCtrl+B"))?,
                            &MenuItem::with_id(
                                app,
                                "italic",
                                "Italic",
                                true,
                                Some("CmdOrCtrl+I"),
                            )?,
                            &MenuItem::with_id(app, "code", "Code", true, Some("CmdOrCtrl+E"))?,
                            &MenuItem::with_id(
                                app,
                                "strikethrough",
                                "Strikethrough",
                                true,
                                Some("CmdOrCtrl+Shift+X"),
                            )?,
                        ],
                    )?,
                    &Submenu::with_items(
                        app,
                        "View",
                        true,
                        &[
                            &MenuItem::with_id(
                                app,
                                "always_on_top",
                                "Always on Top",
                                true,
                                Some("CmdOrCtrl+Shift+T"),
                            )?,
                            &MenuItem::with_id(
                                app,
                                "outline",
                                "Outline",
                                true,
                                Some("CmdOrCtrl+Shift+O"),
                            )?,
                            &MenuItem::with_id(
                                app,
                                "word_count",
                                "Word Count",
                                true,
                                Some("CmdOrCtrl+Shift+W"),
                            )?,
                            &MenuItem::with_id(
                                app,
                                "toggle_theme",
                                "Toggle Theme",
                                true,
                                Some("CmdOrCtrl+Shift+D"),
                            )?,
                            &MenuItem::with_id(
                                app,
                                "font_small",
                                "Font: Small (13px)",
                                true,
                                None::<&str>,
                            )?,
                            &MenuItem::with_id(
                                app,
                                "font_medium",
                                "Font: Medium (14px)",
                                true,
                                None::<&str>,
                            )?,
                            &MenuItem::with_id(
                                app,
                                "font_large",
                                "Font: Large (16px)",
                                true,
                                None::<&str>,
                            )?,
                            &MenuItem::with_id(
                                app,
                                "font_xlarge",
                                "Font: X-Large (18px)",
                                true,
                                None::<&str>,
                            )?,
                            &MenuItem::with_id(
                                app,
                                "spacing_compact",
                                "Spacing: Compact",
                                true,
                                None::<&str>,
                            )?,
                            &MenuItem::with_id(
                                app,
                                "spacing_normal",
                                "Spacing: Normal",
                                true,
                                None::<&str>,
                            )?,
                            &MenuItem::with_id(
                                app,
                                "spacing_relaxed",
                                "Spacing: Relaxed",
                                true,
                                None::<&str>,
                            )?,
                            &MenuItem::with_id(
                                app,
                                "opacity_100",
                                "Opacity: 100%",
                                true,
                                None::<&str>,
                            )?,
                            &MenuItem::with_id(
                                app,
                                "opacity_90",
                                "Opacity: 90%",
                                true,
                                None::<&str>,
                            )?,
                            &MenuItem::with_id(
                                app,
                                "opacity_80",
                                "Opacity: 80%",
                                true,
                                None::<&str>,
                            )?,
                            &MenuItem::with_id(
                                app,
                                "opacity_70",
                                "Opacity: 70%",
                                true,
                                None::<&str>,
                            )?,
                        ],
                    )?,
                ],
            )?;

            app.set_menu(menu)?;
            Ok(())
        })
        .on_menu_event(|app, event| {
            let id = event.id.0.as_str();
            if id == "quit" {
                app.exit(0);
                return;
            }
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.emit("menu-event", id);
            }
        })
        .invoke_handler(tauri::generate_handler![
            file::read_file,
            file::save_file,
            window::set_always_on_top,
            window::load_window_state,
            window::save_window_state,
            window::load_app_config,
            window::save_app_config,
            wal::wal_append,
            wal::wal_recover,
            wal::wal_clear,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
