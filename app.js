document.addEventListener('DOMContentLoaded', () => {
  // 1. Theme Toggle
  const themeToggleBtn = document.getElementById('theme-toggle');
  
  // Set default theme from localStorage or system preference
  const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
    
    // Update map theme if Leaflet is active
    if (window.map) {
      updateMapTileLayer(newTheme);
    }
  });

  function updateThemeIcon(theme) {
    if (theme === 'dark') {
      themeToggleBtn.innerHTML = '<i data-lucide="sun"></i>';
    } else {
      themeToggleBtn.innerHTML = '<i data-lucide="moon"></i>';
    }
    // Re-initialize lucide icons if window.lucide exists
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // 2. Mobile Menu Toggle
  const menuBtn = document.getElementById('menu-btn');
  const navLinks = document.getElementById('nav-links');

  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    const isActive = navLinks.classList.contains('active');
    
    if (isActive) {
      menuBtn.innerHTML = '<i data-lucide="x"></i>';
    } else {
      menuBtn.innerHTML = '<i data-lucide="menu"></i>';
    }
    if (window.lucide) {
      window.lucide.createIcons();
    }
  });

  // Close menu on click of nav items
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
      menuBtn.innerHTML = '<i data-lucide="menu"></i>';
      if (window.lucide) {
        window.lucide.createIcons();
      }
    });
  });

  // 3. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all first
      faqItems.forEach(f => f.classList.remove('active'));
      
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // 4. Contact Form Handling
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Basic extraction
      const name = document.getElementById('name').value;
      const phone = document.getElementById('phone').value;
      const objective = document.getElementById('objective').value;

      // Show success state
      formSuccess.textContent = `¡Gracias, ${name}! Nos comunicaremos contigo al teléfono ${phone} a la brevedad para agendar tu consulta presencial.`;
      formSuccess.style.display = 'block';
      
      // Reset form
      contactForm.reset();
      
      // Scroll to success message
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Clear message after 8 seconds
      setTimeout(() => {
        formSuccess.style.display = 'none';
      }, 8000);
    });
  }

  // 5. Leaflet Map Initialization
  // Coordinate for Hidalgo #782, Ocotlán, Jalisco
  const lat = 20.3477;
  const lon = -102.7753;
  
  if (typeof L !== 'undefined') {
    const map = L.map('map-container', {
      scrollWheelZoom: false
    }).setView([lat, lon], 16);

    window.map = map;
    window.tileLayers = {};

    // Standard OpenStreetMap Light theme
    window.tileLayers.light = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    });

    // Dark Mode Tiles
    window.tileLayers.dark = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    });

    const activeTheme = document.documentElement.getAttribute('data-theme');
    updateMapTileLayer(activeTheme);

    // Custom clinical green pin icon
    const clinicIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `<div style="background-color: #0f766e; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3);"><i data-lucide="map-pin" style="width: 18px; height: 18px;"></i></div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });

    L.marker([lat, lon], { icon: clinicIcon })
      .addTo(map)
      .bindPopup(`
        <div style="font-family: 'Outfit', sans-serif; padding: 0.5rem; text-align: center;">
          <h4 style="margin: 0 0 0.25rem 0; color: #0f766e; font-weight:700;">Luis Jiménez - Nutrición</h4>
          <p style="margin: 0; font-size: 0.85rem; color:#475569;">Hidalgo #782, Ocotlán, Jalisco</p>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}" target="_blank" style="display:inline-block; margin-top:0.5rem; font-size:0.8rem; background-color:#0f766e; color:white; padding:0.25rem 0.75rem; border-radius:12px; text-decoration:none; font-weight:600;">Cómo llegar con GPS</a>
        </div>
      `)
      .openPopup();

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function updateMapTileLayer(theme) {
    if (!window.map) return;
    
    // Remove both layers
    window.map.removeLayer(window.tileLayers.light);
    window.map.removeLayer(window.tileLayers.dark);
    
    // Add current theme layer
    if (theme === 'dark') {
      window.tileLayers.dark.addTo(window.map);
    } else {
      window.tileLayers.light.addTo(window.map);
    }
  }

  // 6. Navigation highlighting on scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      const navItem = document.querySelector(`.nav-links a[href*=${sectionId}]`);
      
      if (navItem) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navItem.classList.add('active');
        } else {
          navItem.classList.remove('active');
        }
      }
    });
  });
});
