const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');
const { searchRestaurants, getAreaCode } = require('./hotpepper');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Define the restaurant search tool for OpenAI
const tools = [
  {
    type: 'function',
    function: {
      name: 'search_restaurants',
      description: 'Search for restaurants in Japan using Hot Pepper Gourmet. Use this when users ask for restaurant recommendations, want to find places to eat, or ask about specific cuisines in Japanese cities.',
      parameters: {
        type: 'object',
        properties: {
          keyword: {
            type: 'string',
            description: 'Search keyword (e.g., "sushi", "ramen", "Italian"). Can include restaurant name, food type, or area.'
          },
          location: {
            type: 'string',
            description: 'Location name (e.g., "tokyo", "shinjuku", "shibuya", "osaka", "kyoto"). Use the most specific area mentioned by the user.'
          },
          count: {
            type: 'number',
            description: 'Number of restaurants to return (max 3 for best UI display)',
            default: 3
          }
        },
        required: ['location']
      }
    }
  }
];

// Chat endpoint with function calling
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, model = 'gpt-4', temperature = 0.7, max_tokens = 2000 } = req.body;

    // Validate input
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: 'Invalid request. Messages array is required.'
      });
    }

    // Call OpenAI API with tools
    let completion = await openai.chat.completions.create({
      model: model,
      messages: messages,
      temperature: temperature,
      max_tokens: max_tokens,
      tools: tools,
      tool_choice: 'auto',
    });

    let responseMessage = completion.choices[0].message;
    let restaurantData = null;

    // Handle function calls
    if (responseMessage.tool_calls) {
      // Add assistant's response with tool calls to messages
      const updatedMessages = [...messages, responseMessage];

      // Execute each tool call
      for (const toolCall of responseMessage.tool_calls) {
        if (toolCall.function.name === 'search_restaurants') {
          const args = JSON.parse(toolCall.function.arguments);

          // Get area code from location
          const areaCode = getAreaCode(args.location);

          // Determine if it's a large area (Z code) or middle area (Y code)
          const searchParams = {
            keyword: args.keyword,
            count: 20, // Fetch up to 20 restaurants for GPT to choose from
          };

          if (areaCode) {
            if (areaCode.startsWith('Z')) {
              searchParams.large_area = areaCode;
            } else if (areaCode.startsWith('Y')) {
              searchParams.middle_area = areaCode;
            }
          }

          console.log('Searching restaurants:', searchParams);

          const results = await searchRestaurants(searchParams);

          // Have GPT select the best 3 restaurants from the candidates (BEFORE translation to save costs)
          if (results.shops && results.shops.length > 3) {
            try {
              // Extract previously recommended restaurant names from conversation history
              const previousRestaurants = [];
              messages.forEach(msg => {
                if (msg.role === 'tool' && msg.name === 'search_restaurants') {
                  try {
                    const toolData = JSON.parse(msg.content);
                    if (toolData.shops && Array.isArray(toolData.shops)) {
                      toolData.shops.forEach(shop => {
                        if (shop.name) previousRestaurants.push(shop.name);
                      });
                    }
                  } catch (e) {
                    // Ignore parsing errors
                  }
                }
              });

              // Build selection prompt with conversation context
              const conversationContext = messages
                .filter(msg => msg.role === 'user' || msg.role === 'assistant')
                .map(msg => `${msg.role}: ${msg.content}`)
                .join('\n');

              let selectionPrompt = `You are helping select the best 3 restaurants from a list of ${results.shops.length} candidates.

CONVERSATION HISTORY:
${conversationContext}

Available restaurants (Japanese text is okay, you can read it):
${results.shops.map((shop, i) => `${i}. ${shop.name} - ${shop.genre} - ${shop.budget} - ${shop.station_name}駅`).join('\n')}

Based on the user's preferences and conversation context, select the 3 BEST restaurants that:
1. Best match the user's specific requirements (cuisine, location preferences, price range, atmosphere, etc.)
2. Offer good value for the price range
3. Provide variety (different price points, atmospheres, or specialties)
4. Have convenient locations/access`;

              if (previousRestaurants.length > 0) {
                selectionPrompt += `\n\nIMPORTANT: The following restaurants have already been recommended. DO NOT select them again:
${previousRestaurants.join(', ')}`;
              }

              selectionPrompt += `\n\nReturn the indices (0-based) of your top 3 picks as JSON: {"selected_indices": [index1, index2, index3]}`;

              const selectionResponse = await openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                  { role: 'system', content: 'You are a restaurant expert who selects the best dining options for users. You can read Japanese. Always return valid JSON.' },
                  { role: 'user', content: selectionPrompt }
                ],
                temperature: 0.7,
              });

              const selectionContent = selectionResponse.choices[0].message.content.trim();
              const selectionJson = selectionContent.replace(/^```json\n?/, '').replace(/\n?```$/, '');
              const selection = JSON.parse(selectionJson);

              if (selection.selected_indices && Array.isArray(selection.selected_indices) && selection.selected_indices.length === 3) {
                const selectedShops = selection.selected_indices.map(idx => results.shops[idx]).filter(shop => shop);
                if (selectedShops.length === 3) {
                  results.shops = selectedShops;
                  console.log(`GPT selected restaurants at indices: ${selection.selected_indices.join(', ')}`);
                } else {
                  // Fallback to first 3 if selection failed
                  results.shops = results.shops.slice(0, 3);
                  console.log('Selection had invalid indices, using first 3');
                }
              } else {
                results.shops = results.shops.slice(0, 3);
                console.log('Selection format invalid, using first 3');
              }
            } catch (selectionError) {
              console.error('Selection error:', selectionError.message);
              // Fallback to first 3 restaurants
              results.shops = results.shops.slice(0, 3);
            }
          }

          // Translate only the selected 3 restaurants (saves money!)
          if (results.shops && results.shops.length > 0) {
            try {
              const translationPrompt = `You are translating Japanese restaurant data for American users. Translate all Japanese text to English and convert yen prices to USD using the rate $1 = ¥150.

For each restaurant in the array below, return a translated version with these transformations:
- name: Keep as is (already in English/romaji, or keep Japanese characters)
- address: Translate to English
- station: Translate station name (e.g., "銀座" → "Ginza", "渋谷" → "Shibuya")
- genre: Translate (e.g., "居酒屋" → "Izakaya", "和食" → "Japanese Cuisine")
- budget: Convert to USD (e.g., "5001～7000円" → "$35-$50", "15001～20000円" → "$100-$135")
- access: Translate all directions to English
- open: Translate days and keep hours (e.g., "火～日" → "Tue-Sun")
- close: Translate (e.g., "月" → "Monday", "無休" → "No holidays")

Input data:
${JSON.stringify(results.shops, null, 2)}

Return as valid JSON with this exact structure: {"restaurants": [array of translated restaurant objects]}`;

              const translationResponse = await openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                  { role: 'system', content: 'You translate Japanese restaurant data to English. Always return valid JSON.' },
                  { role: 'user', content: translationPrompt }
                ],
                temperature: 0.2,
              });

              const content = translationResponse.choices[0].message.content.trim();
              // Remove markdown code blocks if present
              const jsonContent = content.replace(/^```json\n?/, '').replace(/\n?```$/, '');
              const translatedData = JSON.parse(jsonContent);

              if (translatedData.restaurants && Array.isArray(translatedData.restaurants)) {
                results.shops = translatedData.restaurants;
                console.log('Successfully translated selected restaurants');
              }
            } catch (translateError) {
              console.error('Translation error:', translateError.message);
              // Continue with original data if translation fails
            }
          }

          // Generate brief descriptions for each restaurant
          if (results.shops && results.shops.length > 0) {
            try {
              const descriptionPrompt = `For each restaurant below, write a single brief sentence (10-15 words) describing what makes it special or notable. Focus on the food quality, atmosphere, or unique features. Do NOT include the restaurant name, location, or price in the description.

Restaurants:
${results.shops.map((shop, i) => `${i + 1}. ${shop.name} - ${shop.genre}`).join('\n')}

Return as JSON: {"descriptions": ["description1", "description2", "description3"]}`;

              const descResponse = await openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                  { role: 'system', content: 'You write brief, appealing restaurant descriptions. Always return valid JSON.' },
                  { role: 'user', content: descriptionPrompt }
                ],
                temperature: 0.7,
              });

              const descContent = descResponse.choices[0].message.content.trim();
              const descJson = descContent.replace(/^```json\n?/, '').replace(/\n?```$/, '');
              const descriptions = JSON.parse(descJson);

              if (descriptions.descriptions && Array.isArray(descriptions.descriptions)) {
                results.shops.forEach((shop, i) => {
                  if (descriptions.descriptions[i]) {
                    shop.description = descriptions.descriptions[i];
                  }
                });
              }
            } catch (descError) {
              console.error('Description generation error:', descError.message);
              // Continue without descriptions if generation fails
            }
          }

          // Store restaurant data for response
          restaurantData = results;

          // Add function response to messages with instruction for structured output
          updatedMessages.push({
            tool_call_id: toolCall.id,
            role: 'tool',
            name: 'search_restaurants',
            content: JSON.stringify(results),
          });
        }
      }

      // Add instruction for GPT to provide brief intro and let frontend handle display
      updatedMessages.push({
        role: 'system',
        content: 'Keep your response VERY brief and conversational - just 1-2 short sentences as a friendly intro (e.g., "Here are some great ramen spots in Tokyo!" or "I found these excellent sushi restaurants for you!"). DO NOT list the restaurants, DO NOT include any URLs or links, DO NOT describe individual restaurants. The restaurant details will be displayed separately in cards on the UI.',
      });

      // Get final response from GPT with function results
      completion = await openai.chat.completions.create({
        model: model,
        messages: updatedMessages,
        temperature: temperature,
        max_tokens: max_tokens,
      });

      responseMessage = completion.choices[0].message;
    }

    // Return the response with restaurants array
    res.json({
      message: responseMessage,
      usage: completion.usage,
      model: completion.model,
      restaurants: restaurantData, // Include restaurant data if available
    });

  } catch (error) {
    console.error('Error calling OpenAI API:', error);

    // Handle specific OpenAI errors
    if (error.response) {
      return res.status(error.response.status).json({
        error: error.response.data?.error?.message || 'OpenAI API error'
      });
    }

    // Handle other errors
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Stream chat endpoint (for streaming responses)
app.post('/api/chat/stream', async (req, res) => {
  try {
    const { messages, model = 'gpt-4', temperature = 0.7, max_tokens = 1000 } = req.body;

    // Validate input
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: 'Invalid request. Messages array is required.'
      });
    }

    // Set headers for SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Call OpenAI API with streaming
    const stream = await openai.chat.completions.create({
      model: model,
      messages: messages,
      temperature: temperature,
      max_tokens: max_tokens,
      stream: true,
    });

    // Stream the response
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }

      // Check if done
      if (chunk.choices[0]?.finish_reason) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        break;
      }
    }

    res.end();

  } catch (error) {
    console.error('Error streaming from OpenAI API:', error);
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
