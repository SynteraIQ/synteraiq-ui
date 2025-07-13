import Link from "next/link";

export const Sidebar = () => {
  return (
    <aside className="w-64 bg-white border-r h-full p-4 shadow-sm">
      <div className="font-bold text-lg mb-6">SynteraIQ</div>
      <nav className="space-y-2">
        <Link href="/schemas" className="block px-2 py-1 rounded hover:bg-gray-100">Schema Management</Link>
        <Link href="/assistants" className="block px-2 py-1 rounded hover:bg-gray-100">Assistants</Link>
        <Link href="/workflows" className="block px-2 py-1 rounded hover:bg-gray-100">Workflows</Link>
        <Link href="/users" className="block px-2 py-1 rounded hover:bg-gray-100">Users</Link>
        <Link href="/logs" className="block px-2 py-1 rounded hover:bg-gray-100">Audit Logs</Link>
      </nav>
    </aside>
  );
};