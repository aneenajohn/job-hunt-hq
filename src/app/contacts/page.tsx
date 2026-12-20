"use client";

import { useData } from "@/lib/data/data-provider";

export default function ContactsPage() {
  const { state } = useData();
  if (!state) return <p className="text-zinc-500">Loading…</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Contacts</h1>
      <table className="w-full overflow-hidden rounded-lg border border-zinc-200 bg-white text-sm">
        <thead className="bg-zinc-100 text-left text-zinc-500">
          <tr>
            <th className="px-4 py-2 font-medium">Name</th>
            <th className="px-4 py-2 font-medium">Company</th>
            <th className="px-4 py-2 font-medium">Role</th>
            <th className="px-4 py-2 font-medium">Referrals</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200">
          {state.contacts.map((c) => (
            <tr key={c.id}>
              <td className="px-4 py-2">{c.name}</td>
              <td className="px-4 py-2">{c.company ?? "—"}</td>
              <td className="px-4 py-2">{c.role ?? "—"}</td>
              <td className="px-4 py-2">{state.referrals.filter((r) => r.contactId === c.id).length}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
