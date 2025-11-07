// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', async () => {
    const diningContainer = document.getElementById('dining-container');
    
    // Sample dining data
    const sampleDining = [
        {
            id: 1,
            name: 'Skyline Restaurant',
            description: 'Experience fine dining at its best with panoramic city views. Our chef-curated menu features contemporary fusion cuisine using locally sourced ingredients.',
            image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
            cuisine: 'International',
            hours: '6:00 PM - 11:00 PM',
            dress: 'Smart Casual',
            features: ['Reservations Required', 'Wine Pairing', 'Private Dining', 'Chef\'s Table']
        },
        {
            id: 2,
            name: 'Azure Lounge',
            description: 'Relax in our sophisticated lounge bar featuring signature cocktails, premium spirits, and light bites. Perfect for pre-dinner drinks or late-night conversations.',
            image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
            cuisine: 'Bar & Lounge',
            hours: '5:00 PM - 2:00 AM',
            dress: 'Casual',
            features: ['Signature Cocktails', 'Live Music', 'Happy Hour', 'Outdoor Seating']
        },
        {
            id: 3,
            name: 'Sunrise Café',
            description: 'Start your day right with our all-day breakfast menu, artisanal coffee, and fresh pastries. Enjoy a relaxed atmosphere with indoor and outdoor seating.',
            image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
            cuisine: 'Café & Bakery',
            hours: '6:00 AM - 6:00 PM',
            dress: 'Casual',
            features: ['All-Day Breakfast', 'Artisan Coffee', 'Fresh Pastries', 'Takeaway Available']
        },
        {
            id: 4,
            name: 'Sakura Japanese',
            description: 'Authentic Japanese cuisine featuring fresh sushi, sashimi, and traditional hot dishes. Watch our master chefs prepare your meal at the teppanyaki counter.',
            image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
            cuisine: 'Japanese',
            hours: '12:00 PM - 10:00 PM',
            dress: 'Smart Casual',
            features: ['Sushi Bar', 'Teppanyaki', 'Private Rooms', 'Sake Selection']
        }
    ];

    // Function to fetch dining venues
    async function fetchDining() {
        try {
            // In a real app, you would fetch from your API:
            // const response = await fetch('/api/v1/dining');
            // if (!response.ok) throw new Error('Failed to fetch dining venues');
            // return await response.json();
            
            // For now, return sample data with a delay to simulate API call
            return new Promise(resolve => {
                setTimeout(() => resolve(sampleDining), 500);
            });
        } catch (error) {
            console.error('Error fetching dining venues:', error);
            return sampleDining;
        }
    }

    // Function to render dining venues
    function renderDining(venues) {
        if (!venues || venues.length === 0) {
            diningContainer.innerHTML = '<div class="no-results">No dining venues found.</div>';
            return;
        }

        const diningHTML = venues.map(venue => `
            <div class="dining-card">
                <img src="${venue.image}" alt="${venue.name}" class="dining-image">
                <div class="dining-content">
                    <div class="dining-header">
                        <h3>${venue.name}</h3>
                        <span class="cuisine-type">${venue.cuisine}</span>
                    </div>
                    <p>${venue.description}</p>
                    <div class="dining-details">
                        <div class="detail-item">
                            <span class="detail-icon">🕐</span>
                            <span>${venue.hours}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-icon">👔</span>
                            <span>${venue.dress}</span>
                        </div>
                    </div>
                    <div class="dining-features">
                        ${venue.features.map(feature => 
                            `<span class="feature-tag">${feature}</span>`
                        ).join('')}
                    </div>
                </div>
            </div>
        `).join('');

        diningContainer.innerHTML = diningHTML;
    }

    // Initialize the page
    async function init() {
        try {
            const venues = await fetchDining();
            renderDining(venues);
        } catch (error) {
            console.error('Error initializing dining page:', error);
            diningContainer.innerHTML = `
                <div class="error-message">
                    <p>Unable to load dining venues at this time. Please try again later.</p>
                </div>
            `;
        }
    }

    // Start the initialization
    init();
});
