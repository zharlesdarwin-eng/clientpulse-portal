import { formatDate } from '@/lib/utils';
import type { Profile } from '@/types/database';

interface ClientTableProps {
  clients: Profile[];
}

export function ClientTable({ clients }: ClientTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800 font-medium">
          <tr>
            <th className="px-6 py-3">Naam</th>
            <th className="px-6 py-3">Bedrijf</th>
            <th className="px-6 py-3">E-mail</th>
            <th className="px-6 py-3">Rol</th>
            <th className="px-6 py-3">Klant sinds</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {clients.map((c) => (
            <tr key={c.id} className="hover:bg-slate-800/30">
              <td className="px-6 py-3.5 font-medium text-white">{c.full_name}</td>
              <td className="px-6 py-3.5 text-slate-300">{c.company_name || '-'}</td>
              <td className="px-6 py-3.5 text-slate-400">{c.email}</td>
              <td className="px-6 py-3.5">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-950 text-blue-300 border border-blue-800">
                  {c.role}
                </span>
              </td>
              <td className="px-6 py-3.5 text-slate-400">{formatDate(c.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
