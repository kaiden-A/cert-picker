"use client";

import { useRef, useState, useCallback, useEffect } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TextConfig {
  previewName: string;
  fontSize: number;
  fontStyle: "normal" | "italic" | "bold" | "bold italic";
  fontFamily: string;
  textAlign: "left" | "center" | "right";
  color: string;
}

interface Pin {
  x: number;
  y: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const FONT_PRESETS = [
  { label: "Serif", value: "serif" },
  { label: "Sans-serif", value: "sans-serif" },
  { label: "Times New Roman", value: "'Times New Roman', serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Palatino", value: "'Palatino Linotype', serif" },
  { label: "Garamond", value: "Garamond, serif" },
  { label: "Arial", value: "'Arial', sans-serif" },
  { label: "Trebuchet", value: "'Trebuchet MS', sans-serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
];

const COLOR_SWATCHES = [
  { color: "#000000", label: "Black" },
  { color: "#FFFFFF", label: "White", border: true },
  { color: "#B8860B", label: "Gold" },
  { color: "#C0A060", label: "Light Gold" },
  { color: "#8B0000", label: "Dark Red" },
  { color: "#003366", label: "Navy" },
  { color: "#2E7D32", label: "Forest" },
  { color: "#4A4A4A", label: "Charcoal" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildFont(cfg: TextConfig, displayPx: number): string {
  return `${cfg.fontStyle} ${displayPx}px ${cfg.fontFamily}`;
}

function generateCode(pin: Pin, cfg: TextConfig): string {
  return `ctx.font = "${cfg.fontStyle} ${cfg.fontSize}px ${cfg.fontFamily}";
ctx.fillStyle = "${cfg.color}";
ctx.textAlign = "${cfg.textAlign}";
ctx.textBaseline = "middle";
ctx.fillText(recipientName, ${pin.x}, ${pin.y});`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ControlLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="block text-[11px] tracking-widest uppercase mb-1.5"
      style={{ color: "var(--warm-gray)", fontFamily: "'DM Sans', sans-serif", fontWeight: 400 }}>
      {children}
    </span>
  );
}

function StyledSelect({
  value, onChange, children,
}: {
  value: string; onChange: (v: string) => void; children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full text-sm px-3 py-2 rounded outline-none appearance-none"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        color: "var(--ink)",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {children}
    </select>
  );
}

function StyledInput({
  value, onChange, type = "text", min, max, placeholder, className,
}: {
  value: string | number; onChange: (v: string) => void;
  type?: string; min?: number; max?: number; placeholder?: string; className?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      min={min}
      max={max}
      placeholder={placeholder}
      onChange={e => onChange(e.target.value)}
      className={`w-full text-sm px-3 py-2 rounded outline-none ${className ?? ""}`}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        color: "var(--ink)",
        fontFamily: type === "text" ? "'DM Sans', sans-serif" : "monospace",
      }}
    />
  );
}

// ─── Drop Zone ────────────────────────────────────────────────────────────────

function DropZone({ onFile }: { onFile: (f: File) => void }) {
  const [dragging, setDragging] = useState(false);

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => {
        e.preventDefault(); setDragging(false);
        const f = e.dataTransfer.files[0];
        if (f && f.type.startsWith("image/")) onFile(f);
      }}
      onClick={() => document.getElementById("file-upload")?.click()}
      className="cursor-pointer rounded-xl flex flex-col items-center justify-center py-16 px-8 transition-all duration-200"
      style={{
        border: `1.5px dashed ${dragging ? "var(--gold)" : "var(--border)"}`,
        background: dragging ? "var(--gold-muted)" + "22" : "var(--surface-2)",
      }}
    >
      {/* Wax seal icon */}
      <div className="mb-4 relative">
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <circle cx="28" cy="28" r="26" stroke="var(--gold-muted)" strokeWidth="1.5" />
          <circle cx="28" cy="28" r="20" stroke="var(--gold-muted)" strokeWidth="1" strokeDasharray="3 2" />
          <text x="28" y="33" textAnchor="middle" fontSize="18" fill="var(--gold)" fontFamily="serif">✦</text>
        </svg>
      </div>
      <p className="font-display text-xl mb-1" style={{ color: "var(--ink)" }}>
        Drop your certificate template
      </p>
      <p className="text-sm" style={{ color: "var(--warm-gray)" }}>
        PNG or JPG — click or drag to upload
      </p>
      <input id="file-upload" type="file" accept="image/*" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); }} />
    </div>
  );
}

// ─── Code Output ──────────────────────────────────────────────────────────────

function CodeOutput({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
      <div className="flex items-center justify-between px-4 py-2.5"
        style={{ background: "var(--ink)", borderBottom: "1px solid #2a2520" }}>
        <span className="text-xs tracking-widest uppercase"
          style={{ color: "var(--gold-muted)", fontFamily: "'DM Sans', sans-serif" }}>
          Canvas Snippet
        </span>
        <button
          onClick={copy}
          className="text-xs px-3 py-1 rounded transition-all duration-150"
          style={{
            background: copied ? "var(--gold)" : "transparent",
            color: copied ? "var(--ink)" : "var(--warm-gray)",
            border: "1px solid " + (copied ? "var(--gold)" : "#3a3530"),
          }}
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="px-4 py-4 text-xs overflow-x-auto leading-relaxed"
        style={{ background: "#141210", color: "#e8d5a0", fontFamily: "monospace" }}>
        {code}
      </pre>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CertificatePicker() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [dispSize, setDispSize] = useState({ w: 0, h: 0 });
  const [pin, setPin] = useState<Pin | null>(null);
  const [cursorPos, setCursorPos] = useState<Pin | null>(null);
  const [customFont, setCustomFont] = useState("");
  const [copied, setCopied] = useState(false);

  const [cfg, setCfg] = useState<TextConfig>({
    previewName: "Ahmad bin Abdullah",
    fontSize: 36,
    fontStyle: "normal",
    fontFamily: "serif",
    textAlign: "center",
    color: "#000000",
  });

  const update = (partial: Partial<TextConfig>) =>
    setCfg(prev => ({ ...prev, ...partial }));

  // ── Draw ──────────────────────────────────────────────────────────────────

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, dispSize.w, dispSize.h);
    ctx.drawImage(imgEl, 0, 0, dispSize.w, dispSize.h);

    if (pin) {
      const scaledFs = Math.round(cfg.fontSize * (dispSize.w / imgSize.w));
      ctx.font = buildFont({ ...cfg, fontSize: scaledFs }, scaledFs);
      ctx.fillStyle = cfg.color;
      ctx.textAlign = cfg.textAlign;
      ctx.textBaseline = "middle";
      const dx = Math.round((pin.x * dispSize.w) / imgSize.w);
      const dy = Math.round((pin.y * dispSize.h) / imgSize.h);
      ctx.fillText(cfg.previewName || "Name Here", dx, dy);

      // crosshair
      ctx.strokeStyle = "rgba(184,134,11,0.6)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(dx - 20, dy); ctx.lineTo(dx + 20, dy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(dx, dy - 20); ctx.lineTo(dx, dy + 20); ctx.stroke();
      ctx.setLineDash([]);

      // dot
      ctx.beginPath();
      ctx.arc(dx, dy, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#D85A30";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }, [imgEl, dispSize, pin, cfg, imgSize]);

  useEffect(() => { draw(); }, [draw]);

  // ── Load image ────────────────────────────────────────────────────────────

  const loadFile = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const maxW = Math.min(900, window.innerWidth - 48);
      const scale = Math.min(1, maxW / img.naturalWidth);
      const dw = Math.round(img.naturalWidth * scale);
      const dh = Math.round(img.naturalHeight * scale);
      setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
      setDispSize({ w: dw, h: dh });
      setImgEl(img);
      setPin(null);
    };
    img.src = url;
  }, []);

  // ── Canvas interaction ────────────────────────────────────────────────────

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const px = Math.round(((e.clientX - rect.left) * imgSize.w) / dispSize.w);
    const py = Math.round(((e.clientY - rect.top) * imgSize.h) / dispSize.h);
    setPin({ x: px, y: py });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const px = Math.round(((e.clientX - rect.left) * imgSize.w) / dispSize.w);
    const py = Math.round(((e.clientY - rect.top) * imgSize.h) / dispSize.h);
    setCursorPos({ x: px, y: py });
  };

  const applyCustomFont = () => {
    if (customFont.trim()) {
      update({ fontFamily: `'${customFont.trim()}', serif` });
    }
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--parchment)" }}>

      {/* ── Header ── */}
      <header className="px-8 pt-10 pb-6 max-w-6xl mx-auto">
        <div className="flex items-baseline gap-4 mb-2">
          <h1 className="font-display text-5xl" style={{ color: "var(--ink)", fontWeight: 300 }}>
            CertPlace
          </h1>
          <div className="w-2 h-2 rounded-full mb-1" style={{ background: "var(--gold)" }} />
          <span className="text-sm tracking-widest uppercase" style={{ color: "var(--warm-gray)" }}>
            Coordinate Picker
          </span>
        </div>
        <div className="gold-rule w-64 mb-3" />
        <p className="text-sm" style={{ color: "var(--warm-gray)", maxWidth: 480 }}>
          Upload your Canva certificate template, style the name, click to place — get
          pixel-perfect coordinates for your canvas automation.
        </p>
      </header>

      <main className="px-8 max-w-6xl mx-auto pb-20">
        {!imgEl ? (
          <DropZone onFile={loadFile} />
        ) : (
          <div className="flex flex-col gap-6">

            {/* ── Controls panel ── */}
            <div className="rounded-2xl p-6" style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
            }}>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-2xl" style={{ color: "var(--ink)", fontWeight: 400 }}>
                  Text Settings
                </h2>
                <button
                  onClick={() => { setImgEl(null); setPin(null); }}
                  className="text-xs px-3 py-1.5 rounded-lg transition-colors"
                  style={{ background: "var(--surface-2)", color: "var(--warm-gray)", border: "1px solid var(--border)" }}
                >
                  Change image
                </button>
              </div>

              {/* Row 1 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                <div className="col-span-2">
                  <ControlLabel>Preview name</ControlLabel>
                  <StyledInput
                    value={cfg.previewName}
                    onChange={v => update({ previewName: v })}
                    placeholder="Recipient name"
                  />
                </div>
                <div>
                  <ControlLabel>Font size (px)</ControlLabel>
                  <StyledInput
                    type="number"
                    value={cfg.fontSize}
                    onChange={v => update({ fontSize: parseInt(v) || 36 })}
                    min={8} max={300}
                  />
                </div>
                <div>
                  <ControlLabel>Text align</ControlLabel>
                  <StyledSelect value={cfg.textAlign} onChange={v => update({ textAlign: v as TextConfig["textAlign"] })}>
                    <option value="center">Center</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </StyledSelect>
                </div>
              </div>

              {/* Row 2 — Font */}
              <div className="mb-5">
                <ControlLabel>Font family</ControlLabel>
                <div className="flex flex-wrap gap-2 mb-3">
                  {FONT_PRESETS.map(f => (
                    <button
                      key={f.value}
                      onClick={() => update({ fontFamily: f.value })}
                      className="px-3 py-1.5 text-xs rounded-lg transition-all duration-150"
                      style={{
                        fontFamily: f.value,
                        fontSize: "13px",
                        background: cfg.fontFamily === f.value ? "var(--gold-muted)" : "var(--surface-2)",
                        color: cfg.fontFamily === f.value ? "var(--accent)" : "var(--warm-gray)",
                        border: `1px solid ${cfg.fontFamily === f.value ? "var(--gold)" : "var(--border)"}`,
                        fontWeight: cfg.fontFamily === f.value ? 500 : 400,
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 items-center">
                  <StyledInput
                    value={customFont}
                    onChange={setCustomFont}
                    placeholder="Custom font, e.g. Cinzel, Lato"
                    className="flex-1"
                  />
                  <button
                    onClick={applyCustomFont}
                    className="px-4 py-2 text-xs rounded-lg whitespace-nowrap transition-colors"
                    style={{
                      background: "var(--ink)",
                      color: "var(--gold-muted)",
                      border: "none",
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    Apply
                  </button>
                </div>
                <p className="text-xs mt-1.5" style={{ color: "var(--warm-gray)" }}>
                  For Google Fonts, import them in your project first.
                </p>
              </div>

              {/* Row 3 — Style & Color */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <ControlLabel>Font style</ControlLabel>
                  <StyledSelect value={cfg.fontStyle} onChange={v => update({ fontStyle: v as TextConfig["fontStyle"] })}>
                    <option value="normal">Normal</option>
                    <option value="italic">Italic</option>
                    <option value="bold">Bold</option>
                    <option value="bold italic">Bold Italic</option>
                  </StyledSelect>
                </div>
                <div>
                  <ControlLabel>Text color</ControlLabel>
                  <div className="flex items-center gap-2 mb-2">
                    {COLOR_SWATCHES.map(s => (
                      <button
                        key={s.color}
                        title={s.label}
                        onClick={() => update({ color: s.color })}
                        className="w-6 h-6 rounded-full transition-all"
                        style={{
                          background: s.color,
                          border: cfg.color === s.color
                            ? "2px solid var(--gold)"
                            : s.border
                              ? "1.5px solid var(--border)"
                              : "2px solid transparent",
                          outline: cfg.color === s.color ? "2px solid var(--gold-muted)" : "none",
                          outlineOffset: "1px",
                        }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={cfg.color}
                      onChange={e => update({ color: e.target.value })}
                      className="w-9 h-9 rounded cursor-pointer p-0.5"
                      style={{ border: "1px solid var(--border)", background: "var(--surface)" }}
                    />
                    <StyledInput
                      value={cfg.color}
                      onChange={v => {
                        if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(v)) update({ color: v });
                        else if (v.startsWith("#")) update({ color: v });
                      }}
                      placeholder="#000000"
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ── Canvas area ── */}
            <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
              {/* Status bar */}
              <div className="flex items-center justify-between px-4 py-2.5 text-xs"
                style={{ background: "var(--surface-2)", borderBottom: "1px solid var(--border)", color: "var(--warm-gray)" }}>
                <span>
                  Original: <strong style={{ color: "var(--ink)" }}>{imgSize.w} × {imgSize.h}px</strong>
                </span>
                {cursorPos && (
                  <span>
                    cursor: <strong style={{ color: "var(--ink)", fontFamily: "monospace" }}>
                      {cursorPos.x}, {cursorPos.y}
                    </strong>
                  </span>
                )}
                <span className="tracking-wide uppercase text-[10px]" style={{ color: "var(--gold)" }}>
                  Click to place text
                </span>
              </div>

              <div style={{ background: "#18130e" }}>
                <canvas
                  ref={canvasRef}
                  width={dispSize.w}
                  height={dispSize.h}
                  onClick={handleClick}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={() => setCursorPos(null)}
                  className="block"
                  style={{ cursor: "crosshair", maxWidth: "100%" }}
                />
              </div>
            </div>

            {/* ── Coordinates + code ── */}
            {pin && (
              <div className="rounded-2xl p-6" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                <h2 className="font-display text-2xl mb-4" style={{ color: "var(--ink)", fontWeight: 400 }}>
                  Coordinates
                </h2>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  {[
                    { label: "X position", value: pin.x + "px" },
                    { label: "Y position", value: pin.y + "px" },
                    { label: "Image size", value: `${imgSize.w} × ${imgSize.h}` },
                  ].map(item => (
                    <div key={item.label} className="rounded-xl px-4 py-3"
                      style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                      <span className="block text-[10px] tracking-widest uppercase mb-1"
                        style={{ color: "var(--warm-gray)" }}>
                        {item.label}
                      </span>
                      <span className="text-lg font-display" style={{ color: "var(--ink)" }}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>

                <CodeOutput code={generateCode(pin, cfg)} />

                <p className="text-xs mt-3" style={{ color: "var(--warm-gray)" }}>
                  Coordinates are mapped to the original image dimensions — safe to use regardless of display scaling.
                </p>
              </div>
            )}

            {!pin && (
              <div className="text-center py-8" style={{ color: "var(--warm-gray)" }}>
                <p className="font-display text-xl mb-1" style={{ fontStyle: "italic" }}>
                  Click anywhere on the certificate
                </p>
                <p className="text-sm">to place the name and get your coordinates</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
