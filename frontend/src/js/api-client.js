// API Client for Lumina Hotel
console.log('API Client loading...');
const API_BASE_URL = 'http://localhost:4000/api/v1';

// Mock room data as fallback
const mockRooms = [
  {
    id: 1,
    name: 'Deluxe Room',
    description: 'Experience modern luxury in our Deluxe Room, featuring a king-size bed, city views, and premium amenities.',
    price: 299,
    type: 'deluxe',
    capacity: 2,
    size: '350 sq.ft.',
    beds: '1 King Bed',
    amenities: ['Free WiFi', 'Smart TV', 'Coffee Maker', 'Air Conditioning'],
    images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d0c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80']
  },
  {
    id: 2,
    name: 'Executive Suite',
    description: 'Indulge in our spacious Executive Suite with separate living area, premium amenities, and stunning city views.',
    price: 499,
    type: 'suite',
    capacity: 3,
    size: '650 sq.ft.',
    beds: '1 King Bed',
    amenities: ['Premium WiFi', 'Mini Bar', 'Rain Shower', 'Smart TV'],
    images: ['https://images.unsplash.com/photo-1566665797739-1674de7a421a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1074&q=80']
  },
  {
    id: 3,
    name: 'Presidential Suite',
    description: 'The ultimate in luxury living with a spacious bedroom, living room, dining area, and premium services.',
    price: 899,
    type: 'presidential',
    capacity: 4,
    size: '1200 sq.ft.',
    beds: '1 King Bed',
    amenities: ['Private Spa', 'Dining Area', 'Butler Service', 'Premium WiFi'],
    images: ['https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1025&q=80']
  }
];

// Fetch all rooms
async function fetchRooms() {
  try {
    const response = await fetch(`${API_BASE_URL}/rooms`);
    if (response.ok) {
      const data = await response.json();
      return data;
    }
    // If API fails, use mock data
    console.warn('Using mock room data as fallback');
    return mockRooms;
  } catch (error) {
    console.warn('Error fetching rooms, using mock data:', error);
    return mockRooms;
  }
}

// Create a booking
async function createBooking(bookingData) {
  try {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookingData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create booking');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
}

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(amount);
}

// Export functions
window.hotelAPI = {
  fetchRooms,
  createBooking,
  formatCurrency,
  mockRooms
};

console.log('API Client loaded successfully. hotelAPI available:', !!window.hotelAPI);
