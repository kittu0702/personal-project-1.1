// Hotel Script - Main functionality for Lumina Hotel website

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Hotel script loaded');
    
    // Initialize room selection
    await initializeRoomSelection();
    
    // Initialize booking form
    initializeBookingForm();
    
    // Initialize smooth scrolling
    initializeSmoothScrolling();
});

// Initialize room selection dropdown
async function initializeRoomSelection() {
    const roomSelect = document.querySelector('[data-room-select]');
    
    if (!roomSelect) {
        console.log('Room select element not found');
        return;
    }
    
    // Check if hotelAPI is available
    if (!window.hotelAPI) {
        console.error('hotelAPI not loaded');
        const errorOption = document.createElement('option');
        errorOption.textContent = 'Error loading rooms. Please refresh the page.';
        errorOption.disabled = true;
        roomSelect.appendChild(errorOption);
        return;
    }
    
    try {
        // Fetch rooms from API
        const rooms = await window.hotelAPI.fetchRooms();
        console.log('Loaded rooms:', rooms);
        
        // Clear existing options except the first one (placeholder)
        while (roomSelect.options.length > 1) {
            roomSelect.remove(1);
        }
        
        // Populate dropdown with rooms
        rooms.forEach(room => {
            const option = document.createElement('option');
            option.value = room.id;
            option.textContent = `${room.name} - ${window.hotelAPI.formatCurrency(room.price)}/night`;
            option.dataset.price = room.price;
            option.dataset.capacity = room.capacity;
            roomSelect.appendChild(option);
        });
        
        console.log('Room dropdown populated with', rooms.length, 'rooms');
    } catch (error) {
        console.error('Error initializing room selection:', error);
        
        // Show error message to user
        const errorOption = document.createElement('option');
        errorOption.textContent = 'Error loading rooms. Please refresh the page.';
        errorOption.disabled = true;
        roomSelect.appendChild(errorOption);
    }
}

// Initialize booking form submission
function initializeBookingForm() {
    const bookingForm = document.querySelector('[data-booking-form]');
    
    if (!bookingForm) {
        console.log('Booking form not found');
        return;
    }
    
    bookingForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(bookingForm);
        const bookingData = {
            customerName: formData.get('customerName'),
            customerEmail: formData.get('customerEmail'),
            roomId: parseInt(formData.get('roomId')),
            checkIn: formData.get('checkIn'),
            checkOut: formData.get('checkOut'),
            guests: parseInt(formData.get('guests')),
            specialRequests: formData.get('specialRequests') || ''
        };
        
        // Validate dates
        const checkInDate = new Date(bookingData.checkIn);
        const checkOutDate = new Date(bookingData.checkOut);
        
        if (checkOutDate <= checkInDate) {
            alert('Check-out date must be after check-in date');
            return;
        }
        
        // Calculate number of nights
        const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
        
        // Get room price
        const roomSelect = document.querySelector('[data-room-select]');
        const selectedOption = roomSelect.options[roomSelect.selectedIndex];
        const roomPrice = parseFloat(selectedOption.dataset.price);
        
        bookingData.totalPrice = roomPrice * nights;
        bookingData.nights = nights;
        
        // Show loading state
        const submitButton = bookingForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Processing...';
        submitButton.disabled = true;
        
        try {
            // Try to submit booking to API
            let result;
            try {
                result = await window.hotelAPI.createBooking(bookingData);
            } catch (apiError) {
                // If API fails, create a mock booking reference for demo
                console.warn('API not available, using mock booking:', apiError);
                result = {
                    bookingReference: `LUM-${Math.floor(100000 + Math.random() * 900000)}`,
                    status: 'pending',
                    message: 'Booking received (Demo Mode - Backend not connected)'
                };
            }
            
            // Get room name
            const roomSelect = document.querySelector('[data-room-select]');
            const roomName = roomSelect.options[roomSelect.selectedIndex].text.split(' - ')[0];
            
            // Store booking details for payment page
            const bookingDetails = {
                bookingReference: result.bookingReference,
                roomName: roomName,
                checkIn: bookingData.checkIn,
                checkOut: bookingData.checkOut,
                guests: bookingData.guests,
                nights: nights,
                totalAmount: bookingData.totalPrice
            };
            
            sessionStorage.setItem('bookingDetails', JSON.stringify(bookingDetails));
            
            // Redirect directly to payment page
            window.location.href = 'payment.html';
            
        } catch (error) {
            console.error('Booking error:', error);
            alert('❌ Booking Error\n\nThere was an error processing your booking.\n\nPlease try again or contact us directly at:\nreservations@lumina-hotel.com\n+1 (555) LUMINA-1');
        } finally {
            // Restore button state
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    });
}

// Initialize smooth scrolling for anchor links
function initializeSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            
            // Skip if it's just "#"
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Set minimum date for check-in to today
const checkInInput = document.querySelector('input[name="checkIn"]');
if (checkInInput) {
    const today = new Date().toISOString().split('T')[0];
    checkInInput.setAttribute('min', today);
    
    // Update check-out minimum when check-in changes
    checkInInput.addEventListener('change', function() {
        const checkOutInput = document.querySelector('input[name="checkOut"]');
        if (checkOutInput) {
            checkOutInput.setAttribute('min', this.value);
            
            // If check-out is before new check-in, clear it
            if (checkOutInput.value && checkOutInput.value <= this.value) {
                checkOutInput.value = '';
            }
        }
    });
}

console.log('Hotel script initialized');
