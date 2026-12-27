use tauri::{Emitter, Manager};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

#[tauri::command]
fn set_stealth_mode(window: tauri::WebviewWindow, enabled: bool) -> Result<(), String> {
    window
        .set_content_protected(enabled)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn set_click_through(window: tauri::WebviewWindow, ignore: bool) -> Result<(), String> {
    window
        .set_ignore_cursor_events(ignore)
        .map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            let main_window = app.get_webview_window("main").unwrap();

            // 1. Hide from screen shares (Zoom, Meet, Teams, OBS) immediately on launch
            let _ = main_window.set_content_protected(true);

            // 2. Register Global Shortcuts (e.g., Alt+H to toggle visibility, Alt+Enter to trigger AI)
            let toggle_shortcut = Shortcut::new(Some(Modifiers::ALT), Code::KeyH);
            let trigger_shortcut = Shortcut::new(Some(Modifiers::ALT), Code::Enter);

            app.handle().plugin(
                tauri_plugin_global_shortcut::Builder::new()
                    .with_handler(move |app, shortcut, event| {
                        if event.state() == ShortcutState::Pressed {
                            let win = app.get_webview_window("main").unwrap();
                            if shortcut == &toggle_shortcut {
                                if win.is_visible().unwrap_or(false) {
                                    let _ = win.hide();
                                } else {
                                    let _ = win.show();
                                }
                            } else if shortcut == &trigger_shortcut {
                                // Emit event to React frontend to generate answer immediately
                                let _ = win.emit("trigger-copilot", ());
                            }
                        }
                    })
                    .build(),
            )?;

            app.global_shortcut().register(toggle_shortcut)?;
            app.global_shortcut().register(trigger_shortcut)?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            set_stealth_mode,
            set_click_through
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
