// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', async () => {
    const amenitiesContainer = document.getElementById('amenities-container');
    
    // Sample data - in a real app, this would come from your backend API
    const sampleAmenities = [
        {
            id: 1,
            name: 'Infinity Pool',
            description: 'Our stunning infinity pool offers breathtaking views of the ocean horizon. Open from 6 AM to 10 PM daily.',
            image: 'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
            features: ['Heated', 'Pool Bar', 'Sun Loungers', 'Towels Provided']
        },
        {
            id: 2,
            name: 'Luxury Spa',
            description: 'Rejuvenate your senses with our range of spa treatments and massages in a serene environment.',
            image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
            features: ['Massage', 'Facials', 'Sauna', 'Steam Room', 'Couples Packages']
        },
        {
            id: 3,
            name: 'Fitness Center',
            description: 'State-of-the-art fitness equipment with personal training sessions available upon request.',
            image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
            features: ['24/7 Access', 'Cardio Equipment', 'Free Weights', 'Yoga Mats']
        },
        {
            id: 4,
            name: 'Business Center',
            'description': 'Fully equipped business center with high-speed internet, printing, and meeting rooms.',
            'image': 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
            'features': ['Printing', 'Scanning', 'Private Booths', 'High-Speed WiFi']
        },
        {
            id: 5,
            name: 'Beach Access',
            description: 'Direct access to a private beach with complimentary sunbeds and umbrellas for hotel guests.',
            image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
            features: ['Private Beach', 'Water Sports', 'Beach Service', 'Towel Service']
        },
        {
            id: 6,
            name: 'Rooftop Bar',
            description: 'Enjoy signature cocktails and light bites with panoramic city views at our rooftop bar.',
            image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
            features: ['Cocktails', 'Light Bites', 'Live Music', 'Sunset Views']
        }
    ];

    // Function to fetch amenities from API or use sample data
    async function fetchAmenities() {
        try {
            // In a real app, you would fetch from your API:
            // const response = await fetch('/api/v1/amenities');
            // if (!response.ok) throw new Error('Failed to fetch amenities');
            // return await response.json();
            
            // For now, return sample data with a delay to simulate API call
            return new Promise(resolve => {
                setTimeout(() => resolve(sampleAmenities), 500);
            });
        } catch (error) {
            console.error('Error fetching amenities:', error);
            // Return sample data as fallback
            return sampleAmenities;
        }
    }

    // Function to render amenities
    function renderAmenities(amenities) {
        if (!amenities || amenities.length === 0) {
            amenitiesContainer.innerHTML = '<div class="no-results">No amenities found.</div>';
            return;
        }

        const amenitiesHTML = amenities.map(amenity => `
            <div class="amenity-card" data-aos="fade-up">
                <img src="${amenity.image}" alt="${amenity.name}" class="amenity-image">
                <div class="amenity-content">
                    <h3>${amenity.name}</h3>
                    <p>${amenity.description}</p>
                    <div class="amenity-features">
                        ${amenity.features.map(feature => 
                            `<span class="feature-tag">${feature}</span>`
                        ).join('')}
                    </div>
                </div>
            </div>
        `).join('');

        amenitiesContainer.innerHTML = amenitiesHTML;
    }

    // Initialize the page
    async function init() {
        try {
            const amenities = await fetchAmenities();
            renderAmenities(amenities);
        } catch (error) {
            console.error('Error initializing amenities page:', error);
            amenitiesContainer.innerHTML = `
                <div class="error-message">
                    <p>Unable to load amenities at this time. Please try again later.</p>
                </div>
            `;
        }
    }

    // Start the initialization
    init();
});
