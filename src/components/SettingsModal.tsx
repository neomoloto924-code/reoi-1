import React, { useState, useEffect } from "react";
import { X, Save, RotateCcw } from "lucide-react";

export interface UserSettings {
  alertThreshold: number;
  visibleAssets: string[];
}

export const DEFAULT_SETTINGS: UserSettings = {
  alertThreshold: 75,
  visibleAssets: ['XAUUSD', 'NASDAQ', 'US30', 'USOIL', 'BTCUSD']
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSave: (settings: UserSettings) => void;
}

const ALL_ASSETS = ['XAUUSD', 'NASDAQ', 'US30', 'USOIL', 'BTCUSD'];

export function SettingsModal({ isOpen, onClose, settings, onSave }: SettingsModalProps) {
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);

  useEffect(() => {
    if (isOpen) {
      setLocalSettings(settings);
    }
  }, [isOpen, settings]);

  // Handle Esc key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleToggleAsset = (asset: string) => {
    setLocalSettings(prev => ({
      ...prev,
      visibleAssets: prev.visibleAssets.includes(asset)
        ? prev.visibleAssets.filter(a => a !== asset)
        : [...prev.visibleAssets, asset]
    }));
  };

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div 
        role="dialog" 
        aria-modal="true" 
        aria-labelledby="settings-modal-title"
        className="bg-[#111] border border-[#333] rounded-xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="flex justify-between items-center p-6 border-b border-[#222]">
          <h2 id="settings-modal-title" className="text-lg font-medium tracking-widest text-[#E0E0E0] uppercase">System Config</h2>
          <button 
            onClick={onClose} 
            className="text-[#888] hover:text-[#E0E0E0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#888] rounded p-1"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-8 flex-1 overflow-y-auto">
          <section>
            <div className="flex justify-between items-center mb-4">
              <h3 id="threshold-label" className="text-sm tracking-widest uppercase text-[#888] font-semibold">Alert Threshold</h3>
              <span className="text-lg text-[#E0E0E0] font-light" aria-hidden="true">{localSettings.alertThreshold}%</span>
            </div>
            <input 
              type="range" 
              min="50" max="100" 
              value={localSettings.alertThreshold}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, alertThreshold: parseInt(e.target.value) }))}
              aria-labelledby="threshold-label"
              className="w-full h-1.5 bg-[#333] rounded-lg appearance-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#888]"
              style={{
                background: `linear-gradient(to right, #888 ${((localSettings.alertThreshold - 50) / 50) * 100}%, #222 ${((localSettings.alertThreshold - 50) / 50) * 100}%)`
              }}
            />
            <style>{`
              input[type='range']::-webkit-slider-thumb {
                appearance: none;
                width: 16px;
                height: 16px;
                background: #E0E0E0;
                border-radius: 50%;
                cursor: pointer;
              }
            `}</style>
            <p className="text-xs text-[#999] mt-3 leading-relaxed">Conviction level required to trigger high-impact visual pulses and alerts.</p>
          </section>

          <section>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm tracking-widest uppercase text-[#888] font-semibold">Monitored Assets</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setLocalSettings(prev => ({ ...prev, visibleAssets: ALL_ASSETS }))}
                  className="text-xs uppercase tracking-widest text-[#666] hover:text-[#E0E0E0] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#888] rounded px-1 cursor-pointer"
                >
                  All
                </button>
                <span className="text-[#333]">/</span>
                <button
                  onClick={() => setLocalSettings(prev => ({ ...prev, visibleAssets: [] }))}
                  className="text-xs uppercase tracking-widest text-[#666] hover:text-[#E0E0E0] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#888] rounded px-1 cursor-pointer"
                >
                  None
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3" role="group" aria-label="Monitored Assets">
              {ALL_ASSETS.map(asset => (
                <label key={asset} className={`flex items-center gap-3 p-3 border rounded transition-all cursor-pointer ${localSettings.visibleAssets.includes(asset) ? 'border-[#555] bg-[#1a1a1a]' : 'border-[#222] hover:border-[#444]'}`}>
                  <input 
                    type="checkbox" 
                    className="sr-only"
                    checked={localSettings.visibleAssets.includes(asset)}
                    onChange={() => handleToggleAsset(asset)}
                    aria-label={`Monitor ${asset}`}
                  />
                  <div className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors shrink-0 ${localSettings.visibleAssets.includes(asset) ? 'bg-[#888] border-[#888]' : 'border-[#444] bg-[#0A0A0A]'}`}>
                    {localSettings.visibleAssets.includes(asset) && <div className="w-2 h-2 bg-[#111] rounded-[1px]" aria-hidden="true" />}
                  </div>
                  <span className={`text-sm tracking-widest uppercase ${localSettings.visibleAssets.includes(asset) ? 'text-[#E0E0E0]' : 'text-[#999]'}`}>{asset}</span>
                </label>
              ))}
            </div>
            {localSettings.visibleAssets.length === 0 && (
              <p className="text-xs text-[#D87093] mt-2" role="alert">Warning: At least one asset should be monitored.</p>
            )}
          </section>
        </div>

        <div className="p-6 border-t border-[#222] flex justify-between gap-4 bg-[#0A0A0A]">
          <button 
            onClick={() => setLocalSettings(DEFAULT_SETTINGS)}
            className="flex items-center gap-2 text-[#999] hover:text-[#E0E0E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#888] rounded p-1 transition-colors text-sm tracking-widest uppercase cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button 
            onClick={handleSave}
            disabled={localSettings.visibleAssets.length === 0}
            className="bg-[#2a2a2a] hover:bg-[#333] text-[#E0E0E0] px-6 py-2.5 rounded text-sm tracking-widest uppercase transition-all flex items-center gap-2 border border-[#444] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#888] disabled:opacity-50 disabled:cursor-not-allowed"
            aria-disabled={localSettings.visibleAssets.length === 0}
          >
            <Save className="w-4 h-4" aria-hidden="true" /> Save Config
          </button>
        </div>
      </div>
    </div>
  );
}
