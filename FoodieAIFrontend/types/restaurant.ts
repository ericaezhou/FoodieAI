export interface Restaurant {
  id: string;
  name: string;
  catchPhrase: string;
  imageUrl: string;
  priceRange: string;
  matchScore: number; // 0-100 percentage match
  popularDish: string;
  cuisine: string;
  address: string;
  phone: string;
  hours: string;
  description: string;
  access: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  reviewCount: number;
  requiresPhoneReservation?: boolean; // Optional field for phone reservation requirement
  isWalkInOnly?: boolean; // Optional field for walk-in only restaurants
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface Reservation {
  id: string;
  restaurantId: string;
  restaurantName: string;
  date: string;
  time: string;
  partySize: number;
  confirmationNumber: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: Date;
  lastMessage: Date;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  creditCard?: {
    number: string;
    expiry: string;
    cvv: string;
  };
}

export interface WaitTime {
  date: string;
  timeSlots: {
    time: string;
    waitMinutes: number;
  }[];
}
