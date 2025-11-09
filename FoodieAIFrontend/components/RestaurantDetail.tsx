'use client';

import { useState, useMemo } from 'react';
import { Restaurant, TimeSlot, Reservation } from '@/types/restaurant';
import { getAvailableTimeSlots, generateConfirmationNumber, getWaitTimes } from '@/data/mockRestaurants';

interface RestaurantDetailProps {
  restaurant: Restaurant;
  onClose: () => void;
  onReservationMade?: (reservation: Reservation) => void;
}

const getMatchScoreColor = (score: number) => {
  if (score >= 90) {
    return 'from-green-500 to-green-600';
  } else if (score >= 85) {
    return 'from-yellow-500 to-yellow-600';
  } else {
    return 'from-red-500 to-red-600';
  }
};

export default function RestaurantDetail({ restaurant, onClose, onReservationMade }: RestaurantDetailProps) {
  const [showReservation, setShowReservation] = useState(false);

  // Web reservation states with defaults
  const [partySize, setPartySize] = useState<number>(2);
  const [reservationDate, setReservationDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Memoize time slots to prevent shuffle on re-render
  const allTimeSlots = useMemo(() =>
    getAvailableTimeSlots(restaurant.id, new Date().toISOString()),
    [restaurant.id]
  );
  const availableSlots = useMemo(() =>
    allTimeSlots.filter(slot => slot.available),
    [allTimeSlots]
  );

  // Default time slot is always 6:00 PM
  const [selectedTime, setSelectedTime] = useState<string | null>('6:00 PM');

  const [isBooking, setIsBooking] = useState(false);
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [isCalling, setIsCalling] = useState(false);
  const [callStep, setCallStep] = useState<'initial' | 'dialing' | 'talking' | 'confirming'>('initial');

  // Check if this restaurant requires phone reservation
  const requiresPhoneReservation = restaurant.requiresPhoneReservation || false;
  // Check if this restaurant is walk-in only
  const isWalkInOnly = restaurant.isWalkInOnly || false;

  // Walk-in only states
  const [waitTimeDate, setWaitTimeDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedWaitTime, setSelectedWaitTime] = useState<string>('6:00 PM - 7:00 PM');
  const [hoveredWaitTime, setHoveredWaitTime] = useState<string | null>(null);

  // Memoize wait times for walk-in only restaurants
  const waitTimes = useMemo(() =>
    getWaitTimes(restaurant.id, waitTimeDate),
    [restaurant.id, waitTimeDate]
  );

  const handleMakeReservation = () => {
    setShowReservation(true);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
  };

  const handleConfirmBooking = () => {
    if (!selectedTime) return;

    if (requiresPhoneReservation) {
      // Phone reservation flow - call restaurant
      handlePhoneReservation();
    } else {
      // Web reservation flow
      setIsBooking(true);

      setTimeout(() => {
        const newReservation: Reservation = {
          id: Date.now().toString(),
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          date: new Date(reservationDate).toLocaleDateString(),
          time: selectedTime,
          partySize: partySize,
          confirmationNumber: generateConfirmationNumber(),
        };

        setReservation(newReservation);
        setIsBooking(false);

        if (onReservationMade) {
          onReservationMade(newReservation);
        }
      }, 1500);
    }
  };

  const handlePhoneReservation = () => {
    setIsCalling(true);
    setIsBooking(true);

    // Random duration between 10-15 seconds for calling phases
    const totalDuration = Math.floor(Math.random() * 5000) + 10000; // 10000-15000ms
    const dialingDuration = Math.floor(totalDuration * 0.3); // ~30% dialing
    const talkingDuration = Math.floor(totalDuration * 0.5); // ~50% talking
    const confirmingDuration = totalDuration - dialingDuration - talkingDuration; // remaining time

    // Step 1: Dialing
    setCallStep('dialing');
    setTimeout(() => {
      // Step 2: Talking to restaurant
      setCallStep('talking');
      setTimeout(() => {
        // Step 3: Confirming details
        setCallStep('confirming');
        setTimeout(() => {
          // Step 4: Reservation confirmed
          const newReservation: Reservation = {
            id: Date.now().toString(),
            restaurantId: restaurant.id,
            restaurantName: restaurant.name,
            date: new Date(reservationDate).toLocaleDateString(),
            time: selectedTime || '6:00 PM',
            partySize: partySize,
            confirmationNumber: generateConfirmationNumber(),
          };

          setReservation(newReservation);
          setIsCalling(false);
          setIsBooking(false);
          setCallStep('initial');

          if (onReservationMade) {
            onReservationMade(newReservation);
          }
        }, confirmingDuration);
      }, talkingDuration);
    }, dialingDuration);
  };

  return (
    <div className="h-full bg-white flex flex-col">
      {/* Header - Fixed */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
        <h2 className="text-xl font-bold text-gray-900">
          {reservation ? 'Reservation Confirmed!' : showReservation ? 'Select Time' : 'Restaurant Details'}
        </h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <svg className="w-6 h-6 text-gray-600" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {reservation ? (
          /* Confirmation Screen */
          <div className="p-6">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-green-600" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">You're All Set!</h3>
              <p className="text-gray-600">Your reservation has been confirmed</p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-white border-2 border-primary-500 rounded-xl p-6 mb-6">
              <div className="flex items-start gap-4 mb-4">
                <img src={restaurant.imageUrl} alt={restaurant.name} className="w-20 h-20 rounded-lg object-cover" />
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{restaurant.name}</h4>
                  <p className="text-sm text-gray-600">{restaurant.cuisine}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-primary-500" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <div>
                    <p className="text-xs text-gray-600">Date</p>
                    <p className="font-semibold text-gray-900">{reservation.date}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-primary-500" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-xs text-gray-600">Time</p>
                    <p className="font-semibold text-gray-900">{reservation.time}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-primary-500" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <div>
                    <p className="text-xs text-gray-600">Party Size</p>
                    <p className="font-semibold text-gray-900">{reservation.partySize} people</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-orange-200">
                  <p className="text-xs text-gray-600 mb-1">Confirmation Number</p>
                  <p className="text-lg font-bold text-primary-600">{reservation.confirmationNumber}</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-900">
                <span className="font-semibold">Note:</span> A confirmation email has been sent to your account.
              </p>
            </div>
          </div>
        ) : showReservation ? (
          /* Time Selection Screen or Walk-In Only Screen */
          <div className="p-6">
            {isWalkInOnly ? (
              /* Walk-In Only Screen */
              <>
                <div className="mb-6 p-4 bg-orange-50 border-2 border-primary-500 rounded-lg">
                  <div className="flex items-start gap-3">
                    <svg className="w-6 h-6 text-primary-600 mt-0.5 flex-shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                      <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-base font-bold text-gray-900 mb-1">Walk-In Only</p>
                      <p className="text-sm text-gray-700">This restaurant does not take reservations and is walk-in only.</p>
                    </div>
                  </div>
                </div>

                {/* Wait Time Dashboard */}
                <div className="mb-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Estimated Wait Times</h3>
                  <p className="text-sm text-gray-600 mb-3">Select a date to see wait time predictions</p>

                  {/* Date Selector */}
                  <input
                    type="date"
                    value={waitTimeDate}
                    onChange={(e) => setWaitTimeDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none text-gray-900 mb-4"
                  />
                </div>

                {/* Wait Time Bar Chart */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  {/* Chart */}
                  <div className="flex items-end justify-between h-48 gap-2">
                    {waitTimes.map((slot, index) => {
                      const maxWait = 60; // Maximum wait time for scaling
                      const barHeight = Math.min((slot.waitMinutes / maxWait) * 100, 100);
                      const isSelected = slot.time === selectedWaitTime;
                      const isHovered = slot.time === hoveredWaitTime;

                      const getBarColor = (minutes: number, selected: boolean, hovered: boolean) => {
                        if (selected) return 'bg-primary-500';
                        if (hovered) {
                          if (minutes <= 10) return 'bg-green-400';
                          if (minutes <= 25) return 'bg-yellow-400';
                          return 'bg-red-400';
                        }
                        if (minutes <= 10) return 'bg-green-300';
                        if (minutes <= 25) return 'bg-yellow-300';
                        return 'bg-red-300';
                      };

                      return (
                        <div key={index} className="flex-1 flex flex-col items-center group relative">
                          {/* Tooltip on hover */}
                          {isHovered && (
                            <div className="absolute -top-12 bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap z-10 shadow-lg">
                              <div className="font-semibold">{slot.waitMinutes === 0 ? 'No wait' : `${slot.waitMinutes} min wait`}</div>
                              <div className="absolute left-1/2 -bottom-1 transform -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
                            </div>
                          )}

                          {/* Bar */}
                          <button
                            onClick={() => setSelectedWaitTime(slot.time)}
                            onMouseEnter={() => setHoveredWaitTime(slot.time)}
                            onMouseLeave={() => setHoveredWaitTime(null)}
                            className="w-full flex flex-col items-center cursor-pointer"
                          >
                            <div className="w-full flex flex-col justify-end h-40">
                              <div
                                className={`w-full rounded-t-md transition-all duration-300 ${getBarColor(slot.waitMinutes, isSelected, isHovered)}`}
                                style={{ height: `${Math.max(barHeight, 8)}%` }}
                              />
                            </div>

                            {/* Time Label */}
                            <div className="mt-2 text-center">
                              <div className={`text-[10px] font-medium ${isSelected ? 'text-primary-600 font-bold' : 'text-gray-600'}`}>
                                {slot.time.split(' - ')[0].replace(' ', '')}
                              </div>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Legend */}
                  <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-green-300"></div>
                      <span className="text-xs text-gray-600">Not busy</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-yellow-300"></div>
                      <span className="text-xs text-gray-600">Moderate</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-red-300"></div>
                      <span className="text-xs text-gray-600">Busy</span>
                    </div>
                  </div>

                  {/* Selected Time Info */}
                  {selectedWaitTime && (
                    <div className="mt-4 p-3 bg-gradient-to-r from-primary-50 to-orange-50 rounded-lg border border-primary-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{selectedWaitTime}</p>
                          <p className="text-xs text-gray-600">Selected time</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-primary-600">
                            {waitTimes.find(t => t.time === selectedWaitTime)?.waitMinutes === 0
                              ? 'No wait'
                              : `${waitTimes.find(t => t.time === selectedWaitTime)?.waitMinutes} min`}
                          </p>
                          <p className="text-xs text-gray-600">estimated wait</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Info Note */}
                <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-900">
                    <span className="font-semibold">Note:</span> Wait times are estimates based on historical data and current crowd levels. Actual wait times may vary.
                  </p>
                </div>
              </>
            ) : (
              <>
                {requiresPhoneReservation && (
                  <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <div>
                        <p className="text-sm font-semibold text-blue-900 mb-1">Phone Reservation Required</p>
                        <p className="text-xs text-blue-700">This restaurant only accepts reservations by phone. FoodieAI will call on your behalf to secure your booking.</p>
                      </div>
                    </div>
                  </div>
                )}

                {requiresPhoneReservation ? (
                  /* Phone Reservation - Same UI as Web */
                  <>
                    {/* Party Size Selection */}
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Party Size</h3>
                      <p className="text-sm text-gray-600 mb-3">How many people?</p>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5, 6].map((size) => (
                          <button
                            key={size}
                            onClick={() => setPartySize(size)}
                            className={`flex-1 py-2 px-3 rounded-lg font-medium text-sm transition-all ${
                              partySize === size
                                ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md border-2 border-primary-600'
                                : 'bg-white border-2 border-gray-300 text-gray-700 hover:border-primary-500 hover:bg-orange-50'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Date Selection */}
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Reservation Date</h3>
                      <p className="text-sm text-gray-600 mb-3">Choose your preferred date</p>
                      <input
                        type="date"
                        value={reservationDate}
                        onChange={(e) => setReservationDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none text-gray-900"
                      />
                    </div>

                    {/* Time Selection */}
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Available Times</h3>
                      <p className="text-sm text-gray-600 mb-3">Select your preferred time slot</p>
                    </div>

                    {isBooking ? (
                      isCalling ? (
                        /* Phone Call Animation */
                        <div className="text-center py-12">
                          <div className="relative mb-6">
                            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
                              <svg className="w-10 h-10 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                                <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                            </div>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-20 h-20 border-4 border-primary-300 rounded-full animate-ping opacity-30"></div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            {callStep === 'dialing' && (
                              <>
                                <p className="text-lg font-semibold text-gray-900">Calling {restaurant.name}...</p>
                                <p className="text-sm text-gray-600">{restaurant.phone}</p>
                              </>
                            )}
                            {callStep === 'talking' && (
                              <>
                                <p className="text-lg font-semibold text-gray-900">Connected!</p>
                                <p className="text-sm text-gray-600">Speaking with the restaurant staff...</p>
                              </>
                            )}
                            {callStep === 'confirming' && (
                              <>
                                <p className="text-lg font-semibold text-gray-900">Confirming Details</p>
                                <p className="text-sm text-gray-600">Securing your reservation for {selectedTime}...</p>
                              </>
                            )}
                          </div>
                        </div>
                      ) : (
                        /* Regular Web Booking Animation */
                        <div className="text-center py-12">
                          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto mb-4"></div>
                          <p className="text-gray-600 font-medium">Processing your reservation...</p>
                        </div>
                      )
                    ) : (
                      <>
                        <div className="grid grid-cols-3 gap-3 mb-6">
                          {availableSlots.map((slot) => (
                            <button
                              key={slot.time}
                              onClick={() => handleTimeSelect(slot.time)}
                              className={`py-3 px-4 rounded-lg font-medium text-sm transition-all ${
                                selectedTime === slot.time
                                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md border-2 border-primary-600'
                                  : 'bg-white border-2 border-gray-300 text-gray-700 hover:border-primary-500 hover:bg-orange-50'
                              }`}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>

                        {/* Call Restaurant Button for Phone Reservation */}
                        <button
                          onClick={handleConfirmBooking}
                          disabled={!selectedTime}
                          className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:from-primary-600 hover:to-primary-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-primary-500 disabled:hover:to-primary-600"
                        >
                          Call Restaurant
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  /* Web Reservation - Specific Time Slots */
                  <>
                    {/* Party Size Selection */}
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Party Size</h3>
                      <p className="text-sm text-gray-600 mb-3">How many people?</p>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5, 6].map((size) => (
                          <button
                            key={size}
                            onClick={() => setPartySize(size)}
                            className={`flex-1 py-2 px-3 rounded-lg font-medium text-sm transition-all ${
                              partySize === size
                                ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md border-2 border-primary-600'
                                : 'bg-white border-2 border-gray-300 text-gray-700 hover:border-primary-500 hover:bg-orange-50'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Date Selection */}
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Reservation Date</h3>
                      <p className="text-sm text-gray-600 mb-3">Choose your preferred date</p>
                      <input
                        type="date"
                        value={reservationDate}
                        onChange={(e) => setReservationDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none text-gray-900"
                      />
                    </div>

                    {/* Time Selection */}
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Available Times</h3>
                      <p className="text-sm text-gray-600 mb-3">Select your preferred time slot</p>
                    </div>

                    {isBooking ? (
                      /* Regular Web Booking Animation */
                      <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto mb-4"></div>
                        <p className="text-gray-600 font-medium">Processing your reservation...</p>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-3 gap-3 mb-6">
                          {availableSlots.map((slot) => (
                            <button
                              key={slot.time}
                              onClick={() => handleTimeSelect(slot.time)}
                              className={`py-3 px-4 rounded-lg font-medium text-sm transition-all ${
                                selectedTime === slot.time
                                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md border-2 border-primary-600'
                                  : 'bg-white border-2 border-gray-300 text-gray-700 hover:border-primary-500 hover:bg-orange-50'
                              }`}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>

                        {/* Confirm Booking Button for Web Reservation */}
                        <button
                          onClick={handleConfirmBooking}
                          disabled={!selectedTime}
                          className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:from-primary-600 hover:to-primary-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-primary-500 disabled:hover:to-primary-600"
                        >
                          Confirm Booking
                        </button>
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        ) : (
          /* Restaurant Details Screen */
          <>
            <div className="relative h-48 bg-gray-200 flex-shrink-0">
              <img src={restaurant.imageUrl} alt={restaurant.name} className="w-full h-full object-cover" />
              <div className={`absolute top-4 left-4 bg-gradient-to-r ${getMatchScoreColor(restaurant.matchScore)} px-4 py-2 rounded-full shadow-lg`}>
                <span className="text-lg font-bold text-white">{restaurant.matchScore}% Match</span>
              </div>
            </div>

            <div className="p-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{restaurant.name}</h1>
              <p className="text-base text-primary-600 italic mb-4">{restaurant.catchPhrase}</p>

              <div className="flex items-center gap-4 mb-4">
                <span className="text-base font-semibold text-gray-900">{restaurant.priceRange}</span>
                <span className="inline-block px-3 py-1 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-full text-sm font-medium">
                  {restaurant.cuisine}
                </span>
              </div>

              <div className="mb-4">
                <h3 className="text-base font-bold text-gray-900 mb-2">About</h3>
                <p className="text-sm text-gray-700 leading-relaxed">{restaurant.description}</p>
              </div>

              <div className="mb-6 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 mb-1">How to Get There</h4>
                    <p className="text-sm text-gray-700">{restaurant.access}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <h3 className="text-base font-bold text-gray-900">Contact Information</h3>

                <div className="flex items-start gap-2 text-sm">
                  <svg className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <div>
                    <p className="text-xs text-gray-600 font-medium">Address</p>
                    <p className="text-gray-900">{restaurant.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-sm">
                  <svg className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <div>
                    <p className="text-xs text-gray-600 font-medium">Phone</p>
                    <p className="text-gray-900">{restaurant.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-sm">
                  <svg className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-xs text-gray-600 font-medium">Hours</p>
                    <p className="text-gray-900">{restaurant.hours}</p>
                  </div>
                </div>
              </div>

              {/* Map Section */}
              <div className="mb-6">
                <h3 className="text-base font-bold text-gray-900 mb-3">Location</h3>
                <div className="w-full h-64 rounded-lg overflow-hidden border-2 border-gray-200 shadow-sm bg-gray-100 relative">
                  <iframe
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    style={{ border: 0 }}
                    src={`https://www.google.com/maps?q=${restaurant.coordinates.lat},${restaurant.coordinates.lng}&hl=es;z=15&output=embed`}
                    allowFullScreen
                    loading="lazy"
                    title={`Map showing location of ${restaurant.name}`}
                  />
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${restaurant.coordinates.lat},${restaurant.coordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 mt-3 text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  <svg className="w-4 h-4" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  Open in Google Maps
                </a>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Fixed Footer - Make Reservation Button */}
      {!showReservation && !reservation && (
        <div className="border-t border-gray-200 p-4 flex-shrink-0 bg-white">
          <button
            onClick={handleMakeReservation}
            className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:from-primary-600 hover:to-primary-700 transition-all shadow-md hover:shadow-lg"
          >
            Make Reservation
          </button>
        </div>
      )}

      {/* Back Button for Time Selection */}
      {showReservation && !reservation && (
        <div className="border-t border-gray-200 p-4 flex-shrink-0 bg-white">
          <button
            onClick={() => setShowReservation(false)}
            className="w-full border-2 border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-all"
          >
            Back to Details
          </button>
        </div>
      )}

      {/* Close Button for Confirmation */}
      {reservation && (
        <div className="border-t border-gray-200 p-4 flex-shrink-0 bg-white">
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:from-primary-600 hover:to-primary-700 transition-all shadow-md hover:shadow-lg"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
