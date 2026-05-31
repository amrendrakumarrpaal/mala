/* ========================================
   MALA JAP WEBSITE - MAIN JAVASCRIPT
   Menu toggle, form handling, tracking
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    initMenuToggle();
    initContactForm();
   updateActiveLink();
});

// ========================================
// MOBILE MENU TOGGLE
// ========================================

function initMenuToggle() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (!menuToggle || !navMenu) return;
    
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
    
    // Close menu when link clicked
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });
}

// ========================================
// CONTACT FORM HANDLING
// ========================================

function initContactForm() {
    const form = document.querySelector('.contact-form');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            subject: formData.get('subject'),
            message: formData.get('message'),
            privacy: formData.get('privacy'),
            timestamp: new Date().toISOString()
        };
        
        // Validation
        if (!data.name || !data.email || !data.message) {
            showMessage('कृपया सभी आवश्यक फ़ील्ड भरें!', 'error');
            return;
        }
        
        if (!data.privacy) {
            showMessage('कृपया गोपनीयता नीति से सहमत हों!', 'error');
            return;
        }
        
        // Save to localStorage for demo
        let submissions = JSON.parse(localStorage.getItem('contactSubmissions') || '[]');
        submissions.push(data);
        localStorage.setItem('contactSubmissions', JSON.stringify(submissions));
        
        // Reset form
        form.reset();
        showMessage('आपका संदेश सफलतापूर्वक भेज दिया गया! हम जल्द ही संपर्क करेंगे।', 'success');
    });
}

// ========================================
// SHOW MESSAGE
// ======================================== 

function showMessage(text, type) {
    const message = document.createElement('div');
    message.className = `form-message ${type}`;
    message.textContent = text;
    
    const form = document.querySelector('.contact-form');
    if (form) {
        form.insertBefore(message, form.firstChild);
        
        setTimeout(() => {
            message.remove();
        }, 5000);
    }
}

// ========================================
// UPDATE ACTIVE LINK
// ========================================

function updateActiveLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// ========================================
// ANALYTICS TRACKING (Optional)
// ========================================

// Track page views
if (typeof gtag !== 'undefined') {
    gtag('event', 'page_view');
}

// ========================================
// SMOOTH SCROLL
// ========================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
