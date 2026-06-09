import { invoke } from "@tauri-apps/api/core";

export function readFile(path: string): Promise<string> {
  return invoke<string>("read_file", { path });
}

export function saveFile(path: string, content: string): Promise<void> {
  return invoke("save_file", { path, content });
}

export function setAlwaysOnTop(pinned: boolean): Promise<void> {
  return invoke("set_always_on_top", { pinned });
}

export function walAppend(content: string, timestamp: number): Promise<void> {
  return invoke("wal_append", { content, timestamp });
}

export interface WalRecovery {
  content: string | null;
  timestamp: number | null;
  recovered: boolean;
}

export function walRecover(): Promise<WalRecovery> {
  return invoke<WalRecovery>("wal_recover");
}

export function walClear(): Promise<void> {
  return invoke("wal_clear");
}

export interface WindowState {
  x: number;
  y: number;
  width: number;
  height: number;
  is_outline_open: boolean;
}

export function loadWindowState(): Promise<WindowState | null> {
  return invoke<WindowState | null>("load_window_state");
}

export function saveWindowState(state: WindowState): Promise<void> {
  return invoke("save_window_state", { state });
}

export interface AppConfig {
  theme: string | null;
  is_pinned: boolean | null;
  font_size: number | null;
  line_spacing: number | null;
  opacity: number | null;
}

export function loadAppConfig(): Promise<AppConfig> {
  return invoke<AppConfig>("load_app_config");
}

export function saveAppConfig(configData: AppConfig): Promise<void> {
  return invoke("save_app_config", { configData });
}
