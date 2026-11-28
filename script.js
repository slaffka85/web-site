// ===========================
// tssv85 — script.js
// ===========================
// Один rAF-обработчик скролла, доступное мобильное меню,
// поддержка prefers-reduced-motion. Без тяжёлых анимаций favicon.
// ===========================

(() => {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const desktopQuery = window.matchMedia('(min-width: 641px)');

    const nav = document.getElementById('nav');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const hero = document.getElementById('home');
    const heroBackground = document.querySelector('.hero-background');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const sections = Array.from(document.querySelectorAll('section[id]'));

    // ===========================
    // МОБИЛЬНОЕ МЕНЮ
    // ===========================

    // Подписи кнопки меню берём из словаря i18n (если он загрузился)
    const menuLabel = (key, fallback) => window.i18n?.t(key) || fallback;

    const syncMenuLabel = () => {
        if (!navToggle) return;
        const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute(
            'aria-label',
            isOpen ? menuLabel('nav.menuClose', 'Close menu') : menuLabel('nav.menuOpen', 'Open menu')
        );
    };

    const closeMenu = () => {
        if (!navMenu || !navToggle) return;
        navMenu.classList.remove('open');
        nav?.classList.remove('menu-open');
        navToggle.setAttribute('aria-expanded', 'false');
        syncMenuLabel();
    };

    const openMenu = () => {
        if (!navMenu || !navToggle) return;
        navMenu.classList.add('open');
        nav?.classList.add('menu-open');
        navToggle.setAttribute('aria-expanded', 'true');
        syncMenuLabel();
    };

    document.addEventListener('languagechange', syncMenuLabel);
    syncMenuLabel();

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
            if (isOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        // Навигация по якорям закрывает панель
        navLinks.forEach((link) => link.addEventListener('click', closeMenu));

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeMenu();
        });

        // Клик вне навигации закрывает панель
        document.addEventListener('click', (event) => {
            if (!navMenu.classList.contains('open')) return;
            if (nav?.contains(event.target)) return;
            closeMenu();
        });

        // Переход на десктопную ширину
        desktopQuery.addEventListener('change', (event) => {
            if (event.matches) closeMenu();
        });
    }

    // ===========================
    // СКРОЛЛ: ОДИН rAF-ОБРАБОТЧИК
    // ===========================

    let ticking = false;

    const setActiveLink = () => {
        if (!navLinks.length) return;

        const viewportOffset = 120;
        let currentId = sections[0]?.id ?? null;

        for (const section of sections) {
            if (section.getBoundingClientRect().top - viewportOffset <= 0) {
                currentId = section.id;
            }
        }

        // В самом низу страницы активен последний пункт
        const atBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 2;
        if (atBottom && sections.length) {
            currentId = sections[sections.length - 1].id;
        }

        navLinks.forEach((link) => {
            const isActive = link.getAttribute('href') === `#${currentId}`;
            link.classList.toggle('active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    };

    const updateParallax = () => {
        if (!heroBackground || !hero || reduceMotion.matches) return;

        const y = window.scrollY;
        // За пределами первого экрана эффект не виден — не трогаем DOM
        if (y > hero.offsetHeight) return;

        heroBackground.style.transform = `translateY(${y * 0.5}px)`;
    };

    const onScrollFrame = () => {
        ticking = false;

        if (nav) {
            nav.classList.toggle('scrolled', window.scrollY > 100);
        }

        setActiveLink();
        updateParallax();
    };

    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(onScrollFrame);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    // ===========================
    // ПОЯВЛЕНИЕ СЕКЦИЙ (AOS)
    // ===========================

    const revealAll = () => {
        document.querySelectorAll('[data-aos]').forEach((el) => el.classList.add('aos-animate'));
    };

    const initReveal = () => {
        const elements = Array.from(document.querySelectorAll('[data-aos]'));
        if (!elements.length) return;

        if (!('IntersectionObserver' in window) || reduceMotion.matches) {
            revealAll();
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('aos-animate');
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -80px 0px' }
        );

        elements.forEach((el) => {
            const delay = el.getAttribute('data-aos-delay');
            if (delay) {
                el.style.transitionDelay = `${delay}ms`;
            }
            observer.observe(el);
        });
    };

    reduceMotion.addEventListener('change', (event) => {
        if (event.matches) revealAll();
    });

    // ===========================
    // КУРСОРНЫЙ ТРЕЙЛ (только desktop, с остановкой в простое)
    // ===========================

    const initCursorTrail = () => {
        if (!finePointer.matches || reduceMotion.matches || window.innerWidth <= 1024) return;

        const dots = [];
        const mouse = { x: 0, y: 0 };
        let rafId = null;
        let idleTimer = null;
        let active = false;

        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'cursor-dot';
            dot.setAttribute('aria-hidden', 'true');
            dot.style.cssText = `
                position: fixed;
                width: 8px;
                height: 8px;
                background: rgba(255, 255, 255, ${0.3 - i * 0.1});
                border-radius: 50%;
                pointer-events: none;
                z-index: 9999;
                opacity: 0;
            `;
            document.body.appendChild(dot);
            dots.push({ element: dot, x: 0, y: 0 });
        }

        const stop = () => {
            active = false;
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        };

        const tick = () => {
            let x = mouse.x;
            let y = mouse.y;

            dots.forEach((dot, index) => {
                dot.x += (x - dot.x) * (0.3 - index * 0.05);
                dot.y += (y - dot.y) * (0.3 - index * 0.05);
                dot.element.style.left = `${dot.x}px`;
                dot.element.style.top = `${dot.y}px`;
                x = dot.x;
                y = dot.y;
            });

            rafId = requestAnimationFrame(tick);
        };

        const start = () => {
            if (active) return;
            active = true;
            rafId = requestAnimationFrame(tick);
        };

        const onMouseMove = (event) => {
            mouse.x = event.clientX;
            mouse.y = event.clientY;

            dots.forEach((dot, index) => {
                // Первый кадр — сразу у курсора, без «улёта» из угла экрана
                if (dot.x === 0 && dot.y === 0) {
                    dot.x = mouse.x;
                    dot.y = mouse.y;
                }
                dot.element.style.opacity = `${1 - index * 0.15}`;
            });

            start();

            clearTimeout(idleTimer);
            idleTimer = setTimeout(stop, 700);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseleave', () => dots.forEach((dot) => (dot.element.style.opacity = '0')));
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stop();
        });
    };

    // ===========================
    // ГОД В ФУТЕРЕ
    // ===========================

    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // ===========================
    // ИНИЦИАЛИЗАЦИЯ
    // ===========================

    initReveal();
    initCursorTrail();
    setActiveLink();
    onScroll();
})();
