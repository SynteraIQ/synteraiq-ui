import { AutofillCapexResponse } from "@/types/capex/autofill-capex";

export type AutofillFieldType =
  | "text"
  | "long-text"
  | "number"
  | "currency"
  | "json"
  | "list";

export interface AutofillFieldMapping {
  /**
   * Key returned by the Autofill service (AutofillCapexResponse).
   */
  extractionKey: keyof AutofillCapexResponse;
  /**
   * Form field that will be populated with the extracted value.
   */
  formField: string;
  /**
   * Human-readable label displayed in the UI.
   */
  label: string;
  /**
   * Field grouping (used for bulk accept/reject actions).
   */
  group: "financial" | "narrative" | "details" | "metadata";
  /**
   * Field type – controls formatting and validation.
   */
  type: AutofillFieldType;
  /**
    * Whether the field is required for Accept All actions.
    */
  required?: boolean;
  /**
   * Optional transformer for normalizing extracted values.
   */
  transform?: (value: unknown) => unknown;
  /**
   * Optional validator to ensure only valid data is suggested.
   */
  validate?: (value: unknown) => boolean;
}

export interface FieldSuggestion {
  fieldName: string;
  fieldLabel: string;
  value: string | number | null | undefined;
  confidence: number;
  type: AutofillFieldType;
  group: AutofillFieldMapping["group"];
  isLongText?: boolean;
  source?: string;
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const toTrimmedString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : String(value ?? "");

const stringifyJson = (value: unknown): string =>
  typeof value === "string" ? value : JSON.stringify(value, null, 2);

const ensureNumber = (value: unknown): number | null => {
  if (typeof value === "number") return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export const AUTOFILL_FIELD_MAPPINGS: AutofillFieldMapping[] = [
  {
    extractionKey: "project_name",
    formField: "name",
    label: "Project Name",
    required: true,
    type: "text",
    group: "details",
    transform: toTrimmedString,
    validate: isNonEmptyString,
  },
  {
    extractionKey: "description",
    formField: "description",
    label: "Description",
    type: "long-text",
    group: "narrative",
    transform: toTrimmedString,
    validate: isNonEmptyString,
  },
  {
    extractionKey: "justification",
    formField: "justification",
    label: "Business Justification",
    type: "long-text",
    group: "narrative",
    transform: toTrimmedString,
    validate: isNonEmptyString,
  },
  {
    extractionKey: "estimated_cost",
    formField: "amount",
    label: "Estimated Cost",
    type: "currency",
    group: "financial",
    transform: ensureNumber,
    validate: (value) => ensureNumber(value) !== null,
  },
  {
    extractionKey: "payback_roi",
    formField: "payback_roi",
    label: "Payback / ROI",
    type: "text",
    group: "financial",
    transform: toTrimmedString,
  },
  {
    extractionKey: "timeline",
    formField: "timeline",
    label: "Timeline",
    type: "text",
    group: "details",
    transform: toTrimmedString,
  },
  {
    extractionKey: "vendor",
    formField: "vendor",
    label: "Vendor",
    type: "text",
    group: "details",
    transform: toTrimmedString,
  },
  {
    extractionKey: "cost_breakdown",
    formField: "cost_breakdown",
    label: "Cost Breakdown",
    type: "json",
    group: "financial",
    transform: stringifyJson,
  },
  {
    extractionKey: "proposal_number",
    formField: "proposal_no",
    label: "Proposal Number",
    type: "text",
    group: "metadata",
    transform: toTrimmedString,
  },
];

/**
 * Convert Autofill service response into UI suggestions using mapping config.
 */
export const buildAutofillSuggestions = (
  result: AutofillCapexResponse | null
): FieldSuggestion[] => {
  if (!result) {
    return [];
  }

  const suggestions: FieldSuggestion[] = [];
  const confidenceScores = result.confidence_scores ?? {};

  AUTOFILL_FIELD_MAPPINGS.forEach((mapping) => {
    const rawValue = (result as unknown as Record<string, unknown>)[mapping.extractionKey as string];

    if (rawValue === undefined || rawValue === null) {
      return;
    }

    if (mapping.validate && !mapping.validate(rawValue)) {
      return;
    }

    const transformedValue = mapping.transform ? mapping.transform(rawValue) : rawValue;

    suggestions.push({
      fieldName: mapping.formField,
      fieldLabel: mapping.label,
      value: transformedValue as FieldSuggestion["value"],
      confidence: confidenceScores[mapping.extractionKey as string] ?? 0,
      type: mapping.type,
      group: mapping.group,
      isLongText: mapping.type === "long-text" || mapping.type === "json",
    });
  });

  return suggestions;
};

