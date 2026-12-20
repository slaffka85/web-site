// ===========================
// tssv85 — i18n.js
// ===========================
// Локализация: английский (США), русский, итальянский.
// Язык по умолчанию определяется по настройкам браузера (navigator.languages),
// выбор пользователя запоминается в localStorage, ?lang= имеет приоритет.
// ===========================

(() => {
    'use strict';

    const SUPPORTED = ['en', 'ru', 'it'];
    const DEFAULT_LANG = 'en';
    const STORAGE_KEY = 'tssv85-lang';
    const LANG_LABELS = { en: 'EN', ru: 'RU', it: 'IT' };

    const translations = {
        en: {
            meta: {
                title: 'tssv85 | Senior Java Developer',
                description: 'tssv85 - Senior Java Developer. Passionate about extreme sports and travel.',
                ogTitle: 'tssv85 — Senior Java Developer',
                ogDescription:
                    'Senior Java Developer crafting robust enterprise solutions by day, chasing waves and powder by weekend.',
                ogImageAlt: 'Mountain peaks at sunset'
            },
            skip: 'Skip to content',
            nav: {
                home: 'Home',
                about: 'About',
                skills: 'Skills',
                projects: 'Projects',
                hobbies: 'Hobbies',
                contact: 'Contact',
                menuOpen: 'Open menu',
                menuClose: 'Close menu',
                language: 'Language'
            },
            hero: {
                greeting: "Hello, I'm",
                role: 'Senior Java Developer',
                desc1: 'Crafting robust enterprise solutions by day,',
                desc2: 'chasing waves and powder by weekend.',
                learnMore: 'Learn More',
                getInTouch: 'Get in Touch'
            },
            about: {
                kicker: '01 · Profile',
                title: 'About Me',
                factWork: 'Work',
                factWorkValue: 'Enterprise Java, Spring, system design',
                factOff: 'Off the clock',
                factOffValue: 'Surf, snowboard, travel',
                factLive: 'In production',
                p1: 'As a <strong>Senior Java Developer</strong>, I specialize in building scalable, high-performance enterprise applications. With years of experience in the Java ecosystem, I bring technical excellence and architectural insight to every project.',
                p2: 'Beyond code, I\'m driven by a passion for adventure. Whether I\'m riding waves on my surfboard or carving through fresh snow on a mountain, I embrace challenges and push boundaries — in both my professional and personal life.',
                p3: 'I believe in clean code, continuous learning, and the thrill of solving complex problems. My approach combines technical precision with creative problem-solving.'
            },
            skills: {
                kicker: '02 · Stack',
                title: 'Technical Expertise',
                core: { title: 'Core Java', text: 'Advanced Java development, multithreading, concurrent programming, and JVM optimization' },
                spring: { title: 'Spring Framework', text: 'Spring Boot, Spring Security, microservices architecture' },
                db: { title: 'Database Systems', text: 'PostgreSQL, MySQL, MongoDB, Redis, database design and optimization' },
                devops: { title: 'DevOps & Cloud', text: 'Docker, Jenkins, AWS, CI/CD pipelines' },
                architecture: { title: 'Architecture', text: 'Microservices, Domain-Driven Design, RESTful APIs, system design' },
                quality: { title: 'Quality & Testing', text: 'JUnit, Mockito, integration testing, test-driven development' }
            },
            projects: {
                kicker: '03 · Selected work',
                title: 'Projects',
                subtitle: 'Side projects where I own the whole stack — from schema and API to the interface',
                eyebrow: 'Full-stack · In production',
                name: 'ababawa — messenger & video calls',
                description:
                    'One-to-one and group chats with presence, typing indicators and WebRTC calls. A single REST/WebSocket contract is served by the Java backend, the React web client and a native Android app — with JWT auth, rate limiting and FCM push.',
                live: 'Live demo',
                source: 'Source on GitHub',
                apk: 'Download APK',
                apkAria: 'Download the Ababawa Android APK',
                previewAlt: 'ababawa messenger sign-in screen',
                openDemo: 'Open the ababawa live demo'
            },
            hobbies: {
                kicker: '04 · Outside',
                title: 'Beyond Code',
                subtitle: "When I'm not building software, I'm seeking adventure",
                surfing: { title: 'Surfing', text: "Riding the waves, embracing the ocean's power", alt: 'Surfer riding a wave' },
                snowboarding: { title: 'Snowboarding', text: 'Carving through powder on mountain peaks', alt: 'Snowboarder carving through powder' },
                travel: { title: 'Travel', text: 'Exploring new cultures and breathtaking landscapes', alt: 'Mountain landscape at sunset' }
            },
            contact: {
                kicker: '05 · Contact',
                title: "Let's Connect",
                subtitle: "Whether it's about a project, collaboration, or just to chat about Java and extreme sports",
                emailLabel: 'Email',
                emailHint: 'The direct way to reach me',
                elsewhere: 'Elsewhere'
            },
            footer: 'Built with passion and precision.'
        },

        ru: {
            meta: {
                title: 'tssv85 | Старший Java-разработчик',
                description: 'tssv85 — старший Java-разработчик. Люблю экстремальный спорт и путешествия.',
                ogTitle: 'tssv85 — старший Java-разработчик',
                ogDescription:
                    'Старший Java-разработчик: днём — корпоративные системы, по выходным — волны и свежий снег.',
                ogImageAlt: 'Горные вершины на закате'
            },
            skip: 'Перейти к содержимому',
            nav: {
                home: 'Главная',
                about: 'Обо мне',
                skills: 'Навыки',
                projects: 'Проекты',
                hobbies: 'Хобби',
                contact: 'Контакты',
                menuOpen: 'Открыть меню',
                menuClose: 'Закрыть меню',
                language: 'Язык'
            },
            hero: {
                greeting: 'Привет, я',
                role: 'Старший Java-разработчик',
                desc1: 'Днём — надёжные корпоративные системы,',
                desc2: 'по выходным — волны и свежий снег.',
                learnMore: 'Подробнее',
                getInTouch: 'Связаться'
            },
            about: {
                kicker: '01 · Профиль',
                title: 'Обо мне',
                factWork: 'Работа',
                factWorkValue: 'Enterprise Java, Spring, проектирование систем',
                factOff: 'Вне работы',
                factOffValue: 'Сёрф, сноуборд, путешествия',
                factLive: 'В продакшене',
                p1: 'Как <strong>старший Java-разработчик</strong> я занимаюсь масштабируемыми высоконагруженными корпоративными приложениями. За годы работы в экосистеме Java я приобрёл и техническую глубину, и архитектурное чутьё, которые привношу в каждый проект.',
                p2: 'Помимо кода меня ведёт страсть к приключениям. Сёрфинг на волнах или свежий снег на склоне — я люблю вызовы и люблю раздвигать границы: и в работе, и в жизни.',
                p3: 'Верю в чистый код, постоянное обучение и удовольствие от сложных задач. Мой подход сочетает техническую точность и творческий поиск.'
            },
            skills: {
                kicker: '02 · Стек',
                title: 'Техническая экспертиза',
                core: { title: 'Core Java', text: 'Продвинутая разработка на Java, многопоточность, конкурентное программирование, оптимизация JVM' },
                spring: { title: 'Spring Framework', text: 'Spring Boot, Spring Security, микросервисная архитектура' },
                db: { title: 'Базы данных', text: 'PostgreSQL, MySQL, MongoDB, Redis, проектирование и оптимизация' },
                devops: { title: 'DevOps и облака', text: 'Docker, Jenkins, AWS, CI/CD-пайплайны' },
                architecture: { title: 'Архитектура', text: 'Микросервисы, Domain-Driven Design, REST API, проектирование систем' },
                quality: { title: 'Качество и тестирование', text: 'JUnit, Mockito, интеграционные тесты, TDD' }
            },
            projects: {
                kicker: '03 · Избранное',
                title: 'Проекты',
                subtitle: 'Личные проекты, где весь стек мой — от схемы БД до интерфейса',
                eyebrow: 'Full-stack · В продакшене',
                name: 'ababawa — мессенджер и видеозвонки',
                description:
                    'Личные и групповые чаты с presence, индикатором набора и видеозвонками по WebRTC. Один контракт REST/WebSocket обслуживают Java-бэкенд, React-клиент и нативное Android-приложение — с JWT-авторизацией, rate limiting и push через FCM.',
                live: 'Демо',
                source: 'Исходники на GitHub',
                apk: 'Скачать APK',
                apkAria: 'Скачать APK Ababawa для Android',
                previewAlt: 'Экран входа в мессенджер ababawa',
                openDemo: 'Открыть демо ababawa'
            },
            hobbies: {
                kicker: '04 · Вне экрана',
                title: 'Вне кода',
                subtitle: 'Когда я не пишу софт, я ищу приключения',
                surfing: { title: 'Сёрфинг', text: 'Ловлю волны и силу океана', alt: 'Сёрфер на волне' },
                snowboarding: { title: 'Сноубординг', text: 'Режу целину на горных вершинах', alt: 'Сноубордист в целине' },
                travel: { title: 'Путешествия', text: 'Новые культуры и захватывающие пейзажи', alt: 'Горный пейзаж на закате' }
            },
            contact: {
                kicker: '05 · Контакт',
                title: 'Связаться со мной',
                subtitle: 'По поводу проекта, сотрудничества или просто поговорить о Java и экстремальном спорте',
                emailLabel: 'Почта',
                emailHint: 'Самый прямой способ написать',
                elsewhere: 'Ещё'
            },
            footer: 'Сделано с вниманием к деталям.'
        },

        it: {
            meta: {
                title: 'tssv85 | Senior Java Developer',
                description: 'tssv85 — Senior Java Developer. Appassionato di sport estremi e viaggi.',
                ogTitle: 'tssv85 — Senior Java Developer',
                ogDescription:
                    'Senior Java Developer: di giorno soluzioni enterprise robuste, nel fine settimana onde e neve fresca.',
                ogImageAlt: 'Cime di montagna al tramonto'
            },
            skip: 'Vai al contenuto',
            nav: {
                home: 'Home',
                about: 'Chi sono',
                skills: 'Competenze',
                projects: 'Progetti',
                hobbies: 'Hobby',
                contact: 'Contatti',
                menuOpen: 'Apri menu',
                menuClose: 'Chiudi menu',
                language: 'Lingua'
            },
            hero: {
                greeting: 'Ciao, sono',
                role: 'Senior Java Developer',
                desc1: 'Di giorno costruisco soluzioni enterprise robuste,',
                desc2: 'nel fine settimana inseguo onde e neve fresca.',
                learnMore: 'Scopri di più',
                getInTouch: 'Contattami'
            },
            about: {
                kicker: '01 · Profilo',
                title: 'Chi sono',
                factWork: 'Lavoro',
                factWorkValue: 'Java enterprise, Spring, system design',
                factOff: 'Fuori orario',
                factOffValue: 'Surf, snowboard, viaggi',
                factLive: 'In produzione',
                p1: 'Come <strong>Senior Java Developer</strong> mi occupo di applicazioni enterprise scalabili e ad alte prestazioni. Con anni di esperienza nell\'ecosistema Java, porto in ogni progetto rigore tecnico e visione architetturale.',
                p2: 'Oltre al codice, mi muove la passione per l\'avventura. Che sia cavalcare le onde con la tavola da surf o tracciare curve nella neve fresca in montagna, accetto le sfide e supero i limiti — nella vita professionale e personale.',
                p3: 'Credo nel codice pulito, nell\'apprendimento continuo e nel piacere di risolvere problemi complessi. Il mio approccio unisce precisione tecnica e creatività.'
            },
            skills: {
                kicker: '02 · Stack',
                title: 'Competenze tecniche',
                core: { title: 'Core Java', text: 'Sviluppo Java avanzato, multithreading, programmazione concorrente e ottimizzazione della JVM' },
                spring: { title: 'Spring Framework', text: 'Spring Boot, Spring Security, architettura a microservizi' },
                db: { title: 'Basi di dati', text: 'PostgreSQL, MySQL, MongoDB, Redis, progettazione e ottimizzazione' },
                devops: { title: 'DevOps e cloud', text: 'Docker, Jenkins, AWS, pipeline CI/CD' },
                architecture: { title: 'Architettura', text: 'Microservizi, Domain-Driven Design, API REST, system design' },
                quality: { title: 'Qualità e testing', text: 'JUnit, Mockito, test di integrazione, test-driven development' }
            },
            projects: {
                kicker: '03 · Selezione',
                title: 'Progetti',
                subtitle: 'Progetti personali in cui seguo tutto lo stack — dallo schema del database all\'interfaccia',
                eyebrow: 'Full-stack · In produzione',
                name: 'ababawa — messenger e videochiamate',
                description:
                    'Chat uno-a-uno e di gruppo con presence, indicatore di digitazione e chiamate WebRTC. Un unico contratto REST/WebSocket è servito dal backend Java, dal client web React e dall\'app Android nativa — con autenticazione JWT, rate limiting e push FCM.',
                live: 'Demo live',
                source: 'Sorgenti su GitHub',
                apk: 'Scarica APK',
                apkAria: 'Scarica l\'APK Android di Ababawa',
                previewAlt: 'Schermata di accesso di ababawa',
                openDemo: 'Apri la demo di ababawa'
            },
            hobbies: {
                kicker: '04 · Fuori',
                title: 'Oltre il codice',
                subtitle: 'Quando non sviluppo software, cerco l\'avventura',
                surfing: { title: 'Surf', text: 'Cavalcare le onde, abbracciare la forza dell\'oceano', alt: 'Surfer che cavalca un\'onda' },
                snowboarding: { title: 'Snowboard', text: 'Curve nella neve fresca sulle cime', alt: 'Snowboarder nella neve fresca' },
                travel: { title: 'Viaggi', text: 'Esplorare nuove culture e paesaggi mozzafiato', alt: 'Paesaggio di montagna al tramonto' }
            },
            contact: {
                kicker: '05 · Contatto',
                title: 'Restiamo in contatto',
                subtitle: 'Per un progetto, una collaborazione o solo per parlare di Java e sport estremi',
                emailLabel: 'Email',
                emailHint: 'Il modo più diretto per scrivermi',
                elsewhere: 'Altrove'
            },
            footer: 'Creato con passione e precisione.'
        }
    };

    const getPath = (obj, path) =>
        path.split('.').reduce((acc, key) => (acc && typeof acc === 'object' ? acc[key] : undefined), obj);

    const normalize = (value) => String(value || '').toLowerCase().split('-')[0];

    const isSupported = (code) => SUPPORTED.includes(code);

    const fromQuery = () => {
        try {
            const value = new URLSearchParams(window.location.search).get('lang');
            const code = normalize(value);
            return isSupported(code) ? code : null;
        } catch (error) {
            return null;
        }
    };

    const fromStorage = () => {
        try {
            const code = normalize(window.localStorage.getItem(STORAGE_KEY));
            return isSupported(code) ? code : null;
        } catch (error) {
            return null;
        }
    };

    const fromBrowser = () => {
        const prefs = Array.isArray(navigator.languages) && navigator.languages.length
            ? navigator.languages
            : [navigator.language];

        for (const pref of prefs) {
            const code = normalize(pref);
            if (isSupported(code)) return code;
        }

        return DEFAULT_LANG;
    };

    const detectLanguage = () => fromQuery() || fromStorage() || fromBrowser();

    let currentLang = detectLanguage();

    const translate = (key) => {
        const value = getPath(translations[currentLang], key);
        if (value !== undefined) return value;

        const fallback = getPath(translations[DEFAULT_LANG], key);
        return fallback !== undefined ? fallback : null;
    };

    const applyText = (root) => {
        root.querySelectorAll('[data-i18n]').forEach((el) => {
            const value = translate(el.getAttribute('data-i18n'));
            if (typeof value === 'string') el.textContent = value;
        });

        root.querySelectorAll('[data-i18n-html]').forEach((el) => {
            const value = translate(el.getAttribute('data-i18n-html'));
            if (typeof value === 'string') el.innerHTML = value;
        });

        root.querySelectorAll('[data-i18n-alt]').forEach((el) => {
            const value = translate(el.getAttribute('data-i18n-alt'));
            if (typeof value === 'string') el.setAttribute('alt', value);
        });

        root.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
            const value = translate(el.getAttribute('data-i18n-aria-label'));
            if (typeof value === 'string') el.setAttribute('aria-label', value);
        });

        root.querySelectorAll('[data-i18n-content]').forEach((el) => {
            const value = translate(el.getAttribute('data-i18n-content'));
            if (typeof value === 'string') el.setAttribute('content', value);
        });

        const title = translate('meta.title');
        if (typeof title === 'string') document.title = title;
    };

    const updateSwitcher = (root) => {
        root.querySelectorAll('[data-lang]').forEach((button) => {
            const isActive = button.getAttribute('data-lang') === currentLang;
            button.setAttribute('aria-pressed', String(isActive));
            button.classList.toggle('is-active', isActive);
        });
    };

    const updateUrl = (lang) => {
        try {
            const url = new URL(window.location.href);
            url.searchParams.set('lang', lang);
            window.history.replaceState(null, '', url);
        } catch (error) {
            /* file:// или запрет history — не критично */
        }
    };

    const apply = (lang, options = {}) => {
        const next = isSupported(lang) ? lang : DEFAULT_LANG;
        const changed = next !== currentLang;
        currentLang = next;

        // Английский по умолчанию — американский вариант
        document.documentElement.lang = next === 'en' ? 'en-US' : next;

        applyText(document);
        updateSwitcher(document);

        if (options.updateUrl !== false) updateUrl(next);

        if (options.persist !== false) {
            try {
                window.localStorage.setItem(STORAGE_KEY, next);
            } catch (error) {
                /* приватный режим — просто не запоминаем */
            }
        }

        if (changed || options.force) {
            document.dispatchEvent(new CustomEvent('languagechange', { detail: { lang: next } }));
        }
    };

    const switchTo = (lang) => apply(lang);

    // Публичный API: им пользуется script.js для aria-label меню
    window.i18n = {
        get lang() {
            return currentLang;
        },
        t: translate,
        apply: switchTo,
        languages: SUPPORTED.slice(),
        labels: { ...LANG_LABELS }
    };

    const init = () => {
        document.querySelectorAll('[data-lang]').forEach((button) => {
            button.addEventListener('click', () => switchTo(button.getAttribute('data-lang')));
        });

        apply(currentLang, { force: true, updateUrl: false, persist: false });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
