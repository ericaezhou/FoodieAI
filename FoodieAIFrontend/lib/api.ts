/**
 * API Service for FoodieAI Backend Communication
 * Handles all HTTP requests to the backend server
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface HotPepperRestaurant {
  id: string;
  name: string;
  address: string;
  station: string;
  genre: string;
  budget: string;
  access: string;
  open: string;
  close: string;
  photo: string;
  url: string;
  lat: number;
  lng: number;
}

export interface RestaurantData {
  count: number;
  total: number;
  shops: HotPepperRestaurant[];
}

export interface ChatResponse {
  message: {
    role: string;
    content: string;
  };
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model: string;
  restaurants?: RestaurantData | null;
}

/**
 * Send a chat message to the backend
 * @param messages - Array of conversation messages
 * @returns GPT's response
 */
export async function sendChatMessage(messages: Message[]): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages,
      model: 'gpt-4',
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get response from backend');
  }

  return response.json();
}

/**
 * Stream chat messages for real-time responses
 * @param messages - Array of conversation messages
 * @param onChunk - Callback for each chunk of text
 */
export async function streamChatMessage(
  messages: Message[],
  onChunk: (content: string) => void
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/chat/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages,
      model: 'gpt-4',
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to stream response from backend');
  }

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();

  if (!reader) {
    throw new Error('Response body is not readable');
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.slice(6));
          if (data.content) {
            onChunk(data.content);
          }
          if (data.done) {
            return;
          }
        } catch (e) {
          // Ignore malformed JSON
        }
      }
    }
  }
}

/**
 * Check backend health
 */
export async function checkHealth(): Promise<{ status: string; message: string }> {
  const response = await fetch(`${API_BASE_URL}/health`);
  return response.json();
}
