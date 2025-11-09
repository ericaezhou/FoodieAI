'use client';

import { useState, useRef, useEffect } from 'react';
import { Restaurant, Reservation, ChatSession, UserProfile } from '@/types/restaurant';
import { sendChatMessage, Message as APIMessage } from '@/lib/api';
import { convertHotPepperToRestaurant } from '@/lib/parseRestaurants';
import RestaurantCard from './RestaurantCard';
import RestaurantDetail from './RestaurantDetail';
import Sidebar from './Sidebar';
import SignInModal from './SignInModal';
import UserAccountDropdown from './UserAccountDropdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  restaurants?: Restaurant[];
  lastQuery?: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [hasStartedChat, setHasStartedChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateChatTitle = (query: string): string => {
    const words = query.toLowerCase().split(' ').slice(0, 4);
    return words.join(' ').charAt(0).toUpperCase() + words.join(' ').slice(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userQuery = input.trim();

    // First message - create new session and transition to chat view
    if (!hasStartedChat) {
      setHasStartedChat(true);

      const newSession: ChatSession = {
        id: Date.now().toString(),
        title: generateChatTitle(userQuery),
        createdAt: new Date(),
        lastMessage: new Date(),
      };

      setSessions([newSession, ...sessions]);
      setCurrentSessionId(newSession.id);
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userQuery,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Build conversation history for API
      const conversationHistory: APIMessage[] = [
        // Add system message for context
        {
          role: 'system',
          content: 'You are FoodieAI, a helpful restaurant recommendation assistant. When you find restaurants, present them in a friendly, conversational way. Include key details like location, price range, and what makes each place special.',
        },
        // Add all previous messages
        ...messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        // Add current user message
        {
          role: 'user',
          content: userQuery,
        },
      ];

      // Call the backend API
      const response = await sendChatMessage(conversationHistory);

      // Parse the response for restaurant data
      const assistantContent = response.message.content;

      // Convert Hot Pepper restaurant data to our Restaurant type
      let recommendations: Restaurant[] = [];
      if (response.restaurants && response.restaurants.shops && response.restaurants.shops.length > 0) {
        recommendations = response.restaurants.shops.map((shop, index) => {
          const restaurant = convertHotPepperToRestaurant(shop, index);
          // Mark the first restaurant (index 0) as walk-in only
          if (index === 0) {
            restaurant.isWalkInOnly = true;
          }
          // Mark the second restaurant (index 1) as requiring phone reservation
          if (index === 1) {
            restaurant.requiresPhoneReservation = true;
          }
          return restaurant;
        });
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
        restaurants: recommendations.length > 0 ? recommendations : undefined,
        lastQuery: userQuery,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error calling backend:', error);

      // Fallback to error message
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error connecting to the server. Please make sure the backend is running on http://localhost:3000',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShuffle = async (lastQuery: string) => {
    setIsLoading(true);

    try {
      // Collect all previously recommended restaurant names
      const previousRestaurants: string[] = [];
      messages.forEach(msg => {
        if (msg.restaurants && msg.restaurants.length > 0) {
          msg.restaurants.forEach(restaurant => {
            previousRestaurants.push(restaurant.name);
          });
        }
      });

      // Build user request with explicit list of restaurants to avoid
      let userRequest = `Can you show me different ${lastQuery}? I'd like to see some other options.`;
      if (previousRestaurants.length > 0) {
        userRequest += ` Please avoid these restaurants you've already shown me: ${previousRestaurants.join(', ')}.`;
      }

      // Build conversation history for API, asking for different recommendations
      const conversationHistory: APIMessage[] = [
        {
          role: 'system',
          content: 'You are FoodieAI, a helpful restaurant recommendation assistant. When you find restaurants, present them in a friendly, conversational way.',
        },
        ...messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        {
          role: 'user',
          content: userRequest,
        },
      ];

      // Call backend API
      const response = await sendChatMessage(conversationHistory);

      // Parse restaurant data
      let recommendations: Restaurant[] = [];
      if (response.restaurants?.shops && response.restaurants.shops.length > 0) {
        recommendations = response.restaurants.shops.map((shop, index) => {
          const restaurant = convertHotPepperToRestaurant(shop, index);
          // Mark the first restaurant (index 0) as walk-in only
          if (index === 0) {
            restaurant.isWalkInOnly = true;
          }
          // Mark the second restaurant (index 1) as requiring phone reservation
          if (index === 1) {
            restaurant.requiresPhoneReservation = true;
          }
          return restaurant;
        });
      }

      const shuffleMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: response.message.content,
        timestamp: new Date(),
        restaurants: recommendations,
        lastQuery: lastQuery,
      };

      setMessages((prev) => [...prev, shuffleMessage]);
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Error getting new recommendations:', error);

      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error getting new recommendations. Please try again.',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestaurantClick = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
  };

  const handleCloseDetail = () => {
    setSelectedRestaurant(null);
  };

  const handleReservationMade = (reservation: Reservation) => {
    setReservations((prev) => [...prev, reservation]);
  };

  const handleNewChat = () => {
    setMessages([]);
    setCurrentSessionId(null);
    setHasStartedChat(false);
    setSelectedRestaurant(null);
  };

  const handleSessionSelect = (sessionId: string) => {
    // In a real app, load messages for this session
    setCurrentSessionId(sessionId);
  };

  const handleSignIn = (profile: UserProfile) => {
    setUser(profile);
  };

  const handleSignOut = () => {
    setUser(null);
    setReservations([]);
  };

  const handleDeleteReservation = (reservationId: string) => {
    setReservations((prev) => prev.filter((r) => r.id !== reservationId));
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      {hasStartedChat && (
        <Sidebar
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSessionSelect={handleSessionSelect}
          onNewChat={handleNewChat}
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        {hasStartedChat && (
          <header className="bg-white border-b border-gray-200 shadow-sm flex-shrink-0">
            <div className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                  F
                </div>
                <span className="font-semibold text-gray-900">FoodieAI</span>
              </div>

              <div className="flex items-center gap-3">
                {user ? (
                  <UserAccountDropdown
                    user={user}
                    reservations={reservations}
                    onSignOut={handleSignOut}
                    onDeleteReservation={handleDeleteReservation}
                  />
                ) : (
                  <button
                    onClick={() => setShowSignInModal(true)}
                    className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 rounded-lg transition-all"
                  >
                    Sign In
                  </button>
                )}
              </div>
            </div>
          </header>
        )}

        {/* Chat Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Messages or Landing */}
          <div
            className={`transition-all duration-300 ${
              selectedRestaurant ? 'w-1/2' : 'w-full'
            } flex flex-col overflow-hidden`}
          >
            {!hasStartedChat ? (
              /* Landing Page - Centered Search */
              <div className="flex-1 flex flex-col items-center justify-center p-8">
                <div className="max-w-3xl w-full">
                  {/* Logo and Title */}
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
                      F
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">FoodieAI</h1>
                    <p className="text-gray-600">Your AI-powered restaurant discovery assistant</p>
                  </div>

                  {/* Centered Search Bar */}
                  <form onSubmit={handleSubmit} className="relative">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="What are you craving?"
                      className="w-full px-6 py-4 pr-12 text-gray-900 bg-white border-2 border-gray-300 rounded-2xl focus:outline-none focus:border-primary-500 shadow-lg text-lg"
                      autoFocus
                    />
                    <button
                      type="submit"
                      disabled={!input.trim()}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </button>
                  </form>

                  {/* Example Queries */}
                  <div className="mt-8">
                    <p className="text-sm text-gray-600 mb-3">Try asking:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        'Italian restaurant for 4 people',
                        'Best sushi in downtown',
                        'Romantic dinner spot',
                        'Family-friendly brunch place',
                      ].map((example) => (
                        <button
                          key={example}
                          onClick={() => setInput(example)}
                          className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 hover:border-primary-500 hover:bg-orange-50 transition-all text-left"
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sign In Prompt */}
                  {!user && (
                    <div className="mt-8 text-center">
                      <button
                        onClick={() => setShowSignInModal(true)}
                        className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                      >
                        Sign in to save your preferences and manage reservations →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Chat Messages - Fixed Layout */
              <div className="flex flex-col h-full">
                {/* Scrollable Messages Area */}
                <div className="flex-1 overflow-y-auto px-4 py-6 bg-gray-50">
                  <div className="max-w-4xl mx-auto space-y-6">
                    {messages.map((message) => (
                      <div key={message.id}>
                        {/* Text Message */}
                        <div
                          className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                              message.role === 'user'
                                ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white'
                                : 'bg-white border border-gray-200 text-gray-900 shadow-sm'
                            }`}
                          >
                            <p className="text-sm leading-relaxed">{message.content}</p>
                          </div>
                        </div>

                        {/* Restaurant Cards */}
                        {message.restaurants && message.restaurants.length > 0 && (
                          <div className="space-y-4 mb-4">
                            <div className="grid grid-cols-3 gap-4">
                              {message.restaurants.map((restaurant) => (
                                <RestaurantCard
                                  key={restaurant.id}
                                  restaurant={restaurant}
                                  onClick={handleRestaurantClick}
                                />
                              ))}
                            </div>
                            {message.lastQuery && (
                              <div className="flex justify-center pt-2">
                                <button
                                  onClick={() => handleShuffle(message.lastQuery!)}
                                  disabled={isLoading}
                                  className="flex items-center gap-2 px-6 py-2 bg-white border-2 border-gray-300 text-gray-700 rounded-full font-medium hover:border-primary-500 hover:bg-orange-50 transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <svg className="w-4 h-4" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                                    <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                  </svg>
                                  <span>New Recommendations</span>
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}

                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                            <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </div>

                {/* Fixed Bottom Input Form */}
                <div className="border-t border-gray-200 bg-white flex-shrink-0">
                  <div className="max-w-4xl mx-auto px-4 py-4">
                    <form onSubmit={handleSubmit} className="relative">
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Message FoodieAI..."
                        className="w-full px-4 py-3 pr-12 text-gray-900 bg-white border-2 border-gray-300 rounded-xl focus:outline-none focus:border-primary-500"
                        disabled={isLoading}
                      />
                      <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        <svg className="w-4 h-4" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                          <path d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Restaurant Detail Panel */}
          {selectedRestaurant && (
            <div className="w-1/2 border-l border-gray-200 bg-white animate-slideIn">
              <RestaurantDetail
                restaurant={selectedRestaurant}
                onClose={handleCloseDetail}
                onReservationMade={handleReservationMade}
              />
            </div>
          )}
        </div>
      </div>

      {/* Sign In Modal */}
      <SignInModal
        isOpen={showSignInModal}
        onClose={() => setShowSignInModal(false)}
        onSignIn={handleSignIn}
      />
    </div>
  );
}
