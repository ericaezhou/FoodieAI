# FoodieAI Backend

A backend wrapper around OpenAI's GPT API with integrated restaurant search capabilities using Hot Pepper Gourmet API.

## Features

- RESTful API endpoint for chat completions
- **AI-powered restaurant recommendations** using Hot Pepper Gourmet database
- **OpenAI Function Calling** - GPT automatically searches restaurants when needed
- Streaming support for real-time responses
- CORS enabled for frontend integration
- Error handling and validation
- Environment-based configuration

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```
OPENAI_API_KEY=sk-your-api-key-here
HOTPEPPER_API_KEY=your-hotpepper-api-key-here
PORT=3000
```

**Getting a Hot Pepper API Key:**
1. Visit [Recruit Web Services](https://webservice.recruit.co.jp/)
2. Click on "新規登録" (New Registration)
3. Follow the registration process
4. Once registered, you'll receive your API key for Hot Pepper Gourmet API

### 3. Run the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Health Check

**GET** `/health`

Returns server status.

```bash
curl http://localhost:3000/health
```

### Chat Completion

**POST** `/api/chat`

Send messages to GPT and receive a response.

**Request Body:**
```json
{
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ],
  "model": "gpt-4",
  "temperature": 0.7,
  "max_tokens": 1000
}
```

**Response:**
```json
{
  "message": {
    "role": "assistant",
    "content": "Hello! How can I help you today?"
  },
  "usage": {
    "prompt_tokens": 20,
    "completion_tokens": 10,
    "total_tokens": 30
  },
  "model": "gpt-4"
}
```

**Example - General Chat:**
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "What is the capital of France?"}
    ]
  }'
```

**Example - Restaurant Search (with AI Function Calling):**
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "What are the best sushi places in Shinjuku?"}
    ]
  }'
```

The AI will automatically:
1. Detect that you're asking for restaurant recommendations
2. Call the `search_restaurants` function with appropriate parameters
3. Fetch real restaurant data from Hot Pepper Gourmet
4. Format and present the recommendations to you

**Supported locations:** Tokyo, Shinjuku, Shibuya, Ginza, Roppongi, Osaka, Umeda, Namba, Kyoto, Yokohama, Fukuoka, Sapporo, Nagoya

### Streaming Chat

**POST** `/api/chat/stream`

Stream GPT responses in real-time using Server-Sent Events (SSE).

**Request Body:** Same as `/api/chat`

**Response:** Server-Sent Events stream

```
data: {"content":"Hello"}
data: {"content":"!"}
data: {"content":" How"}
data: {"content":" can"}
data: {"content":" I"}
data: {"content":" help"}
data: {"done":true}
```

## Frontend Integration

### Standard Request

```javascript
const response = await fetch('http://localhost:3000/api/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    messages: [
      { role: 'user', content: 'Hello!' }
    ]
  })
});

const data = await response.json();
console.log(data.message.content);
```

### Streaming Request

```javascript
const response = await fetch('http://localhost:3000/api/chat/stream', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    messages: [
      { role: 'user', content: 'Tell me a story' }
    ]
  })
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  const chunk = decoder.decode(value);
  const lines = chunk.split('\n');

  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const data = JSON.parse(line.slice(6));
      if (data.content) {
        console.log(data.content);
      }
    }
  }
}
```

## Notes

- By default, the server uses GPT-4. You can specify different models like `gpt-3.5-turbo` or `gpt-4-turbo` in the request.
- Note: There is no GPT-5 model available yet. The latest models are GPT-4, GPT-4-turbo, and GPT-3.5-turbo.
- Make sure your OpenAI API key has sufficient credits and permissions.
- The server includes CORS support for cross-origin requests from your frontend.

## Security Considerations

- Never commit your `.env` file with real API keys
- Consider adding rate limiting for production use
- Add authentication/authorization if needed
- Validate and sanitize all inputs
