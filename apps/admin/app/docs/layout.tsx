import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'DocumentIQ | SynteraIQ',
    description: 'Intelligent document management and search powered by AI',
};

export default function DocsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}