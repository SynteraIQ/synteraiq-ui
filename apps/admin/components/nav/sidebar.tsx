import Link from "next/link";
import {
  MessageSquare,
  Bot,
  Users,
  Workflow,
  FileText,
  Activity,
} from "lucide-react";

export const Sidebar = () => {
  return (
    <aside className="w-64 bg-white border-r h-full p-4 shadow-sm">
      <div className="font-bold text-lg mb-6">Beezops</div>
      <nav className="space-y-2">
        <Link
          href="/dashboard"
          className="flex items-center px-2 py-1 rounded hover:bg-gray-100"
        >
          <Activity className="h-4 w-4 mr-2" />
          Dashboard
        </Link>
        <Link
          href="/chat"
          className="flex items-center px-2 py-1 rounded hover:bg-gray-100"
        >
          <MessageSquare className="h-4 w-4 mr-2" />
          AI Assistant
        </Link>
        <Link
          href="/capex-proposal"
          className="flex items-center px-2 py-1 rounded hover:bg-gray-100"
        >
          <FileText className="h-4 w-4 mr-2" />
          CapEx Requests
        </Link>
        <Link
          href="/assistants"
          className="flex items-center px-2 py-1 rounded hover:bg-gray-100"
        >
          <Bot className="h-4 w-4 mr-2" />
          Assistants
        </Link>
        <Link
          href="/workflows"
          className="flex items-center px-2 py-1 rounded hover:bg-gray-100"
        >
          <Workflow className="h-4 w-4 mr-2" />
          Workflows
        </Link>
        <Link
          href="/users"
          className="flex items-center px-2 py-1 rounded hover:bg-gray-100"
        >
          <Users className="h-4 w-4 mr-2" />
          Users
        </Link>
        <Link
          href="/analytics"
          className="flex items-center px-2 py-1 rounded hover:bg-gray-100"
        >
          <Activity className="h-4 w-4 mr-2" />
          Analytics
        </Link>
      </nav>
    </aside>
  );
};
