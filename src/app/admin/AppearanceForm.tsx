"use client";

import { startTransition, useActionState, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { appearanceOf, defaultAppearance, validBrandLogo } from "@/lib/appearance";
import { ServicePageImageField } from "./ServicePageImageField";
import { saveAppearanceAction } from "./appearance-actions";

export function AppearanceForm({ initial }: { initial: ReturnType<typeof appearanceOf> }) {
  const [values, setValues] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [state, action, pending] = useActionState(saveAppearanceAction, null);
  return <form className="admin-form appearance-form" onSubmit={event => {
    event.preventDefault();
    if (pending || uploading) return;
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }}>
    <div className="editor-section-heading"><h2>Identidad visual</h2><button type="button" className="button button-secondary" onClick={() => setValues(defaultAppearance)} disabled={uploading || pending}><RotateCcw size={16} />Restaurar valores originales</button></div>
    <section>
      <h3>Colores y tipografía</h3>
      <div className="form-grid">
        {(["accent", "paper"] as const).map(key => <label key={key}>{key === "accent" ? "Acento" : "Fondo claro"}<span className="appearance-swatch"><input type="color" name={key} value={values[key]} onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))} /><span>{values[key].toUpperCase()}</span></span></label>)}
      </div>
      <label>Tipografía de títulos<select name="headings" value={values.headings} onChange={event => setValues(current => ({ ...current, headings: event.target.value === "modern" ? "modern" : "classic" }))}><option value="classic">Clásica · Garamond</option><option value="modern">Moderna · Cabinet Grotesk</option></select></label>
      <div className="appearance-preview" style={{ background: values.paper, borderTopColor: values.accent }}>
        <h3 style={{ fontFamily: values.headings === "modern" ? "var(--font-sans)" : "var(--font-serif)" }}>Bosich Legal</h3><span>Asesoría y representación jurídica</span>
      </div>
    </section>
    <div className="form-grid">
      {(["headerLogo", "footerLogo"] as const).map(key => <section key={key}>
        <h3>{key === "headerLogo" ? "Logo del encabezado" : "Logo del pie de página"}</h3>
        <input type="hidden" name={key} value={values[key]} />
        <ServicePageImageField value={values[key]} alt="Bosich Legal" uploading={uploading} isImageUrl={validBrandLogo} onUploading={setUploading} onChange={url => setValues(current => ({ ...current, [key]: url }))} />
      </section>)}
    </div>
    <div className="admin-actions"><button className="button" disabled={pending || uploading}><Save size={17} />{pending ? "Guardando…" : "Guardar apariencia"}</button>{state ? <p role="status" className={state.ok ? "admin-success" : "admin-error"}>{state.message}</p> : null}</div>
  </form>;
}
