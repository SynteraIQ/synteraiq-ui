import { generateSlug } from "@synteraiq/design-system";
import { TopicItem, TopicItemWithDocuments, TopicWithDocuments } from "./types";

/**
 * Maps topics with document IDs to sidebar topic items format
 * Transforms topic objects with document_ids into UI objects with id, label, checked, and document_ids properties
 * Used for the /topics/all endpoint which returns the new format
 *
 * @param topics - Array of topic objects from the API (with topic name and document_ids)
 * @returns Array of TopicItemWithDocuments objects for the sidebar component
 *
 * @example
 * ```ts
 * const apiTopics = [
 *   { topic: "Communication with ATC", document_ids: ["doc1", "doc2"] },
 *   { topic: "Lighting", document_ids: ["doc3"] }
 * ];
 * const sidebarTopics = mapTopicsWithDocumentIds(apiTopics);
 * // Result:
 * // [
 * //   { id: "communication-with-atc", label: "Communication with ATC", checked: false, document_ids: ["doc1", "doc2"] },
 * //   { id: "lighting", label: "Lighting", checked: false, document_ids: ["doc3"] }
 * // ]
 * ```
 */
export function mapTopicsWithDocumentIds(topics: TopicWithDocuments[]): TopicItemWithDocuments[] {
  return topics.map(topicObj => ({
    id: generateSlug(topicObj.topic),
    label: topicObj.topic,
    checked: false,
    document_ids: topicObj.document_ids
  }));
}

/**
 * Maps simple topic strings to sidebar topic items format
 * Transforms string array into UI objects with id, label, and checked properties
 * Used for the /documents/{id}/topics endpoint which returns the old format
 *
 * @param topics - Array of topic strings from the API
 * @returns Array of TopicItem objects for the sidebar component
 *
 * @example
 * ```ts
 * const apiTopics = ["Communication with ATC", "Lighting", "Safety"];
 * const sidebarTopics = mapTopicsList(apiTopics);
 * // Result:
 * // [
 * //   { id: "communication-with-atc", label: "Communication with ATC", checked: false },
 * //   { id: "lighting", label: "Lighting", checked: false },
 * //   { id: "safety", label: "Safety", checked: false }
 * // ]
 * ```
 */
export function mapTopicsList(topics: string[]): TopicItem[] {
  return topics.map(topic => ({
    id: generateSlug(topic),
    label: topic,
    checked: false
  }));
}
