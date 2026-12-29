import React, { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { createTwinnyRobot, PAINT_FINISHES, CAMERA_PRESETS } from './TwinnyRobot3D.js';
import twinnySourceRaw from './TwinnyRobot3D.js?raw';

function VectorRobotFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center p-8" aria-hidden="true">
      <svg viewBox="0 0 260 320" className="w-full h-full max-w-[230px]">
        <rect x="86" y="196" width="88" height="82" rx="26" fill="#9FA8AE" stroke="#2F353B" strokeWidth="2.5" />
        <circle cx="130" cy="236" r="18" fill="#171B1E" stroke="#C29863" strokeWidth="3" />
        <path d="M 96 176 Q 74 198 88 214" fill="none" stroke="#222528" strokeWidth="6" strokeLinecap="round" />
        <path d="M 164 176 Q 186 198 172 214" fill="none" stroke="#7C3B28" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="114" y="168" width="32" height="32" rx="6" fill="#2F353B" />
        <rect x="64" y="70" width="132" height="104" rx="44" fill="#ADB5BA" stroke="#2F353B" strokeWidth="2.5" />
        <rect x="78" y="88" width="104" height="66" rx="28" fill="#14181B" stroke="#C2C8CC" strokeWidth="2" />
        <circle cx="108" cy="121" r="13" fill="#22272B" stroke="#C29863" strokeWidth="2.5" />
        <circle cx="152" cy="121" r="13" fill="#22272B" stroke="#C29863" strokeWidth="2.5" />
      </svg>
    </div>
  );
}

/**
 * React host for the standalone procedural Three.js metallic robot (TwinnyRobot3D.js).
 * - Zero neon lights: studio softbox reflections, clearcoat paint, braided cables, brass gears.
 * - Pass `inspect` + `showInspector` on /twinny to unlock 360° OrbitControls, paint switcher,
 *   wire/optics/gear close-up camera presets, and 1-click source download.
 */
export function TwinnyRobotStage({
  name = "Arun's Twinny",
  statusLabel = 'Ready',
  metaLabel = 'MK-IV · PBR',
  mode = 'qa',
  cameraPreset = null,
  isSpeaking = false,
  inspect = false,
  showInspector = false,
  onClick,
  compact = false,
  footerAction = null,
}) {
  const hostRef = useRef(null);
  const apiRef = useRef(null);
  const [webglOk, setWebglOk] = useState(true);
  const [paint, setPaint] = useState('titanium');
  const [activePreset, setActivePreset] = useState('hero');
  const [demoSpeak, setDemoSpeak] = useState(false);

  const effectiveSpeaking = isSpeaking || demoSpeak;

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;
    try {
      const api = createTwinnyRobot(el, {
        paint,
        inspect,
        mode,
        isSpeaking: effectiveSpeaking,
      });
      apiRef.current = api;
      return () => {
        api.dispose();
        apiRef.current = null;
      };
    } catch {
      setWebglOk(false);
      return undefined;
    }
  }, [inspect]);

  useEffect(() => { apiRef.current?.setPaintFinish(paint); }, [paint]);
  useEffect(() => { apiRef.current?.setMode(mode); }, [mode]);
  useEffect(() => { apiRef.current?.setSpeaking(effectiveSpeaking); }, [effectiveSpeaking]);
  useEffect(() => {
    if (cameraPreset) apiRef.current?.setCameraPreset(cameraPreset);
  }, [cameraPreset]);

  const selectPreset = (presetId) => {
    setActivePreset(presetId);
    apiRef.current?.setCameraPreset(presetId);
  };

  const downloadSource = () => {
    const blob = new Blob([twinnySourceRaw], { type: 'text/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'TwinnyRobot3D.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  const canWrapButton = Boolean(onClick && !inspect);
  const FrameTag = canWrapButton ? 'button' : 'div';
  const frameProps = canWrapButton ? { type: 'button', onClick, 'data-cursor': 'Inspect 3D' } : {};

  return (
    <div className={`relative w-full ${showInspector ? 'max-w-full sm:max-w-[460px]' : compact ? 'max-w-full sm:max-w-[390px]' : 'max-w-full sm:max-w-[410px]'} mx-auto space-y-3`}>
      <FrameTag
        {...frameProps}
        className={`relative block w-full text-left ${showInspector ? 'aspect-[4/4.2] sm:aspect-[4/4.3]' : 'aspect-[4/4.6] sm:aspect-[4/5]'} rounded-2xl overflow-hidden border border-white/15 shadow-sheet ${canWrapButton ? 'cursor-pointer group touch-pan-y' : inspect ? 'cursor-grab active:cursor-grabbing' : 'touch-pan-y'}`}
        style={{
          background: 'radial-gradient(ellipse at 50% 34%, #2d3237 0%, #1d2125 56%, #14171a 100%)',
        }}
      >
        {/* Subtle physical studio floor horizon gradient (zero neon) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%]"
          style={{ background: 'linear-gradient(to top, rgba(12,14,16,0.72), transparent)' }}
        />

        {/* Real 3D Metallic Three.js Stage */}
        <div ref={hostRef} className="absolute inset-0 w-full h-full">
          {!webglOk && <VectorRobotFallback />}
        </div>

        {/* Restrained brushed-steel corner marks */}
        <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 w-3 h-3 border-t border-l border-white/25" />
        <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 w-3 h-3 border-t border-r border-white/25" />

        {/* Quiet top readout */}
        <div className="absolute top-3.5 inset-x-4 flex items-center justify-between gap-2 text-[11px] font-metric pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/55 border border-white/15 text-white/90 whitespace-nowrap">
            {effectiveSpeaking ? 'Speaking · Louvers' : statusLabel}
          </span>
          <span className="px-2 py-1 rounded-md bg-black/55 border border-white/10 text-white/75 whitespace-nowrap">
            {inspect ? 'Drag 360° · Zoom' : metaLabel}
          </span>
        </div>

        {/* Bottom identity strip */}
        {!showInspector && (
          <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="font-editorial text-2xl text-white leading-none truncate">{name}</p>
                <p className="mt-1 text-xs text-white/70 font-metric">
                  {effectiveSpeaking ? 'Mechanical voice louvers active' : 'Clearcoat alloy · braided harness'}
                </p>
              </div>
              {footerAction && (
                <span className="px-3 py-1.5 rounded-md bg-white text-[#15181C] text-xs font-semibold whitespace-nowrap shrink-0 group-hover:bg-moss group-hover:text-obsidian transition-colors">
                  {footerAction}
                </span>
              )}
            </div>
          </div>
        )}
      </FrameTag>

      {/* Studio 3D Inspector Strip (shown on /#/twinny) */}
      {showInspector && (
        <div className="bg-obsidian-soft border border-white/15 rounded-xl p-3.5 space-y-3 text-xs text-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-metric text-white/70">Paint finish</span>
            <div className="flex items-center gap-2">
              {Object.values(PAINT_FINISHES).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  title={f.name}
                  aria-label={`Paint finish: ${f.name}`}
                  aria-pressed={paint === f.id}
                  onClick={() => setPaint(f.id)}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${paint === f.id ? 'border-white scale-110' : 'border-white/25 hover:scale-105'}`}
                  style={{ backgroundColor: f.swatch }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {Object.values(CAMERA_PRESETS).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => selectPreset(preset.id)}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                  activePreset === preset.id ? 'bg-white text-[#15181C] border-white' : 'bg-black/25 text-white/80 border-white/15 hover:border-white/40'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDemoSpeak((v) => !v)}
                className={`px-2.5 py-1.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1.5 ${
                  demoSpeak ? 'bg-moss text-obsidian border-moss' : 'border-white/15 text-white/85 hover:bg-white/10'
                }`}
              >
                {demoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {demoSpeak ? 'Stop voice motion' : 'Test speech motion'}
              </button>
              <button
                type="button"
                aria-label="Reset camera view"
                onClick={() => selectPreset('hero')}
                className="p-1.5 rounded-md border border-white/15 text-white/80 hover:bg-white/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={downloadSource}
              className="px-2.5 py-1.5 rounded-md bg-white text-[#15181C] text-[11px] font-semibold hover:bg-moss hover:text-obsidian inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              TwinnyRobot3D.js
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
