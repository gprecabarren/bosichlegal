"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { searchEntries, type SearchEntry } from "@/lib/admin-search";
import { loadAdminSearch } from "./search-actions";

export function AdminSearch() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [entries, setEntries] = useState<SearchEntry[]>([]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const requested = useRef(false);
  const matches = query.trim() ? searchEntries(entries, query) : entries.slice(0, 6);
  const choose = (entry: SearchEntry) => {
    dialog.current?.close();
    router.push(entry.href);
  };

  function open() {
    if (dialog.current?.open || document.querySelector("dialog[open]")) return;
    setQuery("");
    setActive(0);
    dialog.current?.showModal();
    if (requested.current) return;
    setLoading(true);
    requested.current = true;
    void loadAdminSearch().then(setEntries).catch(() => { requested.current = false; }).finally(() => setLoading(false));
  }

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return <>
    <button type="button" className="workspace-search-trigger" onClick={open}><Search size={18} /><span>Buscar en el panel</span><kbd>Ctrl / ⌘ K</kbd></button>
    <dialog className="workspace-search" ref={dialog} aria-label="Buscar en el panel" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="workspace-search-box">
        <div className="workspace-search-input"><Search size={20} />
          <input autoFocus value={query} role="combobox" aria-label="Buscar en el panel" aria-expanded="true" aria-autocomplete="list" aria-controls="workspace-search-results" aria-activedescendant={matches[active] ? `workspace-result-${active}` : undefined} placeholder="Buscar secciones, campos y publicaciones" onChange={event => { setQuery(event.target.value.slice(0, 100)); setActive(0); }} onKeyDown={event => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const index = Math.max(0, Math.min(matches.length - 1, active + (event.key === "ArrowDown" ? 1 : -1)));
              setActive(index);
              document.getElementById(`workspace-result-${index}`)?.scrollIntoView({ block: "nearest" });
            }
            if (event.key === "Enter" && matches[active]) { event.preventDefault(); choose(matches[active]); }
          }} />
          <button className="workspace-icon" type="button" aria-label="Cerrar búsqueda" onClick={() => dialog.current?.close()}><X size={20} /></button>
        </div>
        <ul id="workspace-search-results" role="listbox" aria-label="Resultados">
          {matches.map((entry, index) => <li key={`${entry.href}-${entry.title}`} role="option" id={`workspace-result-${index}`} aria-selected={index === active} onMouseEnter={() => setActive(index)} onMouseDown={event => event.preventDefault()} onClick={() => choose(entry)}>
            <span><strong>{entry.title}</strong><small>{entry.trail}</small></span><ArrowUpRight size={16} />
          </li>)}
        </ul>
        {!matches.length ? <p role="status">{loading ? "Cargando resultados…" : query ? "No encontramos coincidencias." : "No se pudo cargar el buscador."}</p> : null}
      </div>
    </dialog>
  </>;
}
