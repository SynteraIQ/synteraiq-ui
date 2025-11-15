# IQPanel Contextual Suggestions Plan

## Objective
Add context-aware chat suggestions (chips + typeahead) to the IQPanel overlay so users can quickly trigger prompts like “budget summary” or “pending approvals” without leaving the current page.

## Steps
1. Suggestion Catalog & Hook  
   - Extend `ChatProvider` / `useIqPanel` to expose a `suggestions` object keyed by playbook/page.  
   - Include helper functions to filter suggestions by input text and to mark frequently used prompts.  
   - Seed with CapEx defaults (budget summary, department allocations, pending approvals, AOP status).

2. Input UI Enhancements  
   - Update `IQPanelChatInput` to show default suggestion chips when the input is empty.  
   - While typing, display a typeahead dropdown showing matches (e.g., “budget summary”).  
   - Selecting a chip/dropdown entry either autofills the input or immediately sends the prompt (configurable).

3. Page Integration & Docs  
   - Ensure CapEx proposal/approval views provide their context so the hook returns the right suggestions.  
   - Update the dynamic demo page documentation to cover the new suggestion behavior and examples.

## Follow-on Polish
- chat-history-ui: Truncate long conversation titles/last messages in the drawer and show a “Draft chat” placeholder when empty.
- suggestion-analytics: Fire a lightweight console log (telemetry hook later) whenever a suggestion chip/dropdown item is selected.

