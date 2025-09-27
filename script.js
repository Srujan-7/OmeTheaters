document.addEventListener('DOMContentLoaded', function() {


    let lastScrollY = window.scrollY;
    const header = document.querySelector('header');
    const headerHeight = header.offsetHeight;

    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;

        if (currentScrollY > lastScrollY) {
            header.style.top = `-${headerHeight}px`;
        } else {
            header.style.top = '0';
        }

        lastScrollY = currentScrollY;
    });

    const toggleBtn = document.querySelector('.drop');
    const menu = document.querySelector('.header-nav');

    toggleBtn.addEventListener('click', function() {
        this.classList.toggle('active');
        menu.classList.toggle('active');
        if(this.classList.contains('active')){
            document.body.style.overflow = 'hidden';
            menu.style.height = "281px";
            menu.style.border = "1px solid #d4af37"
        }
        else{
            document.body.style.overflow = 'auto';
            menu.style.height = "0px";
            menu.style.border = "none"
        }
    });
    window.addEventListener('resize', function() {
        if(window.innerWidth > 600) {
            toggleBtn.classList.remove('active');
            menu.classList.remove('active');
            document.body.style.overflow = 'auto';
            menu.style.height = "auto";
            menu.style.border = "none"
        }
    });

    const video = document.getElementById('header-video');
    const playPromise = video.play();
    
    if (playPromise !== undefined) {
        playPromise.catch(error => {
            video.muted = true;
            video.play();
        });
    }

    const filterButtons = document.querySelectorAll(".filter-btn");
    const productCards = document.querySelectorAll(".product-card");

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");
            const filterValue = button.getAttribute("data-filter");
            productCards.forEach(card => {
                const cardCategory = card.getAttribute("data-category");
                if (filterValue === "all" || cardCategory === filterValue) {
                    card.style.display = "block";
                } else {
                    card.style.display = "none";
                }
            });
        });
    });

    const track = document.querySelector('.testimonial-track');
    const cards = document.querySelectorAll('.testimonial-card');
    const dotsContainer = document.querySelector('.nav-dots');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    
    let currentIndex = 0;
    let visibleCards = 3;
    let autoScrollInterval;
    
    cards.forEach((_, index) => {
        const dot = document.createElement('span');
        dot.classList.add('dot');
        if(index === 0) dot.classList.add('active');
        dotsContainer.appendChild(dot);
    });
    
    const dots = document.querySelectorAll('.dot');
    
    function updateVisibleCards() {
        if(window.innerWidth < 768) {
            visibleCards = 1;
        } else if(window.innerWidth < 1024) {
            visibleCards = 2;
        } else {
            visibleCards = 3;
        }
        updateCarousel();
    }
    
    function updateCarousel() {
        cards.forEach(card => card.classList.remove('active'));
    
        for(let i = 0; i < visibleCards; i++) {
            const cardIndex = (currentIndex + i) % cards.length;
            cards[cardIndex].classList.add('active');
        }

        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }
    
    function nextSlide() {
        const first = track.firstElementChild;
        track.removeChild(first);
        track.appendChild(first);
        currentIndex = (currentIndex + 1) % cards.length;
        updateCarousel();
    }
    
    function prevSlide() {
        const last = track.lastElementChild;
        track.removeChild(last);
        track.insertBefore(last, track.firstElementChild);
        currentIndex = (currentIndex - 1 + cards.length) % cards.length;
        updateCarousel();
    }
    
    function goToSlide(index) {
        currentIndex = index;
        for(let i=currentIndex; i>0; i--) {
            const first = track.firstElementChild;
            track.removeChild(first);
            track.appendChild(first);
        }
        updateCarousel();
        resetAutoScroll();
    }
    
    function startAutoScroll() {
        autoScrollInterval = setInterval(nextSlide, 3000);
    }
    
    function resetAutoScroll() {
        clearInterval(autoScrollInterval);
        startAutoScroll();
    }
    
    nextBtn.addEventListener('click', () => {
        nextSlide();
        resetAutoScroll();
    });
    
    prevBtn.addEventListener('click', () => {
        prevSlide();
        resetAutoScroll();
    });
    
    window.addEventListener('resize', updateVisibleCards);
    
    updateVisibleCards();
    startAutoScroll();

    track.addEventListener('mouseenter', () => clearInterval(autoScrollInterval));
    track.addEventListener('mouseleave', startAutoScroll);

    let isScrolling = false;
    let touchStartX = 0;

    track.addEventListener('wheel', function(event) {
        if (isScrolling) return;
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
            event.preventDefault();
            isScrolling = true;
            clearInterval(autoScrollInterval);
            if (event.deltaX > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            setTimeout(() => {
                isScrolling = false;
            }, 500);
        }
    });

    track.addEventListener('touchstart', function(e) {
        touchStartX = e.touches[0].clientX;
    });

    track.addEventListener('touchmove', function(e) {
        if (isScrolling) return;
        
        let touchEndX = e.touches[0].clientX;
        let diffX = touchStartX - touchEndX;

        if (Math.abs(diffX) > 50) {
            isScrolling = true;
            clearInterval(autoScrollInterval);
            if (diffX > 0) {
                nextSlide(); 
            } else {
                prevSlide(); 
            }
            setTimeout(() => {
                isScrolling = false;
            }, 500);
        }
    });



    // ************ contact *************
    const contactForm = document.getElementById('contactForm');
    const successMessage = document.getElementById('success-message');
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        clearErrors();
        
        if (validateForm()) {
            const submitBtn = contactForm.querySelector('.submit-btn');
            submitBtn.innerHTML = 'Sending... <i class="fas fa-spinner fa-spin"></i>';
            submitBtn.disabled = true;
            const formData = new FormData(contactForm);

            fetch('https://formsubmit.co/57a21c0dd41f725a348c59bb2667b9cc', {
                method: 'POST',
                body: formData
            })
            .then(response => {
                if (response.ok) {
                    successMessage.innerHTML = `
                        <i class="fas fa-check-circle"></i>
                        <h3>Thank you, ${document.querySelector("#name").value}!</h3>
                        <p>Your message has been sent successfully.</p>
                        <p>We'll contact you within 24 hours.</p>
                    `;
                    successMessage.style.display = 'block';
                    contactForm.reset();
                } else {
                    successMessage.innerHTML = `<p style="color:red;">There was a problem submitting your form. Please try again.</p>`;
                    successMessage.style.display = 'block';
                }
                submitBtn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
                submitBtn.disabled = false;
            })
            .catch(() => {
                successMessage.innerHTML = `<p>Network error. Please try again later.</p>`;
                successMessage.style.display = 'block';
                submitBtn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
                submitBtn.disabled = false;
            });
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 3000);
        }
    });
    
    function validateForm() {
        let isValid = true;
        
        const name = document.getElementById('name').value.trim();
        if (name === '') {
            showError('name-error', 'Please enter your name');
            isValid = false;
        } else if (name.length < 2) {
            showError('name-error', 'Name must be at least 2 characters');
            isValid = false;
        }
        
        const email = document.getElementById('email').value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email === '') {
            showError('email-error', 'Please enter your email');
            isValid = false;
        } else if (!emailRegex.test(email)) {
            showError('email-error', 'Please enter a valid email');
            isValid = false;
        }
        
        const service = document.getElementById('service').value;
        if (service === '' || service === null) {
            showError('service-error', 'Please select a service');
            isValid = false;
        }
        
        const message = document.getElementById('message').value.trim();
        if (message === '') {
            showError('message-error', 'Please enter your message');
            isValid = false;
        } else if (message.length < 10) {
            showError('message-error', 'Message must be at least 10 characters');
            isValid = false;
        }

        const phone = document.getElementById('phone').value.trim();
        const phoneRegex = /^\+?\d{10,15}$/;
        if (phone === '') {
            showError('phone-error', 'Please enter your phone number');
            isValid = false;
        } else if (!phoneRegex.test(phone)) {
            showError('phone-error', 'Please enter a valid phone number');
            isValid = false;
        }
        
        return isValid;
    }
    
    function showError(id, message) {
        const errorElement = document.getElementById(id);
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        const inputId = id.replace('-error', '');
        const input = document.getElementById(inputId);
        input.classList.add('error');
    }
    
    function clearErrors() {
        const errors = document.querySelectorAll('.error-message');
        errors.forEach(error => {
            error.textContent = '';
            error.style.display = 'none';
        });
        
        const inputs = document.querySelectorAll('.form-group input, .form-group select, .form-group textarea');
        inputs.forEach(input => {
            input.classList.remove('error');
        });
    }
});