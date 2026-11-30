import { formatDate } from '@/lib/utils';
import type { Profile } from '@/types/database';

interface ClientTableProps {
  clients: Profile[];
}

export function ClientTable({ clients }: ClientTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-semibold">
          <tr>
            <th className="px-6 py-3">Naam</th>
            <th className="px-6 py-3">Bedrijf</th>
            <th className="px-6 py-3">E-mail</th>
            <th className="px-6 py-3">Rol</th>
            <th className="px-6 py-3">Klant sinds</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {clients.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-3.5 font-medium text-slate-900">
                {c.full_name}
              </td>
              <td className="px-6 py-3.5 text-slate-600">
                {c.company_name || '-'}
              </td>
              <td className="px-6 py-3.5 text-slate-600">{c.email}</td>
              <td className="px-6 py-3.5">
                <span
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border ${
                    c.role === 'admin'
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200'
                  }`}
                >
                  {c.role}
                </span>
              </td>
              <td className="px-6 py-3.5 text-slate-500 tabular-nums">
                {formatDate(c.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
