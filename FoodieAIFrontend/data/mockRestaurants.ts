import { Restaurant, TimeSlot } from '@/types/restaurant';

export const mockRestaurants: Restaurant[] = [
  {
    id: '1',
    name: 'Sakura Sushi House',
    catchPhrase: 'Where tradition meets perfection',
    imageUrl: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&h=600&fit=crop',
    priceRange: '$$-$$$',
    matchScore: 95,
    popularDish: 'Omakase Platter',
    cuisine: 'Japanese',
    address: '123 Main Street, Downtown',
    phone: '(555) 123-4567',
    hours: 'Mon-Sat: 11:30 AM - 10:00 PM, Sun: 12:00 PM - 9:00 PM',
    description: 'Experience authentic Japanese cuisine in an elegant setting. Our master chefs bring decades of experience from Tokyo, crafting each dish with precision and artistry. Fresh fish flown in daily ensures the highest quality sushi and sashimi.',
    coordinates: {
      lat: 40.7589,
      lng: -73.9851,
    },
    reviewCount: 342,
  },
  {
    id: '2',
    name: 'La Bella Vita',
    catchPhrase: 'Authentic Italian soul in every bite',
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=600&fit=crop',
    priceRange: '$$$',
    matchScore: 92,
    popularDish: 'Truffle Risotto',
    cuisine: 'Italian',
    address: '456 Oak Avenue, Little Italy',
    phone: '(555) 234-5678',
    hours: 'Tue-Sun: 5:00 PM - 11:00 PM, Closed Monday',
    description: 'Step into the heart of Italy without leaving the city. Our family recipes passed down through generations create an authentic dining experience. Fresh pasta made daily, imported Italian wines, and warm hospitality await you.',
    coordinates: {
      lat: 40.7614,
      lng: -73.9776,
    },
    reviewCount: 428,
  },
  {
    id: '3',
    name: 'Spice Route',
    catchPhrase: 'A journey through Indian flavors',
    imageUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&h=600&fit=crop',
    priceRange: '$$',
    matchScore: 88,
    popularDish: 'Butter Chicken',
    cuisine: 'Indian',
    address: '789 Curry Lane, Spice District',
    phone: '(555) 345-6789',
    hours: 'Daily: 11:00 AM - 10:30 PM',
    description: 'Embark on a culinary journey through India with our diverse menu featuring regional specialties. From the tandoor ovens to traditional curries, every dish celebrates the rich heritage of Indian cuisine with bold spices and aromatic herbs.',
    coordinates: {
      lat: 40.7505,
      lng: -73.9934,
    },
    reviewCount: 567,
  },
  {
    id: '4',
    name: 'The Steakhouse Prime',
    catchPhrase: 'Premium cuts, exceptional experience',
    imageUrl: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800&h=600&fit=crop',
    priceRange: '$$$$',
    matchScore: 90,
    popularDish: 'Dry-Aged Ribeye',
    cuisine: 'Steakhouse',
    address: '321 Prime Avenue, Financial District',
    phone: '(555) 456-7890',
    hours: 'Mon-Sun: 5:00 PM - 11:00 PM',
    description: 'A modern steakhouse featuring the finest dry-aged beef, fresh seafood, and an extensive wine collection. Our elegant atmosphere and impeccable service make every meal memorable.',
    coordinates: {
      lat: 40.7580,
      lng: -73.9855,
    },
    reviewCount: 289,
  },
  {
    id: '5',
    name: 'Tacos El Rey',
    catchPhrase: 'Street food elevated to art',
    imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&h=600&fit=crop',
    priceRange: '$-$$',
    matchScore: 86,
    popularDish: 'Al Pastor Tacos',
    cuisine: 'Mexican',
    address: '567 Fiesta Street, Arts District',
    phone: '(555) 567-8901',
    hours: 'Daily: 11:00 AM - 11:00 PM',
    description: 'Authentic Mexican street food with a modern twist. From traditional tacos to innovative fusion dishes, every bite is packed with bold flavors and fresh ingredients.',
    coordinates: {
      lat: 40.7525,
      lng: -73.9900,
    },
    reviewCount: 891,
  },
  {
    id: '6',
    name: 'Dragon Wok',
    catchPhrase: 'Szechuan fire meets culinary finesse',
    imageUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&h=600&fit=crop',
    priceRange: '$$',
    matchScore: 91,
    popularDish: 'Mapo Tofu',
    cuisine: 'Chinese',
    address: '890 Dragon Lane, Chinatown',
    phone: '(555) 678-9012',
    hours: 'Daily: 11:30 AM - 10:30 PM',
    description: 'Experience the bold and spicy flavors of authentic Szechuan cuisine. Our chefs bring traditional techniques and the finest ingredients to create unforgettable dishes.',
    coordinates: {
      lat: 40.7560,
      lng: -73.9920,
    },
    reviewCount: 445,
  },
];

export const getMockRecommendations = (query: string, shuffle: boolean = false): Restaurant[] => {
  // Simple mock logic - in real app, this would be AI-powered
  const lowerQuery = query.toLowerCase();

  let filtered = [...mockRestaurants];

  if (!shuffle) {
    if (lowerQuery.includes('sushi') || lowerQuery.includes('japanese')) {
      filtered = [mockRestaurants[0], mockRestaurants[1], mockRestaurants[2]];
    } else if (lowerQuery.includes('italian') || lowerQuery.includes('pasta')) {
      filtered = [mockRestaurants[1], mockRestaurants[0], mockRestaurants[2]];
    } else if (lowerQuery.includes('indian') || lowerQuery.includes('curry') || lowerQuery.includes('spicy')) {
      filtered = [mockRestaurants[2], mockRestaurants[0], mockRestaurants[1]];
    } else if (lowerQuery.includes('steak') || lowerQuery.includes('beef')) {
      filtered = [mockRestaurants[3], mockRestaurants[0], mockRestaurants[1]];
    } else if (lowerQuery.includes('mexican') || lowerQuery.includes('taco')) {
      filtered = [mockRestaurants[4], mockRestaurants[2], mockRestaurants[0]];
    } else if (lowerQuery.includes('chinese')) {
      filtered = [mockRestaurants[5], mockRestaurants[0], mockRestaurants[2]];
    } else {
      // Default: return top 3
      filtered = [mockRestaurants[0], mockRestaurants[1], mockRestaurants[2]];
    }
  } else {
    // Shuffle: randomly pick 3 different restaurants
    const shuffled = [...mockRestaurants].sort(() => Math.random() - 0.5);
    filtered = shuffled.slice(0, 3);
  }

  // Add some randomness to match scores for variety
  return filtered.map(r => ({
    ...r,
    matchScore: shuffle ? Math.floor(Math.random() * 15 + 85) : r.matchScore,
  }));
};

export const getAvailableTimeSlots = (restaurantId: string, date: string): TimeSlot[] => {
  // Mock time slots - in real app, this would come from reservation system
  const baseTimes = ['5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM'];

  return baseTimes.map(time => ({
    time,
    // Always make 6:00 PM available (default selection), others have 70% chance
    available: time === '6:00 PM' ? true : Math.random() > 0.3,
  }));
};

export const generateConfirmationNumber = (): string => {
  return `FD${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
};

export const getWaitTimes = (restaurantId: string, date: string): { time: string; waitMinutes: number }[] => {
  // Mock wait times - in real app, this would come from live data
  const timePeriods = [
    { time: '11:00 AM - 12:00 PM', baseWait: 10 },
    { time: '12:00 PM - 1:00 PM', baseWait: 25 },
    { time: '1:00 PM - 2:00 PM', baseWait: 20 },
    { time: '2:00 PM - 3:00 PM', baseWait: 10 },
    { time: '3:00 PM - 4:00 PM', baseWait: 5 },
    { time: '4:00 PM - 5:00 PM', baseWait: 10 },
    { time: '5:00 PM - 6:00 PM', baseWait: 30 },
    { time: '6:00 PM - 7:00 PM', baseWait: 45 },
    { time: '7:00 PM - 8:00 PM', baseWait: 40 },
    { time: '8:00 PM - 9:00 PM', baseWait: 25 },
    { time: '9:00 PM - 10:00 PM', baseWait: 15 },
  ];

  // Add some randomness to make it feel more realistic
  return timePeriods.map(period => ({
    time: period.time,
    waitMinutes: Math.max(0, period.baseWait + Math.floor(Math.random() * 10 - 5)),
  }));
};
