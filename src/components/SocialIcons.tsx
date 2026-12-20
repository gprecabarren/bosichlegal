import { nexoProfile } from "@/lib/nexo";

export function Instagram({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path strokeLinecap="round" d="M17.5 6.5h.01" /></svg>;
}

export function Linkedin({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 8h4v13H3zm2-6a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm5 6h4v1.7a4.3 4.3 0 0 1 7.5 3.1V21h-4v-7.2c0-1.4-.5-2.2-1.7-2.2s-1.8.9-1.8 2.2V21h-4z" /></svg>;
}

export function NexoLink({ profile, label = false }: { profile?: string; label?: boolean }) {
  const url = nexoProfile(profile);
  return url ? <a className="social-nexo" href={url} aria-label="Perfil en NexoAbogados" title="NexoAbogados" target="_blank" rel="me noopener noreferrer"><img src="/assets/brand/nexoabogados-mark.png" width={24} height={24} alt="" />{label ? "NexoAbogados" : null}</a> : null;
}
