"use client";

import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

interface StealthOverlayProps {
  transcript: string;
  answer: string;
  isListening: boolean;
  loading: boolean;
  onToggleListen: () => void;
  onGenerate: () => void;
}

export default function StealthOverlay({
  transcript,
  answer,
  isListening,
  loading,
  onToggleListen,
  onGenerate,
}: StealthOverlayProps) {
  const [opacity, setOpacity] = useState(0.88);
  const [stealthActive, setStealthActive] = useState(true);

  useEffect(() => {
    // Listen for Alt+Enter global hotkey from Rust backend
    const unlisten = listen("trigger-copilot", () => {
      onGenerate();
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, [onGenerate]);

  const toggleStealth = async () => {
    const nextState = !stealthActive;
    await invoke("set_stealth_mode", { enabled: nextState });
    setStealthActive(nextState);
  };

  return (
    <div
      style={{ backgroundColor: `rgba(9, 13, 22, ${opacity})` }}
      className="h-screen w-screen rounded-2xl border border-slate-700/60 backdrop-blur-xl text-slate-100 flex flex-col overflow-hidden select-none"
    >
      {/* Draggable Custom Header */}
      <div
        data-tauri-drag-region
        className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800/80 cursor-move"
      >
        <div className="flex items-center gap-2 pointer-events-none">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              stealthActive
                ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                : "bg-amber-400"
            }`}
          />
          <span className="text-xs font-semibold tracking-wide text-slate-300">
            {stealthActive ? "STEALTH ON" : "VISIBLE IN SHARE"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Opacity Slider */}
          <input
            type="range"
            min="0.35"
            max="0.98"
            step="0.05"
            value={opacity}
            onChange={(e) => setOpacity(parseFloat(e.target.value))}
            className="w-16 accent-emerald-400 cursor-pointer"
            title="Adjust HUD Opacity"
          />
          <button
            onClick={toggleStealth}
            className="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            {stealthActive ? "Protected" : "Unprotected"}
          </button>
        </div>
      </div>

      {/* Live Question Ticker */}
      <div className="px-4 py-2 bg-slate-950/50 border-b border-slate-800/60 flex items-center justify-between gap-2">
        <p className="text-xs text-slate-400 truncate flex-1">
          {transcript || "Listening for interviewer..."}
        </p>
        <button
          onClick={onToggleListen}
          className={`text-xs px-2.5 py-1 rounded font-medium ${
            isListening
              ? "bg-red-500/20 text-red-400 border border-red-500/40"
              : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
          }`}
        >
          {isListening ? "Stop" : "Mic On"}
        </button>
      </div>

      {/* Glanceable AI Response Feed */}
      <div className="flex-1 p-4 overflow-y-auto space-y-2 text-sm leading-relaxed">
        {loading ? (
          <div className="text-xs text-emerald-400 animate-pulse">
            Synthesizing talking points...
          </div>
        ) : (
          <div className="whitespace-pre-line text-slate-100 font-normal">
            {answer ||
              "Press Alt + Enter anytime to generate an instant response."}
          </div>
        )}
      </div>

      {/* Shortcut Legend Footer */}
      <div className="px-4 py-1.5 bg-slate-950/70 border-t border-slate-800/60 flex justify-between text-[10px] text-slate-500">
        <span>Alt + Enter: Answer</span>
        <span>Alt + H: Hide/Show HUD</span>
      </div>
    </div>
  );
}
