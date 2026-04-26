import React, { useState, useEffect } from "react";
import { fetchMacroAnalysis, MacroAnalysis } from "../lib/gemini";
import { format } from "date-fns";
import { ArrowUpRight, ArrowDownRight, Minus, Activity, CornerDownRight, Settings as SettingsIcon } from "lucide-react";
import { SettingsModal, UserSettings, DEFAULT_SETTINGS } from "./SettingsModal";

export function Terminal() {
  const [data, setData] = useState<MacroAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showGauges, setShowGauges] = useState(false);
  
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('vmse_settings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
  }, []);

  const handleSaveSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    localStorage.setItem('vmse_settings', JSON.stringify(newSettings));
  };

  useEffect(() => {
    if (data && !loading) {
      const timer = setTimeout(() => setShowGauges(true), 100);
      return () => clearTimeout(timer);
    } else {
      setShowGauges(false);
    }
  }, [data, loading]);

  const runSequence = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchMacroAnalysis();
      setData(res);
    } catch (err: any) {
      setError(err.message || "Failed to initiate VMSE-1 sequence.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#121212] text-[#E0E0E0] p-6 md:p-12 font-sans selection:bg-[#333] selection:text-white pb-24 border-t-4 border-[#333]">
      <div className="max-w-6xl mx-auto flex flex-col">
        <div aria-live="polite" className="sr-only">
          {loading ? "Synthesizing market data..." : data ? "Market data synthesized." : error ? `Error: ${error}` : ""}
        </div>
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-[#2A2A2A] pb-8 mb-12 gap-6">
          <div>
            <h1 className="text-3xl font-light tracking-wide text-white mb-2">VMSE-1</h1>
            <p className="text-sm text-[#888] tracking-widest uppercase">Visual Macro Sentiment Engine</p>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setIsSettingsOpen(true)}
              disabled={loading}
              className="bg-[#111] hover:bg-[#1A1A1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#888] border border-[#333] text-[#888] hover:text-[#CCC] px-4 py-3 rounded text-sm transition-all shadow-sm disabled:opacity-50 tracking-widest cursor-pointer flex-shrink-0"
              aria-label="Open System Config"
              title="System Config"
            >
              <SettingsIcon className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              onClick={runSequence}
              disabled={loading}
              className="bg-[#1A1A1A] hover:bg-[#222] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#888] border border-[#333] text-[#CCC] px-6 py-3 rounded text-sm transition-all shadow-sm disabled:opacity-50 tracking-widest uppercase cursor-pointer flex-shrink-0 whitespace-nowrap flex-1 md:flex-none"
            >
              {loading ? "Synthesizing..." : "Initiate Sequence"}
            </button>
          </div>
        </header>

        {error && (
          <div className="bg-[#1a0f0f] border border-[#331111] p-6 text-[#D87093] mb-12 rounded">
            <p className="font-medium text-sm tracking-wide uppercase">System Error: {error}</p>
          </div>
        )}

        {!data && !loading && !error && (
          <div className="flex-1 flex flex-col items-center justify-center opacity-30 text-[#888] space-y-4 py-32">
            <Activity className="w-12 h-12 stroke-[1]" />
            <p className="tracking-widest uppercase text-sm">Awaiting Initialization</p>
          </div>
        )}

        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-[#888] space-y-4 py-32">
            <Activity className="w-12 h-12 stroke-[1] animate-pulse" />
            <p className="tracking-widest uppercase text-sm animate-pulse">Rendering Data Models...</p>
          </div>
        )}

        {data && !loading && (
          <div className="space-y-24 animate-in fade-in duration-1000">

            {/* REAL-TIME NEWS FEED */}
            {data.latestNews && data.latestNews.length > 0 && (
              <section className="mb-12" aria-labelledby="news-feed-heading">
                <h2 id="news-feed-heading" className="text-sm uppercase tracking-widest text-[#999] mb-6 font-semibold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#E0E0E0] animate-pulse" aria-hidden="true" />
                  Real-Time Market Feed
                </h2>
                <div role="feed" aria-busy={loading} className="border border-[#222] bg-[#0A0A0A] rounded-xl overflow-hidden divide-y divide-[#1A1A1A]">
                  {data.latestNews.map((news, idx) => (
                    <article key={idx} className="flex flex-col sm:flex-row sm:items-center px-6 py-4 hover:bg-[#111] transition-colors gap-4">
                      <div className="flex items-center gap-3 shrink-0 sm:w-48">
                        <span className="text-xs font-mono text-[#888]"><time>{news.timestamp}</time></span>
                        <span className="text-[10px] uppercase tracking-widest text-[#999] border border-[#333] px-2 py-0.5 rounded">{news.source}</span>
                      </div>
                      <p className="text-sm text-[#CCC] leading-relaxed flex-1">{news.headline}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}
            
            {/* CARD 1: THE GLOBAL DRIVERS MAP */}
            <section aria-labelledby="card1-heading">
              <h2 id="card1-heading" className="text-sm uppercase tracking-widest text-[#999] mb-8 font-semibold">Card 1 / Global Drivers Map</h2>
              
              <div className="relative border border-[#222] rounded-xl p-8 bg-[#0a0a0a] overflow-hidden flex flex-col items-center min-h-[300px]">
                <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#333] to-transparent pointer-events-none" />
                
                <div className="z-10 w-full max-w-5xl grid md:grid-cols-3 gap-8 mb-12">
                  {data.globalDrivers.map((driver, idx) => {
                    const isBullish = driver.mood === 'BULLISH';
                    const isBearish = driver.mood === 'BEARISH';
                    const isNeutral = driver.mood === 'NEUTRAL';
                    const color = isBullish ? '#8FBC8F' : isBearish ? '#D87093' : 'transparent';
                    
                    return (
                      <div key={idx} className="bg-[#121212] border border-[#222] p-6 rounded relative group overflow-hidden transition-all duration-500 hover:border-[#333]">
                        {/* Static hover layer */}
                        <div className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500 ${isBullish ? 'bg-[#8FBC8F]' : isBearish ? 'bg-[#D87093]' : 'bg-[#E0E0E0]'}`} />
                        
                        {/* Subtle pulsing background glow for extreme moods */}
                        {!isNeutral && (
                          <div 
                            className="absolute -top-10 -right-10 w-40 h-40 blur-[50px] opacity-20 rounded-full pointer-events-none animate-breathe" 
                            style={{ 
                              backgroundColor: color,
                            }} 
                          />
                        )}

                        <div className="relative z-10">
                          <h3 className="text-[#E0E0E0] font-medium mb-4 text-sm leading-relaxed flex items-start gap-2.5">
                            {/* Pulsing indicator dot */}
                            {!isNeutral && (
                              <span 
                                className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 shadow-[0_0_8px_currentColor] animate-pulse" 
                                style={{ backgroundColor: color, color: color, animationDuration: '3s' }} 
                              />
                            )}
                            {driver.headline}
                          </h3>
                          <div className="text-xs text-[#888] leading-relaxed flex items-start gap-2">
                            <CornerDownRight aria-hidden="true" className="w-3 h-3 mt-0.5 shrink-0 opacity-50" />
                            <span>{driver.monetaryBridge}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="z-10 bg-[#1A1A1A] border border-[#333] px-8 py-4 rounded-full text-sm font-medium tracking-widest text-white shadow-[0_0_30px_rgba(255,255,255,0.03)] uppercase">
                  Central Bank Policy Path
                </div>
                
                <div className="absolute top-0 left-1/2 w-px h-full bg-gradient-to-b from-transparent via-[#333] to-transparent pointer-events-none" />
              </div>
            </section>

            {/* CARD 2: DIRECTIONAL IMPACT DASHBOARD */}
            <section aria-labelledby="card2-heading">
              <h2 id="card2-heading" className="text-sm uppercase tracking-widest text-[#999] mb-8 font-semibold">Card 2 / Directional Impact</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6" role="list" aria-label="Asset impact gauges">
                {data.directionalImpact
                  .filter(item => settings.visibleAssets.includes(item.asset))
                  .map(item => {
                  const isBullish = item.sentiment === 'BULLISH';
                  const isBearish = item.sentiment === 'BEARISH';
                  const color = isBullish ? '#8FBC8F' : isBearish ? '#D87093' : '#888888';
                  const Icon = isBullish ? ArrowUpRight : isBearish ? ArrowDownRight : Minus;
                  
                  const isStrong = item.convictionPercent >= settings.alertThreshold;
                  
                  return (
                    <div key={item.asset} role="listitem" className="bg-[#111] border border-[#222] rounded-xl p-8 flex flex-col relative overflow-hidden transition-all hover:bg-[#151515] group">
                      {isStrong && (
                        <div 
                          className="absolute inset-0 opacity-0 group-hover:opacity-10 blur-2xl transition-opacity duration-700 pointer-events-none"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                      )}
                      
                      <div className="flex justify-between items-center mb-10 z-10 w-full">
                        <h3 className="text-lg font-bold text-[#E0E0E0] tracking-widest">{item.asset}</h3>
                        <div className="flex items-center gap-2" style={{ color }}>
                          <Icon className={`w-5 h-5 ${showGauges && isStrong ? 'animate-breathe' : 'transition-all duration-700'}`} style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }} aria-hidden="true" />
                          <span className="text-sm tracking-widest uppercase font-medium">{item.sentiment}</span>
                        </div>
                      </div>
                      
                      <div className="w-full flex flex-col justify-end flex-grow z-10 mt-4">
                        <div className="flex justify-between w-full mb-3 pb-1 items-end">
                          <span className="text-xs tracking-widest text-[#999] uppercase font-semibold">Impact</span>
                          <span className="text-3xl font-light leading-none" style={{ color }} aria-hidden="true">
                            {showGauges ? item.convictionPercent : 0}<span className="text-lg text-[#888] ml-1">%</span>
                          </span>
                        </div>
                        <div 
                          className="relative w-full h-1.5 bg-[#222] rounded-full"
                          role="meter"
                          aria-valuenow={showGauges ? item.convictionPercent : 0}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${item.asset} conviction percentage`}
                        >
                          {isStrong && showGauges && (
                            <div 
                              className="absolute top-0 left-0 h-full rounded-full animate-breathe"
                              style={{ 
                                backgroundColor: color, 
                                width: `${item.convictionPercent}%`
                              }}
                              aria-hidden="true"
                            />
                          )}
                          <div
                            className="absolute top-0 left-0 h-full rounded-full transition-all"
                            style={{ 
                              backgroundColor: color, 
                              width: `${showGauges ? item.convictionPercent : 0}%`,
                              transitionDuration: '1.5s',
                              transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
                              boxShadow: isStrong && showGauges ? `0 0 12px ${color}80, 0 0 24px ${color}40` : 'none'
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* CARD 3: SESSION GRAVITY MAP */}
            <section aria-labelledby="card3-heading">
              <h2 id="card3-heading" className="text-sm uppercase tracking-widest text-[#999] mb-8 font-semibold">Card 3 / Session Gravity Map</h2>
              <div className="bg-[#111] border border-[#222] rounded-xl overflow-hidden">
                <div className="px-8 py-6 border-b border-[#222] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex flex-col text-sm">
                    <span className="text-[#999] uppercase tracking-widest mb-1">Current Session</span>
                    <span className="text-[#E0E0E0] font-medium tracking-wide">{data.sessionGravity.session}</span>
                  </div>
                  <div className="flex flex-col text-sm sm:text-right">
                    <span className="text-[#999] uppercase tracking-widest mb-1">Sentiment Flow</span>
                    <span className="text-[#E0E0E0] font-medium tracking-wide">{data.sessionGravity.sentimentFlow}</span>
                  </div>
                </div>
                
                <div className="w-full overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead>
                      <tr className="bg-[#0A0A0A] border-b border-[#222] text-[#888] tracking-widest uppercase text-xs">
                        <th className="px-8 py-4 font-semibold">Asset</th>
                        <th className="px-8 py-4 font-semibold">Price Gravitation</th>
                        <th className="px-8 py-4 font-semibold">Conviction</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222]">
                      {data.sessionGravity.assets.map(asset => (
                        <tr key={asset.asset} className="hover:bg-[#151515] transition-colors text-[#E0E0E0]">
                          <td className="px-8 py-5 font-bold tracking-wide">{asset.asset}</td>
                          <td className="px-8 py-5 text-[#AAA]">{asset.priceGravitation}</td>
                          <td className="px-8 py-5">
                            <span className={`px-2 py-1 rounded text-xs font-medium tracking-widest uppercase border ${
                              asset.conviction === 'High' ? 'border-[#8FBC8F] text-[#8FBC8F]' :
                              asset.conviction === 'Low' ? 'border-[#D87093] text-[#D87093]' :
                              'border-[#666] text-[#888]'
                            }`}>
                              {asset.conviction}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        settings={settings} 
        onSave={handleSaveSettings} 
      />
    </main>
  );
}
