// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', async () => {
    const galleryContainer = document.getElementById('gallery-container');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.querySelector('.lightbox-close');
    
    let allGalleryItems = [];
    let currentFilter = 'all';

    // Sample gallery data
    const sampleGallery = [
        {
            id: 1,
            title: 'Deluxe Suite',
            description: 'Spacious luxury suite with city views',
            image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'rooms'
        },
        {
            id: 2,
            title: 'Presidential Suite',
            description: 'Ultimate luxury with panoramic views',
            image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'rooms'
        },
        {
            id: 3,
            title: 'Fine Dining',
            description: 'Exquisite culinary experience',
            image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'dining'
        },
        {
            id: 4,
            title: 'Rooftop Bar',
            description: 'Cocktails with a view',
            image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'dining'
        },
        {
            id: 5,
            title: 'Infinity Pool',
            description: 'Stunning rooftop pool',
            image: 'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'amenities'
        },
        {
            id: 6,
            title: 'Spa & Wellness',
            description: 'Relaxation and rejuvenation',
            image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'amenities'
        },
        {
            id: 7,
            title: 'Hotel Exterior',
            description: 'Modern architectural design',
            image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'exterior'
        },
        {
            id: 8,
            title: 'Night View',
            description: 'Illuminated elegance',
            image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'exterior'
        },
        {
            id: 9,
            title: 'Grand Lobby',
            description: 'Welcoming entrance',
            image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'exterior'
        },
        {
            id: 10,
            title: 'Executive Room',
            description: 'Perfect for business travelers',
            image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'rooms'
        },
        {
            id: 11,
            title: 'Fitness Center',
            description: 'State-of-the-art equipment',
            image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'amenities'
        },
        {
            id: 12,
            title: 'Breakfast Buffet',
            description: 'Start your day right',
            image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            category: 'dining'
        }
    ];

    // Function to fetch gallery items
    async function fetchGallery() {
        try {
            // In a real app, you would fetch from your API:
            // const response = await fetch('/api/v1/gallery');
            // if (!response.ok) throw new Error('Failed to fetch gallery');
            // return await response.json();
            
            // For now, return sample data with a delay to simulate API call
            return new Promise(resolve => {
                setTimeout(() => resolve(sampleGallery), 500);
            });
        } catch (error) {
            console.error('Error fetching gallery:', error);
            return sampleGallery;
        }
    }

    // Function to render gallery items
    function renderGallery(items) {
        if (!items || items.length === 0) {
            galleryContainer.innerHTML = '<div class="no-results">No images found.</div>';
            return;
        }

        const galleryHTML = items.map(item => `
            <div class="gallery-item" data-category="${item.category}" data-image="${item.image}" data-title="${item.title}" data-description="${item.description}">
                <img src="${item.image}" alt="${item.title}" class="gallery-image">
                <span class="category-tag">${item.category}</span>
                <div class="gallery-caption">
                    <h3>${item.title}</h3>
                    <p>${item.description}</p>
                </div>
            </div>
        `).join('');

        galleryContainer.innerHTML = galleryHTML;

        // Add click event to gallery items
        document.querySelectorAll('.gallery-item').forEach(item => {
            item.addEventListener('click', () => {
                openLightbox(
                    item.dataset.image,
                    item.dataset.title,
                    item.dataset.description
                );
            });
        });
    }

    // Function to filter gallery items
    function filterGallery(category) {
        currentFilter = category;
        
        if (category === 'all') {
            renderGallery(allGalleryItems);
        } else {
            const filtered = allGalleryItems.filter(item => item.category === category);
            renderGallery(filtered);
        }
    }

    // Function to open lightbox
    function openLightbox(imageSrc, title, description) {
        lightboxImg.src = imageSrc;
        lightboxCaption.textContent = `${title} - ${description}`;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Function to close lightbox
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Event listeners for filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');
            // Filter gallery
            filterGallery(button.dataset.filter);
        });
    });

    // Event listeners for lightbox
    lightboxClose.addEventListener('click', closeLightbox);
    
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Close lightbox with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });

    // Initialize the page
    async function init() {
        try {
            allGalleryItems = await fetchGallery();
            renderGallery(allGalleryItems);
        } catch (error) {
            console.error('Error initializing gallery page:', error);
            galleryContainer.innerHTML = `
                <div class="error-message">
                    <p>Unable to load gallery at this time. Please try again later.</p>
                </div>
            `;
        }
    }

    // Start the initialization
    init();
});
