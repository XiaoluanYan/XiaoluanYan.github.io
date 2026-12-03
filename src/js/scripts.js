//
// Scripts
//

// ---------------------------------------------------------------------------
// Language switch
//
// All copy on the page exists twice, as .lang-en / .lang-zh spans, so switching
// is a single class on <html> — no content is re-rendered.
//
// This runs immediately instead of waiting for DOMContentLoaded: the script tag
// sits at the end of <body> so the button already exists, and the Font Awesome
// CDN script in <head> can hold DOMContentLoaded back for seconds.
// ---------------------------------------------------------------------------

const langToggle = document.getElementById('langToggle');

const currentLang = () =>
    document.documentElement.classList.contains('lang-zh') ? 'zh' : 'en';

const applyLang = (lang) => {
    document.documentElement.classList.toggle('lang-zh', lang === 'zh');
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
    try {
        localStorage.setItem('xy-lang', lang);
    } catch (e) {
        /* private mode — the choice just won't persist */
    }
    if (langToggle) {
        langToggle.setAttribute(
            'aria-label',
            lang === 'zh' ? 'Switch to English' : '切换到中文'
        );
    }
};

if (langToggle) {
    applyLang(currentLang());
    langToggle.addEventListener('click', () => {
        applyLang(currentLang() === 'zh' ? 'en' : 'zh');
    });
}

window.addEventListener('DOMContentLoaded', (event) => {
    // Navbar shrink function
    var navbarShrink = function () {
        const navbarCollapsible = document.body.querySelector('#mainNav');
        if (!navbarCollapsible) {
            return;
        }
        if (window.scrollY === 0) {
            navbarCollapsible.classList.remove('navbar-shrink');
        } else {
            navbarCollapsible.classList.add('navbar-shrink');
        }
    };

    // Shrink the navbar
    navbarShrink();

    // Shrink the navbar when page is scrolled
    document.addEventListener('scroll', navbarShrink);

    // Activate Bootstrap scrollspy on the main nav element
    const mainNav = document.body.querySelector('#mainNav');
    if (mainNav) {
        new bootstrap.ScrollSpy(document.body, {
            target: '#mainNav',
            rootMargin: '0px 0px -40%'
        });
    }

    // Collapse responsive navbar when toggler is visible
    const navbarToggler = document.body.querySelector('.navbar-toggler');
    const responsiveNavItems = [].slice.call(
        document.querySelectorAll('#navbarResponsive .nav-link')
    );
    responsiveNavItems.map(function (responsiveNavItem) {
        responsiveNavItem.addEventListener('click', () => {
            if (
                navbarToggler &&
                window.getComputedStyle(navbarToggler).display !== 'none'
            ) {
                navbarToggler.click();
            }
        });
    });
});
