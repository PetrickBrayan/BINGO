import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bingo — Sorteador de números" },
      { name: "description", content: "Sorteador de bingo com voz, painel de 75 números e conferência de cartela." },
      { property: "og:title", content: "Bingo — Sorteador de números" },
      { property: "og:description", content: "Sorteie, anuncie em voz alta e confira cartelas de bingo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const LETTERS = ["B", "I", "N", "G", "O"] as const;
const COL = ["bg-col-b", "bg-col-i", "bg-col-n", "bg-col-g", "bg-col-o"];
const TXT = ["text-col-b", "text-col-i", "text-col-n", "text-col-g", "text-col-o"];
const colOf = (n: number) => Math.floor((n - 1) / 15);

function Index() {
  const [drawn, setDrawn] = useState<number[]>([]);
  const [voice, setVoice] = useState(true);
  const [checkOpen, setCheckOpen] = useState(false);
  const [checkInput, setCheckInput] = useState("");
  const [checkResult, setCheckResult] = useState<string | null>(null);
  const last = drawn[drawn.length - 1];

  const speak = useCallback((n?: number) => {
    if (!voice || !n || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${LETTERS[colOf(n)]}, ${n}`);
    u.lang = "pt-BR";
    window.speechSynthesis.speak(u);
  }, [voice]);

  const draw = useCallback(() => {
    setDrawn((d) => {
      const left = Array.from({ length: 75 }, (_, i) => i + 1).filter((n) => !d.includes(n));
      if (!left.length) return d;
      const n = left[Math.floor(Math.random() * left.length)] as number;
      speak(n);
      return [...d, n];
    });
  }, [speak]);
  const undo = () => setDrawn((d) => d.slice(0, -1));
  const reset = () => { if (confirm("Reiniciar o jogo?")) setDrawn([]); };
  const fullscreen = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

  const check = () => {
    const nums = checkInput.split(/[\s,]+/).map(Number).filter((n) => n >= 1 && n <= 75);
    if (!nums.length) return setCheckResult("Digite números entre 1 e 75.");
    const missing = nums.filter((n) => !drawn.includes(n));
    setCheckResult(missing.length ? `Faltam: ${missing.join(", ")}` : "BINGO! Todos os números foram sorteados 🎉");
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (checkOpen) { if (e.key === "Escape") setCheckOpen(false); return; }
      const k = e.key.toLowerCase();
      if (e.code === "Space") { e.preventDefault(); draw(); }
      else if (k === "r") speak(last);
      else if (e.key === "Backspace") undo();
      else if (k === "c") setCheckOpen(true);
      else if (k === "m") setVoice((v) => !v);
      else if (k === "f") fullscreen();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [draw, speak, last, checkOpen]);

  const btn = "rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold transition hover:border-primary hover:text-primary disabled:opacity-40";

  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 p-4 md:p-8">
      <header className="flex items-end justify-between">
        <h1 className="font-display text-6xl tracking-widest md:text-7xl">
          {LETTERS.map((l, i) => <span key={l} className={TXT[i]}>{l}</span>)}
        </h1>
        <p className="text-muted-foreground"><span className="font-display text-4xl text-foreground">{drawn.length}</span> / 75 sorteados</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <section className="flex flex-col items-center gap-5 rounded-3xl border border-border bg-surface/70 p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Última bola</p>
          <div key={last ?? 0} className={`ball-shine animate-ball flex size-48 items-center justify-center rounded-full shadow-2xl ${last ? COL[colOf(last)] : "bg-muted"}`}>
            <div className="flex size-32 flex-col items-center justify-center rounded-full bg-foreground text-background">
              {last ? (<><span className="font-display text-3xl leading-none">{LETTERS[colOf(last)]}</span><span className="font-display text-6xl leading-none">{last}</span></>) : <span className="font-display text-4xl">?</span>}
            </div>
          </div>
          <button onClick={draw} disabled={drawn.length === 75} className="w-full rounded-2xl bg-primary py-4 font-display text-3xl tracking-widest text-primary-foreground shadow-lg transition hover:scale-[1.02] active:scale-95 disabled:opacity-40">
            Sortear
          </button>
          <div className="flex w-full flex-wrap justify-center gap-2">
            {drawn.slice(-6, -1).reverse().map((n) => (
              <span key={n} className={`ball-shine flex size-11 items-center justify-center rounded-full font-display text-xl text-background ${COL[colOf(n)]}`}>{n}</span>
            ))}
          </div>
          <div className="grid w-full grid-cols-2 gap-2">
            <button className={btn} onClick={() => speak(last)} disabled={!last}>Repetir voz</button>
            <button className={btn} onClick={undo} disabled={!last}>Desfazer</button>
            <button className={btn} onClick={() => { setCheckOpen(true); setCheckResult(null); }}>Conferir</button>
            <button className={btn} onClick={() => setVoice((v) => !v)}>Voz: {voice ? "on" : "off"}</button>
            <button className={btn} onClick={fullscreen}>Tela cheia</button>
            <button className={btn} onClick={reset}>Reiniciar</button>
          </div>
          <p className="text-center text-xs text-muted-foreground">Espaço sorteia · R repete · ⌫ desfaz · C confere · M voz · F tela cheia</p>
        </section>

        <section className="flex flex-col justify-center gap-1.5 rounded-3xl border border-border bg-surface/70 p-2 md:gap-3 md:p-6">
          {LETTERS.map((l, row) => (
            <div key={l} className="flex items-center gap-1 md:gap-2">
              <div className={`flex size-6 shrink-0 items-center justify-center self-stretch rounded-md font-display text-lg md:w-14 md:size-auto md:rounded-xl md:text-4xl text-background ${COL[row]}`}>{l}</div>
              <div className="grid flex-1 gap-0.5 md:gap-1.5" style={{ gridTemplateColumns: "repeat(15, minmax(0,1fr))" }}>
                {Array.from({ length: 15 }, (_, i) => row * 15 + i + 1).map((n) => {
                  const on = drawn.includes(n);
                  return (
                    <div key={n} className={`flex aspect-square items-center justify-center rounded-full font-display text-[11px] transition-all duration-300 sm:text-base md:text-2xl ${on ? `ball-shine ${COL[row]} text-background shadow-lg ${n === last ? "ring-4 ring-gold scale-110" : ""}` : "bg-muted text-muted-foreground/60"}`}>
                      {n}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      </div>

      {checkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur" onClick={() => setCheckOpen(false)}>
          <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-4xl tracking-wide">Conferir cartela</h2>
            <p className="mt-1 text-sm text-muted-foreground">Digite os números separados por espaço e aperte Enter.</p>
            <input autoFocus value={checkInput} onChange={(e) => setCheckInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && check()}
              className="mt-4 w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:border-primary" placeholder="5 18 33 47 62" />
            {checkResult && <p className="mt-3 font-semibold text-primary">{checkResult}</p>}
            <div className="mt-5 flex gap-2">
              <button onClick={check} className="flex-1 rounded-xl bg-primary py-3 font-semibold text-primary-foreground">Conferir</button>
              <button onClick={() => setCheckOpen(false)} className={btn}>Fechar</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
