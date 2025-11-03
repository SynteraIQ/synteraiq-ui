/**
 * CapEx Workflow Configuration
 *
 * Contains the workflow schema and default workflow data for CapEx proposals.
 * Separated from the page component to allow imports without violating Next.js page constraints.
 */

import type { Edge, Node } from '@xyflow/react';

export const CAPEX_DRAFT_WORKFLOW_DATA: { nodes: Node[], edges: Edge[] } = {
    "nodes": [
        {
            "id": "start-1",
            "type": "start",
            "position": {
                "x": 401.9303784984806,
                "y": 100
            },
            "data": {
                "nodeType": "start",
                "label": "On Proposal Submit",
                "metadata": {
                    "agent_id": "start",
                    "input": {
                        "trigger_event": "proposal.submitted"
                    }
                }
            },
            "draggable": false,
            "deletable": false,
            "measured": {
                "width": 300,
                "height": 100
            },
            "connectable": false,
            "selectable": true,
            "focusable": false
        },
        {
            "id": "group-1761064942181-kbp9b",
            "type": "group",
            "position": {
                "x": 301.93037849848065,
                "y": 300
            },
            "data": {
                "label": "Approval",
                "metadata": {
                    "agent_id": "group"
                }
            },
            "style": {
                "width": 500,
                "height": 764
            },
            "draggable": false,
            "selectable": false,
            "deletable": false,
            "focusable": false,
            "measured": {
                "width": 500,
                "height": 764
            },
            "connectable": false
        },
        {
            "id": "role-1761163890664-4t9mp",
            "type": "role",
            "position": {
                "x": 100,
                "y": 164
            },
            "data": {
                "nodeType": "role",
                "label": "Approval by Role",
                "metadata": {
                    "agent": {
                        "agent_id": "approval"
                    }
                }
            },
            "parentId": "group-1761064942181-kbp9b",
            "draggable": false,
            "connectable": false,
            "selectable": true,
            "deletable": true,
            "focusable": false,
            "measured": {
                "width": 300,
                "height": 100
            },
            "selected": false
        },
        {
            "id": "role-1761241697808-rgf2h",
            "type": "role",
            "position": {
                "x": 100,
                "y": 364
            },
            "data": {
                "nodeType": "role",
                "label": "Approval by Role",
                "metadata": {
                    "agent": {
                        "agent_id": "approval"
                    }
                }
            },
            "style": {
                "width": 300,
                "height": 100
            },
            "draggable": false,
            "connectable": false,
            "selectable": true,
            "deletable": true,
            "focusable": false,
            "parentId": "group-1761064942181-kbp9b",
            "measured": {
                "width": 300,
                "height": 100
            },
            "selected": true
        },
        {
            "id": "role-1761241699120-hvacd",
            "type": "role",
            "position": {
                "x": 100,
                "y": 564
            },
            "data": {
                "nodeType": "role",
                "label": "Approval by Role",
                "metadata": {
                    "agent": {
                        "agent_id": "approval"
                    }
                }
            },
            "style": {
                "width": 300,
                "height": 100
            },
            "draggable": false,
            "connectable": false,
            "selectable": true,
            "deletable": true,
            "focusable": false,
            "parentId": "group-1761064942181-kbp9b",
            "measured": {
                "width": 300,
                "height": 100
            }
        }
    ],
    "edges": [
        {
            "id": "e-start-1-start-source-group-1761064942181-kbp9b",
            "source": "start-1",
            "sourceHandle": "start-source",
            "target": "group-1761064942181-kbp9b",
            "targetHandle": "group-target",
            "type": "buttonEdge",
            "data": {}
        },
        {
            "id": "e-role-1761163890664-4t9mp-role-source-role-1761241697808-rgf2h",
            "source": "role-1761163890664-4t9mp",
            "sourceHandle": "role-source",
            "target": "role-1761241697808-rgf2h",
            "targetHandle": "role-target",
            "type": "buttonEdge"
        },
        {
            "id": "e-role-1761241697808-rgf2h-role-source-role-1761241699120-hvacd",
            "source": "role-1761241697808-rgf2h",
            "sourceHandle": "role-source",
            "target": "role-1761241699120-hvacd",
            "targetHandle": "role-target",
            "type": "buttonEdge"
        }
    ]
}
