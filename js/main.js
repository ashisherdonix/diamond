/**
 * Jewels by Suruchi - Main JavaScript
 * Handles navigation, animations, and interactivity
 */

document.addEventListener('DOMContentLoaded', function() {
    // ===== DOM Elements =====
    const header = document.getElementById('header');
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    const navClose = document.getElementById('nav-close');
    const navLinks = document.querySelectorAll('.nav__link');
    const contactForm = document.getElementById('contact-form');
    const animatedElements = document.querySelectorAll('.animate-on-scroll');

    // ===== Mobile Navigation =====
    function openNav() {
        navMenu.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeNav() {
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (navToggle) {
        navToggle.addEventListener('click', openNav);
    }

    if (navClose) {
        navClose.addEventListener('click', closeNav);
    }

    // Close menu when clicking nav links
    navLinks.forEach(link => {
        link.addEventListener('click', closeNav);
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
        if (navMenu.classList.contains('active') &&
            !navMenu.contains(e.target) &&
            !navToggle.contains(e.target)) {
            closeNav();
        }
    });

    // ===== Header Scroll Effect =====
    function handleScroll() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check

    // ===== Active Navigation Link =====
    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollY = window.scrollY;

        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100;
            const sectionId = section.getAttribute('id');
            const navLink = document.querySelector(`.nav__link[href="#${sectionId}"]`);

            if (navLink) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    navLinks.forEach(link => link.classList.remove('active'));
                    navLink.classList.add('active');
                }
            }
        });
    }

    window.addEventListener('scroll', updateActiveNavLink);

    // ===== Smooth Scroll =====
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');

            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);

                if (target) {
                    const headerHeight = header.offsetHeight;
                    const targetPosition = target.offsetTop - headerHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // ===== Scroll Animations (Intersection Observer) =====
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: unobserve after animation
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(element => {
        observer.observe(element);
    });

    // ===== Contact Form Handling =====
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Get form data
            const formData = new FormData(this);
            const name = formData.get('name');
            const email = formData.get('email');
            const phone = formData.get('phone');
            const message = formData.get('message');

            // Basic validation
            if (!name || !email || !message) {
                showNotification('Please fill in all required fields.', 'error');
                return;
            }

            if (!isValidEmail(email)) {
                showNotification('Please enter a valid email address.', 'error');
                return;
            }

            // Simulate form submission (replace with actual API call)
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            // Simulate API delay
            setTimeout(() => {
                // Success
                showNotification('Thank you! Your message has been sent. We\'ll get back to you soon.', 'success');
                this.reset();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 1500);
        });
    }

    // ===== Email Validation =====
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // ===== Notification System =====
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.innerHTML = `
            <span class="notification__message">${message}</span>
            <button class="notification__close">&times;</button>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            bottom: 100px;
            right: 20px;
            padding: 16px 20px;
            background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#4A1B5D'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 10px 15px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 12px;
            max-width: 90%;
            animation: slideIn 0.3s ease;
        `;

        // Add animation styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);

        // Append to body
        document.body.appendChild(notification);

        // Close button functionality
        const closeBtn = notification.querySelector('.notification__close');
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
            padding: 0;
            line-height: 1;
        `;

        closeBtn.addEventListener('click', () => {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => notification.remove(), 300);
        });

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.animation = 'slideOut 0.3s ease forwards';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    // ===== WhatsApp Link Generator =====
    function generateWhatsAppLink(phone, message) {
        const encodedMessage = encodeURIComponent(message);
        return `https://wa.me/${phone}?text=${encodedMessage}`;
    }

    // Update WhatsApp links dynamically (if needed)
    const whatsappPhone = '919876543210'; // Default phone number

    // ===== Lazy Loading Images =====
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');

    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.src; // Trigger load
                    imageObserver.unobserve(img);
                }
            });
        });

        lazyImages.forEach(img => imageObserver.observe(img));
    }

    // ===== Parallax Effect on Hero (Optional - subtle) =====
    const hero = document.querySelector('.hero');

    if (hero && window.innerWidth > 768) {
        window.addEventListener('scroll', function() {
            const scrolled = window.scrollY;
            if (scrolled < hero.offsetHeight) {
                hero.style.backgroundPositionY = `${scrolled * 0.3}px`;
            }
        });
    }

    // ===== Price Formatting (Indian Rupee) =====
    function formatIndianPrice(price) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price);
    }

    // ===== Keyboard Navigation =====
    document.addEventListener('keydown', function(e) {
        // Close mobile menu on Escape
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            closeNav();
        }
    });

    // ===== Safari Video Autoplay Fix =====
    const allVideos = document.querySelectorAll('video');

    function playAllVideos() {
        allVideos.forEach(video => {
            video.play().catch(() => {
                // Autoplay blocked, will try on user interaction
            });
        });
    }

    // Try to play on load
    playAllVideos();

    // Play on first user interaction (for Safari)
    function handleFirstInteraction() {
        playAllVideos();
        document.removeEventListener('click', handleFirstInteraction);
        document.removeEventListener('touchstart', handleFirstInteraction);
        document.removeEventListener('scroll', handleFirstInteraction);
    }

    document.addEventListener('click', handleFirstInteraction, { once: true });
    document.addEventListener('touchstart', handleFirstInteraction, { once: true });
    document.addEventListener('scroll', handleFirstInteraction, { once: true });

    // Also play videos when they come into view
    if ('IntersectionObserver' in window) {
        const videoObserver = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                const video = entry.target;
                if (entry.isIntersecting) {
                    video.play().catch(() => {});
                }
            });
        }, { threshold: 0.25 });

        allVideos.forEach(video => videoObserver.observe(video));
    }

    // ===== Catalog Gallery =====
    initCatalogGallery();

    // ===== Prevent FOUC (Flash of Unstyled Content) =====
    document.body.classList.add('loaded');
});

// ===== Catalog Gallery (dynamic, driven by js/products.json) =====
function initCatalogGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;

    const WHATSAPP = '919318352793';
    const PAGE_SIZE = 24;

    const filterButtons = document.querySelectorAll('.gallery__filter');
    const moreBtn = document.getElementById('gallery-more');
    const statusEl = document.getElementById('gallery-status');

    // Lightbox elements
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-image');
    const lbCaption = document.getElementById('lightbox-caption');
    const lbInquire = document.getElementById('lightbox-inquire');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');

    let products = [];
    let activeFilter = 'all';
    let renderedCount = 0;
    let lightboxIdx = -1;

    statusEl.textContent = 'Loading samples…';

    // Initialize filter from URL (?cat=rings) — enables shareable category links
    const validFilters = new Set(['all', 'earrings', 'rings', 'necklace', 'bracelet']);
    const urlFilter = new URLSearchParams(window.location.search).get('cat');
    if (urlFilter && validFilters.has(urlFilter)) {
        activeFilter = urlFilter;
        filterButtons.forEach((b) => {
            const isMatch = b.dataset.filter === urlFilter;
            b.classList.toggle('is-active', isMatch);
            b.setAttribute('aria-selected', String(isMatch));
        });
    }

    fetch('js/products.json', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((data) => {
            products = data;
            updateFilterCounts();
            render(true);
        })
        .catch(() => {
            statusEl.textContent = 'Could not load samples. Please try again later.';
        });

    function syncUrl() {
        const url = new URL(window.location.href);
        if (activeFilter === 'all') url.searchParams.delete('cat');
        else url.searchParams.set('cat', activeFilter);
        history.replaceState(null, '', url.toString());
    }

    function filteredList() {
        return activeFilter === 'all'
            ? products
            : products.filter((p) => p.category === activeFilter);
    }

    function updateFilterCounts() {
        filterButtons.forEach((btn) => {
            const f = btn.dataset.filter;
            const count =
                f === 'all' ? products.length : products.filter((p) => p.category === f).length;
            const countEl = btn.querySelector('.gallery__filter-count');
            if (countEl) countEl.textContent = count ? count : '';
        });
    }

    function humanCatalog(catalog) {
        // "EARRINGS-46" -> "Earrings · 46"
        const [category, code] = catalog.split('-');
        const pretty = category.charAt(0) + category.slice(1).toLowerCase();
        return code ? `${pretty} · ${code}` : pretty;
    }

    function render(reset) {
        const list = filteredList();
        if (reset) {
            grid.innerHTML = '';
            renderedCount = 0;
        }
        const nextSlice = list.slice(renderedCount, renderedCount + PAGE_SIZE);

        const frag = document.createDocumentFragment();
        nextSlice.forEach((product, i) => {
            const idx = renderedCount + i;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'gallery__item';
            btn.dataset.id = product.id;
            btn.setAttribute(
                'aria-label',
                `${humanCatalog(product.catalog)} sample ${product.page}`
            );
            const img = document.createElement('img');
            img.loading = 'lazy';
            img.decoding = 'async';
            img.src = product.image;
            img.alt = `${humanCatalog(product.catalog)} — sample ${product.page}`;
            btn.appendChild(img);

            btn.addEventListener('click', () => openLightbox(idx));
            frag.appendChild(btn);
        });
        grid.appendChild(frag);

        renderedCount += nextSlice.length;

        moreBtn.hidden = renderedCount >= list.length;
        if (list.length === 0) {
            statusEl.textContent = 'No samples in this category yet.';
        } else {
            statusEl.textContent = `Showing ${renderedCount} of ${list.length}`;
        }
    }

    // ----- Filters -----
    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('is-active')) return;
            filterButtons.forEach((b) => {
                b.classList.remove('is-active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('is-active');
            btn.setAttribute('aria-selected', 'true');
            activeFilter = btn.dataset.filter;
            syncUrl();
            render(true);
            // Scroll to top of gallery for context
            const section = document.getElementById('products');
            if (section) {
                const headerHeight = document.getElementById('header')?.offsetHeight || 0;
                window.scrollTo({ top: section.offsetTop - headerHeight - 8, behavior: 'smooth' });
            }
        });
    });

    // ----- Load more -----
    moreBtn.addEventListener('click', () => render(false));

    // ----- Lightbox -----
    function openLightbox(idx) {
        lightboxIdx = idx;
        showCurrent();
        lb.classList.add('is-open');
        lb.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        lbClose.focus();
    }

    function closeLightbox() {
        lb.classList.remove('is-open');
        lb.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        lbImg.removeAttribute('src');
    }

    function showCurrent() {
        const list = filteredList();
        if (lightboxIdx < 0 || lightboxIdx >= list.length) return;
        const p = list[lightboxIdx];
        lbImg.src = p.image;
        lbImg.alt = `${humanCatalog(p.catalog)} — sample ${p.page}`;
        lbCaption.textContent = `${humanCatalog(p.catalog)} · Sample #${p.page}`;
        const msg = encodeURIComponent(
            `Hi, I'm interested in ${humanCatalog(p.catalog)} — sample #${p.page}`
        );
        lbInquire.href = `https://wa.me/${WHATSAPP}?text=${msg}`;
    }

    function navigate(delta) {
        const list = filteredList();
        if (!list.length) return;
        lightboxIdx = (lightboxIdx + delta + list.length) % list.length;
        showCurrent();
    }

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => navigate(-1));
    lbNext.addEventListener('click', () => navigate(1));

    lb.addEventListener('click', (e) => {
        if (e.target === lb || e.target === lbImg.parentElement) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (!lb.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') navigate(-1);
        else if (e.key === 'ArrowRight') navigate(1);
    });

    // Touch swipe on the image stage
    let touchStartX = 0;
    const stage = lbImg.parentElement;
    stage.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) < 50) return;
        navigate(dx < 0 ? 1 : -1);
    }, { passive: true });
}

// ===== Performance: Debounce & Throttle utilities =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}
