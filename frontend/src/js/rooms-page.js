/**
 * rooms-page.js - Handles the rooms page functionality
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize the rooms page
    initRoomsPage();
});

/**
 * Initialize the rooms page
 */
async function initRoomsPage() {
    try {
        // Check if API client is available
        if (typeof window.API === 'undefined') {
            console.error('API client not found');
            return;
        }

        // Fetch rooms data
        const rooms = await window.API.getRooms();
        
        // Render rooms
        renderRooms(rooms);
    } catch (error) {
        console.error('Error initializing rooms page:', error);
        // Fallback to mock data if API call fails
        renderRooms(getMockRooms());
    }
}

/**
 * Render rooms in the UI
 * @param {Array} rooms - Array of room objects
 */
function renderRooms(rooms) {
    const roomsContainer = document.getElementById('rooms-container');
    
    if (!roomsContainer) {
        console.error('Rooms container not found');
        return;
    }

    // Clear loading message
    roomsContainer.innerHTML = '';

    if (!rooms || rooms.length === 0) {
        roomsContainer.innerHTML = '<p class="no-rooms">No rooms available at the moment.</p>';
        return;
    }

    // Create room cards
    rooms.forEach(room => {
        const roomCard = createRoomCard(room);
        roomsContainer.appendChild(roomCard);
    });
}

/**
 * Create a room card element
 * @param {Object} room - Room object
 * @returns {HTMLElement} Room card element
 */
function createRoomCard(room) {
    const card = document.createElement('div');
    card.className = 'room-card';

    // Create room image
    const image = document.createElement('div');
    image.className = 'room-image';
    image.style.backgroundImage = `url('${room.imageUrl}')`;

    // Create room details
    const details = document.createElement('div');
    details.className = 'room-details';

    const title = document.createElement('h3');
    title.textContent = room.name;

    const description = document.createElement('p');
    description.textContent = room.description;

    const price = document.createElement('div');
    price.className = 'room-price';
    price.innerHTML = `From <span class="price">$${room.pricePerNight}</span> / night`;

    const button = document.createElement('a');
    button.href = `booking.html?roomId=${room.id}`;
    button.className = 'btn btn-primary';
    button.textContent = 'Book Now';

    // Assemble the card
    details.appendChild(title);
    details.appendChild(description);
    details.appendChild(price);
    details.appendChild(button);

    card.appendChild(image);
    card.appendChild(details);

    return card;
}

/**
 * Get mock rooms data
 * @returns {Array} Array of mock room objects
 */
function getMockRooms() {
    return [
        {
            id: 'deluxe',
            name: 'Deluxe Room',
            description: 'Spacious room with a comfortable king-size bed and modern amenities.',
            pricePerNight: 199,
            imageUrl: '/images/rooms/deluxe.jpg'
        },
        {
            id: 'executive',
            name: 'Executive Suite',
            description: 'Luxurious suite with a separate living area and premium amenities.',
            pricePerNight: 299,
            imageUrl: '/images/rooms/executive.jpg'
        },
        {
            id: 'presidential',
            name: 'Presidential Suite',
            description: 'Ultimate luxury with a spacious bedroom, living room, and premium services.',
            pricePerNight: 499,
            imageUrl: '/images/rooms/presidential.jpg'
        }
    ];
}
