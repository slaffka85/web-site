// ===========================
// tssv85 — script.js
// ===========================
// Один rAF-обработчик скролла, доступное мобильное меню,
// поддержка prefers-reduced-motion. Без тяжёлых анимаций favicon.
// ===========================

(() => {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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

    // ===========================
    // БЛИК ЗА КУРСОРОМ (БЕЗ ЗАДЕРЖКИ)
    // ===========================
    // Слой двигаем через transform на ближайшем кадре: ни CSS-transition,
    // ни перерисовки градиента, поэтому блик оказывается ровно под курсором.
    // Подключается к любому блоку с position: relative:
    //   <div class="particle-glow" data-glow aria-hidden="true"></div>
    //
    // Курсор слушаем на более широкой области (по умолчанию — секция, в которой
    // лежит блок), а координаты считаем относительно самого блока. Так блик
    // продолжает ехать за мышью и за границей блока, вместо того чтобы застыть
    // срезанным у его края. Свою область можно задать через [data-glow-area].
    // На тач-экранах блик есть только в месте касания (в том числе во время
    // прокрутки), без пальца он исчезает. При reduced-motion блик статичен.

    // Стартовая точка внутри блока, пока блик не следует за курсором
    const GLOW_HOME = { x: 0.5, y: 0.5 };

    // Куда уводим слой, когда курсор покинул область прослушивания
    const GLOW_PARK = 10000;

    const makeGlow = (element) => {
        // Система координат слоя — ближайший позиционированный предок
        const origin = element.offsetParent || element.parentElement;
        if (!origin) return null;

        // Зона, на которой слушаем курсор: шире, чем сам блок
        const area =
            element.closest('[data-glow-area]') ||
            element.closest('section') ||
            origin.parentElement ||
            origin;

        // Устройство без наведения (телефон, планшет): блик живёт только под
        // пальцем, в покое его нет. С мышью — наоборот, пока курсор не ушёл,
        // блик виден.
        const touchOnly = !window.matchMedia('(hover: hover)').matches;

        let x = 0;
        let y = 0;
        let lastClientX = 0;
        let lastClientY = 0;
        let frame = false;
        let following = false;
        let parked = false;
        let touchActive = false;
        let lastType = 'mouse';

        const place = () => {
            // translate(-50%, -50%) центрирует слой на точке, translate3d — сама точка
            element.style.transform =
                `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        };

        const home = () => {
            const rect = origin.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            x = rect.width * GLOW_HOME.x;
            y = rect.height * GLOW_HOME.y;
            place();
        };

        // Пересчёт по последнему положению указателя — для скролла колесом/тачем
        // по странице, когда сам указатель стоит: блок уезжает, блик остаётся под ним
        const apply = () => {
            const rect = origin.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            // Без клампа по границам: за пределами блока свет просто уезжает
            // вместе с курсором (и его срезает overflow карточки)
            x = lastClientX - rect.left;
            y = lastClientY - rect.top;
            place();
        };

        // Убрать блик: уводим слой далеко за границы блока, его полностью
        // срезает overflow карточки. Так блик исчезает без плавных затуханий,
        // а на следующем событии снова встаёт под указатель.
        const park = () => {
            if (!following) return;
            parked = true;
            touchActive = false;
            x = -GLOW_PARK;
            y = -GLOW_PARK;
            place();
        };

        const onLeave = (event) => {
            const type = (event && event.pointerType) || lastType;
            // На тач-экранах «ухода» как у мыши нет: жест закончится touchend
            if (type !== 'mouse') return;
            park();
        };

        // Палец/перо отпустили — блика нет, пока снова не коснутся
        const onRelease = (event) => {
            if (event.pointerType && event.pointerType !== 'mouse') park();
        };

        // Поставить блик под указателем (общий путь для мыши, пера и пальца).
        // Позицию считаем сразу в обработчике: так положение указателя и
        // положение блока берутся из одного состояния. Если читать rect
        // в кадре, при скролле эти два значения разъезжаются — блик дёргается.
        const track = (clientX, clientY) => {
            const rect = origin.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            parked = false;
            lastClientX = clientX;
            lastClientY = clientY;
            x = clientX - rect.left;
            y = clientY - rect.top;

            // Пишем transform не чаще одного раза за кадр
            if (frame) return;
            frame = true;
            requestAnimationFrame(() => {
                frame = false;
                // Пока ждали кадр, курсор мог уйти — тогда парковка уже выставлена
                if (parked) return;
                place();
            });
        };

        const onMove = (event) => {
            if (event.pointerType) lastType = event.pointerType;
            track(event.clientX, event.clientY);
        };

        // Скролл пальцем: браузер забирает жест себе и присылает pointercancel,
        // после которого событий указателя по этому касанию больше нет.
        // touchmove при этом продолжает приходить — по нему и ведём блик,
        // чтобы он оставался приклеенным к пальцу во время прокрутки.
        const onTouchMove = (event) => {
            const touch = event.touches && event.touches[0];
            if (!touch) return;
            lastType = 'touch';
            touchActive = true;
            track(touch.clientX, touch.clientY);
        };

        // Палец отпустили (в том числе после скролла) — блик убираем
        const onTouchEnd = (event) => {
            if (event.touches && event.touches.length) return;
            park();
        };

        const onPointerCancel = (event) => {
            // На тач-экране жест продолжается: блик доведёт touchmove,
            // а исчезнет он на touchend
            if (event.pointerType === 'touch') return;
            park();
        };

        const glow = {
            element,
            origin,
            area,
            touchOnly,
            isFollowing: () => following,
            home,
            park,
            // Пересчитать по последнему положению указателя (скролл колесом/тачем).
            // Пока идёт касание, позицию ведёт только touchmove: два источника
            // с разными «часами» в одном кадре дают дёрганье
            refresh() {
                if (!following || parked || touchActive) return;
                apply();
            },
            setFollow(on) {
                if (on === following) return;
                following = on;

                if (on) {
                    area.addEventListener('pointermove', onMove, { passive: true });
                    area.addEventListener('pointerleave', onLeave);
                    area.addEventListener('pointerup', onRelease);
                    area.addEventListener('pointercancel', onPointerCancel);
                    area.addEventListener('touchmove', onTouchMove, { passive: true });
                    area.addEventListener('touchend', onTouchEnd);
                    area.addEventListener('touchcancel', onTouchEnd);
                } else {
                    area.removeEventListener('pointermove', onMove);
                    area.removeEventListener('pointerleave', onLeave);
                    area.removeEventListener('pointerup', onRelease);
                    area.removeEventListener('pointercancel', onPointerCancel);
                    area.removeEventListener('touchmove', onTouchMove);
                    area.removeEventListener('touchend', onTouchEnd);
                    area.removeEventListener('touchcancel', onTouchEnd);
                    parked = false;
                    home();
                }
            }
        };

        home();
        return glow;
    };

    const glows = Array.from(document.querySelectorAll('[data-glow]'))
        .map(makeGlow)
        .filter(Boolean);

    const syncGlow = () => {
        // Следим за указателем всегда, кроме reduced-motion
        const follow = !reduceMotion.matches;

        glows.forEach((glow) => {
            glow.element.classList.add('is-on');
            glow.setFollow(follow);

            // Тач-устройство: без пальца блика быть не должно
            if (follow && glow.touchOnly) glow.park();
        });
    };

    const onScrollFrame = () => {
        ticking = false;

        if (nav) {
            nav.classList.toggle('scrolled', window.scrollY > 100);
        }

        setActiveLink();
        updateParallax();

        // Блок уехал под курсором — блик должен остаться под ним, а не под страницей
        glows.forEach((glow) => glow.refresh());
    };

    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(onScrollFrame);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
        onScroll();
        glows.forEach((glow) => {
            if (!glow.isFollowing()) glow.home();
        });
    });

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
        syncGlow();
    });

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
    setActiveLink();
    syncGlow();
    onScroll();
})();
