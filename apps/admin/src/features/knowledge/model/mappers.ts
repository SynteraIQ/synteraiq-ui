import { generateSlug } from "@synteraiq/design-system";
import { TopicItem } from "./types";

/**
 * Maps API topics array to sidebar topic items format
 * Transforms strings into objects with id, label, and checked properties
 *
 * @param topics - Array of topic strings from the API
 * @returns Array of TopicItem objects for the sidebar component
 *
 * @example
 * ```ts
 * const apiTopics = ["Communication with ATC", "Lighting", "Safety Risk Assessment"];
 * const sidebarTopics = mapTopicsToSidebarFormat(apiTopics);
 * // Result:
 * // [
 * //   { id: "communication-with-atc", label: "Communication with ATC", checked: false },
 * //   { id: "lighting", label: "Lighting", checked: false },
 * //   { id: "safety-risk-assessment", label: "Safety Risk Assessment", checked: false }
 * // ]
 * ```
 */
export function mapTopicsToSidebarFormat(topics: string[]): TopicItem[] {
  return topics.map(topic => ({
    id: generateSlug(topic),
    label: topic,
    checked: false
  }));
}