import { fetchClient } from "@/src/shared/utils/api-client";
import { getErrorMessage } from "@synteraiq/design-system";
import {
    CreateChatSessionRequest,
    CreateChatSessionResponse,
    ListChatSessionsRequest,
    ListChatSessionsResponse,
    GetChatSessionResponse,
    UpdateChatSessionTitleRequest,
    UpdateChatSessionTitleResponse,
    DeleteChatSessionResponse
} from "../model/types";

/**
 * Creates a new chat session for a workspace
 * @param request - Contains workspace_id and optional title and context metadata
 * @returns The created chat session
 */
export const createChatSession = async (
    request: CreateChatSessionRequest
): Promise<CreateChatSessionResponse> => {
    const response = await fetchClient('/chat/sessions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        throw new Error(getErrorMessage(response, 'Failed to create chat session'));
    }

    return response.json();
};

/**
 * Fetches all chat sessions for a workspace with pagination
 * @param request - Contains workspace_id and pagination parameters
 * @returns List of chat sessions with total count
 */
export const fetchChatSessions = async (
    request: ListChatSessionsRequest
): Promise<ListChatSessionsResponse> => {
    const { workspace_id, limit = 50, offset = 0 } = request;
    const url = `/chat/sessions?workspace_id=${workspace_id}&limit=${limit}&offset=${offset}`;

    const response = await fetchClient(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        }
    });

    if (!response.ok) {
        throw new Error(getErrorMessage(response, 'Failed to fetch chat sessions'));
    }

    return response.json();
};

/**
 * Fetches a single chat session with all its messages
 * @param sessionId - The chat session ID
 * @returns The chat session with messages
 */
export const fetchChatSession = async (
    sessionId: string
): Promise<GetChatSessionResponse> => {
    const response = await fetchClient(`/chat/sessions/${sessionId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        }
    });

    if (!response.ok) {
        throw new Error(getErrorMessage(response, 'Failed to fetch chat session'));
    }

    return response.json();
};

/**
 * Updates the title of a chat session
 * @param sessionId - The chat session ID
 * @param request - Contains the new title
 * @returns The updated chat session
 */
export const updateChatSessionTitle = async (
    sessionId: string,
    request: UpdateChatSessionTitleRequest
): Promise<UpdateChatSessionTitleResponse> => {
    const response = await fetchClient(`/chat/sessions/${sessionId}/title`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        throw new Error(getErrorMessage(response, 'Failed to update session title'));
    }

    return response.json();
};

/**
 * Deletes a chat session and all its messages
 * @param sessionId - The chat session ID
 * @returns Success status and message
 */
export const deleteChatSession = async (
    sessionId: string
): Promise<DeleteChatSessionResponse> => {
    const response = await fetchClient(`/chat/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        }
    });

    if (!response.ok) {
        throw new Error(getErrorMessage(response, 'Failed to delete chat session'));
    }

    return response.json();
};

