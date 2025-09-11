import { FileText, ScrollText, FileQuestion, Shield, Star, Tag, Image, Video } from 'lucide-react';
import type { DocumentType } from '../model/types';

/**
 * Configuration for each document type including styling and metadata
 */
export const documentTypeConfig: Record<DocumentType, {
    title: string;
    description: string;
    icon: typeof FileText;
    displayName: string;
    color: string;
}> = {
    'document': {
        title: 'Documentation',
        description: 'Technical guides and API docs',
        icon: FileText,
        displayName: 'documents',
        color: 'text-blue-600'
    },
    'procedure': {
        title: 'Procedures',
        description: 'Standard operating procedures',
        icon: ScrollText,
        displayName: 'procedures',
        color: 'text-purple-600'
    },
    'faq': {
        title: 'FAQs',
        description: 'Frequently asked questions',
        icon: FileQuestion,
        displayName: 'questions',
        color: 'text-green-600'
    },
    'policy': {
        title: 'Policies',
        description: 'Company policies and guidelines',
        icon: Shield,
        displayName: 'policies',
        color: 'text-red-600'
    },
    'workflow': {
        title: 'Workflows',
        description: 'Process workflows and automation',
        icon: Star,
        displayName: 'workflows',
        color: 'text-yellow-600'
    },
    'asset': {
        title: 'Assets',
        description: 'Digital assets and resources',
        icon: Tag,
        displayName: 'assets',
        color: 'text-indigo-600'
    },
    'image': {
        title: 'Images',
        description: 'Visual content and diagrams',
        icon: Image,
        displayName: 'images',
        color: 'text-pink-600'
    },
    'video': {
        title: 'Videos',
        description: 'Training videos and tutorials',
        icon: Video,
        displayName: 'videos',
        color: 'text-orange-600'
    }
};

/**
 * Get the configuration for a specific document type
 */
export const getDocumentTypeConfig = (type: DocumentType) => {
    return documentTypeConfig[type] || documentTypeConfig['document'];
};

/**
 * Get the icon component for a document type
 */
export const getDocumentTypeIcon = (type: DocumentType, className?: string) => {
    const config = getDocumentTypeConfig(type);
    const Icon = config.icon;
    return <Icon className={className} />;
};

/**
 * Format count string for display
 */
export const formatDocumentCount = (count: number, displayName: string): string => {
    if (count === 0) return `No ${displayName}`;
    if (count === 1) return `1 ${displayName.slice(0, -1)}`; // Remove 's' for singular
    return `${count} ${displayName}`;
};