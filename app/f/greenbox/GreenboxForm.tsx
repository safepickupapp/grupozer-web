"use client";

import { useEffect, useMemo, useState } from "react";
import { SECTIONS, ALL, type Question } from "./questions";
import s from "./form.module.css";

type Answers = Record<string, string[]>;
type Info = { nombre: string; cargo: string; email: string; comentario: string };

const KEY = "gb-levantamiento-v2";
const OTRO = "__otro";
const FAN = ["#0d0f0a", "#171c14", "#1b2318", "#223a1e", "#215022", "#136a32", "#178137", "#35a83c"];

export function GreenboxForm() {
  const [ans, setAns] = useState<Answers>({});
  const [otros, setOtros] = useState<Record<string, string>>({});
  const [info, setInfo] = useState<Info>({ nombre: "Marvin Fernández", cargo: "CEO – Director General", email: "", comentario: "" });
  const [miss, setMiss] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ t: string; ok?: boolean } | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [honey, setHoney] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Borrador en este navegador
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (d) { setAns(d.ans || {}); setOtros(d.otros || {}); setInfo({ ...info, comentario: d.info?.comentario || "" }); }
    } catch {}
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify({ ans, otros, info })); } catch {}
  }, [ans, otros, info, loaded]);

  const done = useMemo(() => ALL.filter((q) => (ans[q.id] || []).length).length, [ans]);

  function toggle(q: Question, v: string, checked: boolean) {
    setMsg(null);
    setMiss((m) => m.filter((x) => x !== q.id));
    setAns((a) => {
      const cur = a[q.id] || [];
      if (q.k === "one") return { ...a, [q.id]: [v] };
      if (checked) {
        if (q.max && cur.length >= q.max) { setMsg({ t: `En esa pregunta puede marcar hasta ${q.max}.` }); return a; }
        return { ...a, [q.id]: [...cur, v] };
      }
      return { ...a, [q.id]: cur.filter((x) => x !== v) };
    });
  }

  function final(q: Question): string[] {
    return (ans[q.id] || []).map((v) => (v === OTRO ? "Otro" + (otros[q.id]?.trim() ? ": " + otros[q.id].trim() : "") : v));
  }

  function asText(): string {
    return [
      "Levantamiento Green Box — Ing. Marvin Fernández",
      "",
      ...ALL.map((q, i) => `${i + 1}. ${q.t}\n   ${final(q).join("; ") || "—"}`),
      "",
      "Comentarios: " + (info.comentario || "—"),
    ].join("\n");
  }
  async function copyAll() {
    try { await navigator.clipboard.writeText(asText()); setMsg({ t: "Respuestas copiadas. Péguelas en un correo a support@zergrupo.com.", ok: true }); }
    catch { setMsg({ t: "No se pudo copiar automáticamente en este navegador." }); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const m = ALL.filter((q) => q.r && !(ans[q.id] || []).length).map((q) => q.id);
    setMiss(m);
    if (m.length) {
      setMsg({ t: `Faltan ${m.length} preguntas obligatorias (marcadas en rojo).` });
      document.getElementById("q-" + m[0])?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSending(true); setMsg({ t: "Enviando…", ok: true });
    try {
      const respuestas = ALL.map((q) => ({ id: q.id, pregunta: q.t, respuesta: final(q) }));
      const r = await fetch("/api/forms/greenbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...info, respuestas, _honey: honey }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setSent(true);
      try { localStorage.removeItem(KEY); } catch {}
      window.scrollTo({ top: 0 });
    } catch {
      setFallback(true);
      setMsg({ t: "No pudimos enviarlas automáticamente. Sus respuestas siguen guardadas aquí; use una de las opciones de abajo." });
    } finally { setSending(false); }
  }

  const header = (
    <header className={s.top}>
      <div className={s.wrap}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/f/greenbox/logo.png" alt="Green Box" className={s.logo} width={150} height={113} />
        {!sent && <>
          <h1 className={s.h1}>Levantamiento: ventas, instalaciones y clientes</h1>
          <p className={s.lead}><strong>Ing. Marvin Fernández:</strong> queremos entender cómo Green Box consigue, atiende y entrega cada proyecto, para recomendar la mejor herramienta: aprovechar más ADM Cloud, complementarlo o construir una solución propia. Casi todo es de marcar.</p>
          <div className={s.meta}><span>{ALL.length} preguntas · {SECTIONS.length} secciones · unos 15 minutos</span><span>Su avance se guarda en este navegador</span></div>
        </>}
      </div>
      <div className={s.fan} aria-hidden="true">{FAN.map((c) => <i key={c} style={{ background: c }} />)}</div>
    </header>
  );

  if (sent) return (
    <div className={s.page}>{header}
      <div className={s.done}><h1 className={s.h1}>¡Gracias, Marvin!</h1><p className={s.lead} style={{ margin: "0 auto" }}>Recibimos sus respuestas. Le escribiremos si alguna necesita más detalle.</p></div>
      <footer className={s.foot}>Levantamiento preparado por Grupo ZER para Green Box SRL</footer>
    </div>
  );

  return (
    <div className={s.page}>
      {header}
      <div className={s.prog}><div className={s.progIn}>
        <div className={s.bar}><b style={{ width: `${(done / ALL.length) * 100}%` }} /></div>
        <span className={s.progTxt}>{done} de {ALL.length}</span>
      </div></div>
      <main className={s.main}><div className={s.wrap}>
        <form onSubmit={submit} noValidate>
          <input className={s.hp} tabIndex={-1} autoComplete="off" aria-hidden="true" value={honey} onChange={(e) => setHoney(e.target.value)} />

          {SECTIONS.map((sec) => (
            <section className={s.sec} key={sec.t}>
              <h2 className={s.h2}>{sec.t}</h2>
              <p className={s.secD}>{sec.d}</p>
              {sec.q.map((q) => {
                const n = ALL.indexOf(q) + 1;
                const type = q.k === "one" ? "radio" : "checkbox";
                const cur = ans[q.id] || [];
                const opts = q.x ? [...q.o, OTRO] : q.o;
                return (
                  <fieldset key={q.id} id={"q-" + q.id} className={`${s.q} ${miss.includes(q.id) ? s.miss : ""}`}>
                    <legend className={s.legend}>{n}. {q.t}{q.r && <span className={s.req}> *</span>}</legend>
                    {q.h && <p className={s.hint}>{q.h}</p>}
                    <div className={s.opts}>
                      {opts.map((o) => {
                        const on = cur.includes(o);
                        return (
                          <label key={o} className={`${s.opt} ${on ? s.on : ""}`}>
                            <input type={type} name={q.id} value={o} checked={on} onChange={(e) => toggle(q, o, e.target.checked)} />
                            <span>{o === OTRO ? "Otro" : o}</span>
                          </label>
                        );
                      })}
                    </div>
                    {q.x && cur.includes(OTRO) && (
                      <input className={`${s.txt} ${s.other}`} placeholder="Especifique (opcional)" aria-label="Otro: especifique"
                        value={otros[q.id] || ""} onChange={(e) => setOtros({ ...otros, [q.id]: e.target.value })} />
                    )}
                  </fieldset>
                );
              })}
            </section>
          ))}

          <section className={s.sec}>
            <h2 className={s.h2}>Algo más</h2>
            <div className={s.q}>
              <label className={s.lbl} htmlFor="coment">¿Algo que debamos saber y no preguntamos?</label>
              <textarea id="coment" rows={4} className={s.txt} value={info.comentario} onChange={(e) => setInfo({ ...info, comentario: e.target.value })} />
            </div>
          </section>

          <div className={s.send}>
            <strong>¿Listo?</strong> Revise que las preguntas con <span className={s.req}>*</span> tengan respuesta.
            <div><button type="submit" className={s.btn} disabled={sending}>{sending ? "Enviando…" : "Enviar respuestas"}</button></div>
            <div role="status" aria-live="polite" className={`${s.msg} ${msg?.ok ? s.ok : s.err}`}>{msg?.t}</div>
            {fallback && (
              <div style={{ marginTop: 12 }}>
                <a className={s.btn} style={{ display: "inline-block", textDecoration: "none", marginRight: 10 }}
                  href={`mailto:support@zergrupo.com?subject=${encodeURIComponent("Levantamiento Green Box")}&body=${encodeURIComponent(asText())}`}>Enviar por correo</a>
                <button type="button" className={s.btn} style={{ background: "#fff", color: "#136a32" }} onClick={copyAll}>Copiar respuestas</button>
                <p className={s.hint} style={{ marginTop: 8 }}>Destino: support@zergrupo.com</p>
              </div>
            )}
          </div>
        </form>
      </div></main>
      <footer className={s.foot}>Levantamiento preparado por Grupo ZER para Green Box SRL · Santo Domingo, R. D.</footer>
    </div>
  );
}
