import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Knowledge IQ | SynteraIQ',
    description: 'Centralized knowledge base for documentation, templates, and best practices',
};

export default function KnowledgeLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}