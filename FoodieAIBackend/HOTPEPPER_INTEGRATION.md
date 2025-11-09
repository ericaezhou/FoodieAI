# Hot Pepper Gourmet Integration

## Overview

This backend integrates with the Hot Pepper Gourmet API to provide real restaurant recommendations through GPT's function calling feature.

## How It Works

### 1. OpenAI Function Calling

The server defines a `search_restaurants` function that GPT can call automatically:

```javascript
{
  name: 'search_restaurants',
  description: 'Search for restaurants in Japan using Hot Pepper Gourmet',
  parameters: {
    keyword: 'Search keyword (e.g., "sushi", "ramen")',
    location: 'Location name (e.g., "tokyo", "shinjuku")',
    count: 'Number of restaurants to return'
  }
}
```

### 2. Automatic Detection

When a user asks for restaurant recommendations, GPT automatically:
1. Recognizes the intent (restaurant search)
2. Extracts relevant parameters (location, cuisine type)
3. Calls the `search_restaurants` function
4. Receives real restaurant data
5. Formats and presents it naturally

### 3. User Flow Example

**User asks:** "What's the best sushi place in Shinjuku?"

**GPT processes:**
- Intent: Restaurant recommendation
- Keyword: "sushi"
- Location: "shinjuku"

**System executes:**
1. Converts "shinjuku" → area code "Y005"
2. Calls Hot Pepper API with: `keyword=sushi&large_area=Y005`
3. Receives 5-10 real restaurants
4. GPT formats the results into a natural response

**User receives:** A conversational response with actual restaurant names, addresses, budgets, and links

## Supported Areas

### Tokyo Region
- `tokyo` (Z011) - All of Tokyo
- `shinjuku` (Y005) - Shinjuku area
- `shibuya` (Y010) - Shibuya area
- `ginza` (Y025) - Ginza area
- `roppongi` (Y015) - Roppongi area

### Osaka Region
- `osaka` (Z012) - All of Osaka
- `umeda` (Y055) - Umeda area
- `namba` (Y060) - Namba area

### Other Major Cities
- `kyoto` (Z014) - Kyoto
- `yokohama` (Z013) - Yokohama
- `fukuoka` (Z092) - Fukuoka
- `sapporo` (Z001) - Sapporo
- `nagoya` (Z034) - Nagoya

## Restaurant Data Returned

Each restaurant includes:
- `name` - Restaurant name
- `address` - Full address
- `station` - Nearest station
- `genre` - Cuisine type
- `budget` - Price range
- `access` - How to get there
- `open`/`close` - Operating hours
- `photo` - Restaurant image URL
- `url` - Hot Pepper page URL
- `lat`/`lng` - GPS coordinates

## Extending the Integration

### Adding More Areas

Edit [hotpepper.js](hotpepper.js) and add to `AREA_CODES`:

```javascript
const AREA_CODES = {
  'your_area_name': 'AREA_CODE',
  // Find codes at: https://webservice.recruit.co.jp/doc/hotpepper/reference.html
};
```

### Adding More Search Parameters

The Hot Pepper API supports many filters:
- `genre` - Specific cuisine genre codes
- `budget` - Price range codes
- `wifi`, `parking`, `private_room` - Boolean amenities
- `lat`/`lng` with `range` - GPS-based search

Add these to the function definition in [server.js](server.js) and to the `searchRestaurants` function in [hotpepper.js](hotpepper.js).

## API Key Registration

1. Visit https://webservice.recruit.co.jp/
2. Click "新規登録" (New Registration)
3. Fill out the registration form
4. You'll receive your API key via email
5. Add it to `.env` as `HOTPEPPER_API_KEY`

## Troubleshooting

**Error: "HOTPEPPER_API_KEY is not configured"**
- Make sure you've added the API key to your `.env` file

**No results returned:**
- Check if the location is in the supported areas list
- Try using a broader location (e.g., "tokyo" instead of a specific neighborhood)
- Verify your API key is valid

**Function not being called:**
- GPT needs clear intent (ask for restaurants, recommendations, places to eat)
- Location should be mentioned in the user's message
- Check the server logs to see if the function is being triggered
