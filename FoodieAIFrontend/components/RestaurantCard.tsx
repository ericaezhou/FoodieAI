'use client';

import { Restaurant } from '@/types/restaurant';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onClick: (restaurant: Restaurant) => void;
}

const getMatchScoreColor = (score: number) => {
  if (score >= 90) {
    return 'text-green-600'; // High match - Green text
  } else if (score >= 85) {
    return 'text-yellow-600'; // Medium match - Yellow text
  } else {
    return 'text-red-600'; // Low match - Red text
  }
};

export default function RestaurantCard({ restaurant, onClick }: RestaurantCardProps) {
  return (
    <button
      onClick={() => onClick(restaurant)}
      className="w-full bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-orange-100 hover:border-primary-400 text-left group"
    >
      {/* Restaurant Image */}
      <div className="relative h-40 overflow-hidden bg-gray-200">
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full shadow-md">
          <span className="text-sm font-semibold text-gray-900">
            {restaurant.priceRange}
          </span>
        </div>
        {/* Match Score Badge with Color Coding */}
        <div className="absolute top-3 left-3 bg-white px-3 py-1 rounded-full shadow-md">
          <span className={`text-sm font-bold ${getMatchScoreColor(restaurant.matchScore)}`}>
            {restaurant.matchScore}% Match
          </span>
        </div>
      </div>

      {/* Restaurant Info */}
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{restaurant.name}</h3>
        <p className="text-xs text-primary-600 italic mb-2 line-clamp-1">{restaurant.catchPhrase}</p>

        {/* Description */}
        <div className="mb-2">
          <p className="text-sm text-gray-700 line-clamp-2">{restaurant.description}</p>
        </div>

        {/* Cuisine Type */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-xs px-2 py-1 bg-orange-50 text-primary-700 rounded-full font-medium">
            {restaurant.cuisine}
          </span>
          <span className="text-xs text-gray-500">Click for details →</span>
        </div>
      </div>
    </button>
  );
}
