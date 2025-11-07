// Payment Page Script

document.addEventListener('DOMContentLoaded', function() {
    console.log('Payment page loaded');
    
    // Load booking details from URL parameters or sessionStorage
    loadBookingDetails();
    
    // Initialize payment method switching
    initializePaymentMethods();
    
    // Initialize payment form
    initializePaymentForm();
    
    // Format card number input
    formatCardNumberInput();
    
    // Format expiry date input
    formatExpiryInput();
});

// Load booking details
function loadBookingDetails() {
    // Try to get booking details from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    
    // Try sessionStorage first
    const bookingData = sessionStorage.getItem('bookingDetails');
    
    if (bookingData) {
        const booking = JSON.parse(bookingData);
        displayBookingDetails(booking);
    } else if (urlParams.has('ref')) {
        // If coming from URL with reference
        const booking = {
            bookingReference: urlParams.get('ref'),
            roomName: urlParams.get('room') || 'Deluxe Room',
            checkIn: urlParams.get('checkIn') || new Date().toISOString().split('T')[0],
            checkOut: urlParams.get('checkOut') || new Date(Date.now() + 86400000).toISOString().split('T')[0],
            guests: urlParams.get('guests') || '2',
            nights: urlParams.get('nights') || '1',
            totalAmount: urlParams.get('total') || '299'
        };
        displayBookingDetails(booking);
    } else {
        // Demo data if no booking details available
        const demoBooking = {
            bookingReference: 'LUM-' + Math.floor(100000 + Math.random() * 900000),
            roomName: 'Deluxe Room',
            checkIn: new Date().toISOString().split('T')[0],
            checkOut: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            guests: '2',
            nights: '1',
            totalAmount: '299'
        };
        displayBookingDetails(demoBooking);
    }
}

// Display booking details
function displayBookingDetails(booking) {
    document.getElementById('booking-ref').textContent = booking.bookingReference;
    document.getElementById('room-name').textContent = booking.roomName;
    document.getElementById('check-in').textContent = formatDate(booking.checkIn);
    document.getElementById('check-out').textContent = formatDate(booking.checkOut);
    document.getElementById('guests').textContent = booking.guests + (booking.guests > 1 ? ' Guests' : ' Guest');
    document.getElementById('nights').textContent = booking.nights + (booking.nights > 1 ? ' Nights' : ' Night');
    document.getElementById('total-amount').textContent = '$' + parseFloat(booking.totalAmount).toFixed(2);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Initialize payment method switching
function initializePaymentMethods() {
    const methodButtons = document.querySelectorAll('.payment-method-btn');
    const methodContents = document.querySelectorAll('.payment-method-content');
    
    methodButtons.forEach(button => {
        button.addEventListener('click', function() {
            const method = this.dataset.method;
            
            // Remove active class from all buttons
            methodButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Hide all method contents
            methodContents.forEach(content => content.classList.remove('active'));
            
            // Show selected method content
            const selectedContent = document.querySelector(`[data-method-content="${method}"]`);
            if (selectedContent) {
                selectedContent.classList.add('active');
            }
        });
    });
}

// Initialize payment form submission
function initializePaymentForm() {
    const paymentForm = document.querySelector('[data-payment-form]');
    
    if (!paymentForm) return;
    
    paymentForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const activeMethod = document.querySelector('.payment-method-btn.active').dataset.method;
        const submitButton = paymentForm.querySelector('.payment-btn');
        const originalText = submitButton.innerHTML;
        
        // Show loading state
        submitButton.innerHTML = '<span class="btn-icon">⏳</span><span class="btn-text">Processing...</span>';
        submitButton.disabled = true;
        
        // Simulate payment processing
        setTimeout(() => {
            // Get booking details
            const bookingRef = document.getElementById('booking-ref').textContent;
            const totalAmount = document.getElementById('total-amount').textContent;
            
            // Show success message
            alert(`✅ Payment Successful!\n\n` +
                  `Transaction ID: TXN-${Math.floor(100000 + Math.random() * 900000)}\n` +
                  `Booking Reference: ${bookingRef}\n` +
                  `Amount Paid: ${totalAmount}\n` +
                  `Payment Method: ${getMethodName(activeMethod)}\n\n` +
                  `Your booking is confirmed!\n` +
                  `A confirmation email has been sent.\n\n` +
                  `Thank you for choosing Lumina Hotel!`);
            
            // Redirect to home page after 2 seconds
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            
        }, 2000);
    });
}

// Get payment method name
function getMethodName(method) {
    const names = {
        'card': 'Credit/Debit Card',
        'upi': 'UPI Payment',
        'netbanking': 'Net Banking'
    };
    return names[method] || method;
}

// Format card number input
function formatCardNumberInput() {
    const cardInput = document.getElementById('card-number');
    
    if (!cardInput) return;
    
    cardInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });
}

// Format expiry date input
function formatExpiryInput() {
    const expiryInput = document.getElementById('expiry');
    
    if (!expiryInput) return;
    
    expiryInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        e.target.value = value;
    });
}

console.log('Payment script initialized');
