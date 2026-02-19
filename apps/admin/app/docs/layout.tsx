import { DocsSidebar } from '@/src/features/docs/ui/DocsSidebar';
import Link from 'next/link';

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full">
      <DocsSidebar />
      <div className="flex-1 min-w-0">
        <div className="border-b border-border bg-background px-6 py-3">
          <Link href="/docs" className="text-sm text-muted-foreground hover:text-foreground">
            Docs
          </Link>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
