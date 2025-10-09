import { Node, NodeProps } from '@xyflow/react';

/**
 * Data stored in the EmailNotificationNode
 */
export interface EmailNotificationNodeData {
    /**
     * The label/title of the email notification node
     */
    label: string;

    /**
     * The recipient of the email notification
     */
    recipient: string;

    /**
     * The message/subject of the email notification
     */
    message: string;
}

/**
 * Type definition for the EmailNotificationNode
 */
export type EmailNotificationNode = Node<EmailNotificationNodeData, 'emailNotification'>;

/**
 * Props for the EmailNotificationNode component
 */
export type EmailNotificationNodeProps = NodeProps<EmailNotificationNode>;
