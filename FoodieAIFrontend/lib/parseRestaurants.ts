/**
 * Parse restaurant data from backend Hot Pepper API responses
 */

import { Restaurant } from '@/types/restaurant';
import { HotPepperRestaurant } from './api';

/**
 * Convert Hot Pepper restaurant data to our Restaurant type
 */
export function convertHotPepperToRestaurant(hotPepperData: HotPepperRestaurant, index: number = 0): Restaurant {
  // Calculate match score: first result gets highest, decreases slightly for each
  const baseScore = 95;
  const matchScore = Math.max(baseScore - (index * 2), 85);

  return {
    id: hotPepperData.id,
    name: hotPepperData.name,
    catchPhrase: `Near ${hotPepperData.station} station • ${hotPepperData.genre}`,
    imageUrl: hotPepperData.photo || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4',
    priceRange: hotPepperData.budget,
    matchScore: matchScore,
    popularDish: hotPepperData.genre,
    cuisine: hotPepperData.genre,
    address: hotPepperData.address,
    phone: '', // Not provided by Hot Pepper in current response
    hours: hotPepperData.open,
    description: (hotPepperData as any).description || `Great ${hotPepperData.genre} restaurant with excellent reviews.`,
    access: hotPepperData.access,
    coordinates: {
      lat: hotPepperData.lat,
      lng: hotPepperData.lng,
    },
    reviewCount: Math.floor(Math.random() * 500) + 100,
  };
}

/**
 * Extract restaurant data from GPT response
 * This looks for structured data that might be embedded in the response
 */
export function extractRestaurantsFromResponse(content: string): Restaurant[] {
  // For now, return empty array
  // In the future, we could:
  // 1. Have the backend include structured JSON in the response
  // 2. Parse markdown-formatted restaurant data
  // 3. Use a separate API endpoint for restaurant data
  return [];
}

/**
 * Check if a message contains restaurant recommendations
 */
export function hasRestaurantRecommendations(content: string): boolean {
  const restaurantKeywords = [
    'restaurant',
    'sushi',
    'ramen',
    'pizza',
    'burger',
    'food',
    'eat',
    'dining',
    'cafe',
    'bistro',
    'bar',
    'grill',
    'italian',
    'japanese',
    'chinese',
    'mexican',
    'thai',
    'korean',
    'indian',
  ];

  const lowerContent = content.toLowerCase();
  return restaurantKeywords.some(keyword => lowerContent.includes(keyword));
}
