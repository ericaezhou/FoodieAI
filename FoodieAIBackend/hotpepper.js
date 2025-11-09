/**
 * Hot Pepper Gourmet API Integration
 * Documentation: https://webservice.recruit.co.jp/doc/hotpepper/reference.html
 */

const http = require('http');

const HOTPEPPER_API_BASE = 'http://webservice.recruit.co.jp/hotpepper/gourmet/v1/';

/**
 * Search restaurants using Hot Pepper Gourmet API
 * @param {Object} params - Search parameters
 * @param {string} params.keyword - Search keyword (name, address, station)
 * @param {string} params.large_area - Large area code (e.g., Z011 for Tokyo)
 * @param {number} params.count - Number of results (max 100)
 * @returns {Promise<Object>} - Search results
 */
async function searchRestaurants(params) {
  const apiKey = process.env.HOTPEPPER_API_KEY;

  if (!apiKey) {
    throw new Error('HOTPEPPER_API_KEY is not configured');
  }

  // Build query parameters
  const queryParams = new URLSearchParams({
    key: apiKey,
    format: 'json',
    count: params.count || 10,
    order: 4, // Order by recommendation
  });

  // Add optional parameters
  if (params.keyword) queryParams.append('keyword', params.keyword);
  if (params.large_area) queryParams.append('large_area', params.large_area);
  if (params.middle_area) queryParams.append('middle_area', params.middle_area);
  if (params.small_area) queryParams.append('small_area', params.small_area);
  if (params.genre) queryParams.append('genre', params.genre);
  if (params.budget) queryParams.append('budget', params.budget);
  if (params.lat && params.lng) {
    queryParams.append('lat', params.lat);
    queryParams.append('lng', params.lng);
    queryParams.append('range', params.range || 3); // Default 500m radius
  }

  const url = `${HOTPEPPER_API_BASE}?${queryParams.toString()}`;

  try {
    // Make HTTP request
    const data = await new Promise((resolve, reject) => {
      http.get(url, (res) => {
        let rawData = '';
        res.on('data', (chunk) => { rawData += chunk; });
        res.on('end', () => {
          try {
            resolve(JSON.parse(rawData));
          } catch (e) {
            reject(e);
          }
        });
      }).on('error', reject);
    });

    if (data.results && data.results.shop) {
      // Format the results for easier consumption
      const shops = data.results.shop.map(shop => ({
        id: shop.id,
        name: shop.name,
        address: shop.address,
        station: shop.station_name,
        genre: shop.genre.name,
        budget: shop.budget.name,
        access: shop.access,
        open: shop.open,
        close: shop.close,
        photo: shop.photo.pc.l,
        url: shop.urls.pc,
        lat: shop.lat,
        lng: shop.lng,
      }));

      return {
        count: data.results.results_returned,
        total: data.results.results_available,
        shops: shops,
      };
    }

    return {
      count: 0,
      total: 0,
      shops: [],
    };

  } catch (error) {
    console.error('Hot Pepper API error:', error);
    throw new Error(`Failed to search restaurants: ${error.message}`);
  }
}

/**
 * Common area codes for major Japanese cities
 */
const AREA_CODES = {
  // Tokyo areas
  'tokyo': 'Z011',
  'shinjuku': 'Y055',
  'shibuya': 'Y010',
  'ginza': 'Y005',
  'roppongi': 'Y015',
  // Osaka areas
  'osaka': 'Z012',
  'umeda': 'Y005',
  'namba': 'Y060',
  // Other major cities
  'kyoto': 'Z014',
  'yokohama': 'Z013',
  'fukuoka': 'Z092',
  'sapporo': 'Z001',
  'nagoya': 'Z034',
};

/**
 * Get area code from location name
 */
function getAreaCode(locationName) {
  const normalized = locationName.toLowerCase().trim();
  return AREA_CODES[normalized] || null;
}

module.exports = {
  searchRestaurants,
  getAreaCode,
  AREA_CODES,
};
