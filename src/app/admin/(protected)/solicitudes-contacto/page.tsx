import { AdminContacts } from "../../AdminContacts";
import { listContactSubmissions } from "@/lib/contact-submissions";
import Link from "next/link";
import { Settings } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ContactRequestsPage({ searchParams }: { searchParams: Promise<{ page?: string; trashPage?: string }> }) {
  const params = await searchParams;
  const result = await Promise.all([
      listContactSubmissions({ page: Number(params.page || 1) }),
      listContactSubmissions({ trashed: true, page: Number(params.trashPage || 1) }),
  ]).catch(() => null);
  return (
    <>
      <div className="contact-settings-nav"><Link href="/admin/solicitudes-contacto/configuracion" className="button button-secondary"><Settings size={18} /> Configurar formulario y avisos</Link></div>
      {result ? <AdminContacts active={result[0]} trash={result[1]} /> : <p className="admin-warning" role="alert">No se pudieron cargar las solicitudes y su papelera. Revisa la conexión y la migración de la papelera.</p>}
    </>
  );
}
