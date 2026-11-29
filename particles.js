// ===========================
// tssv85 — particles.js
// ===========================
// Интерактивное облако частиц (по мотивам Interactive Particle Ring на
// antigravity.google). Точки заполняют эллиптическую область своего блока,
// медленно вращаются (внутренние быстрее — дифференциальное вращение),
// курсор притягивает их к себе, пружина возвращает на место.
//
// Подключение — к любому блоку с position: relative:
//   <div class="project-card">
//       <canvas data-particles aria-hidden="true"></canvas> …
// Модуль сам находит все такие canvas и берёт размер области у родителя,
// поэтому полей на странице может быть сколько угодно.
// prefers-reduced-motion → один статичный кадр без анимации.
// ===========================

(() => {
    'use strict';

    const canvases = Array.from(document.querySelectorAll('canvas[data-particles]'));
    if (!canvases.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const TAU = Math.PI * 2;

    // Поле: полуоси эллипса как доля размеров блока + плотность точек
    const FIELD = {
        rx: 0.47,
        ry: 0.44,
        area: 3400, // сколько css-px² приходится на одну точку
        min: 90,    // не меньше этого даже в маленьком блоке
        max: 420    // и не больше — иначе на 4K будет лишняя нагрузка
    };

    const PULL_RADIUS = 1024; // максимальный радиус влияния курсора, css-px
    const PULL_FORCE = 2.2;   // пиковое ускорение притяжения (нормируется ниже)
    const PULL_CORE = 80;     // «размягчение» у самого курсора: ближе него сила падает
    const PULL_DECAY = 2;     // показатель закона: 2 — 1/r² (Ньютон), 1 — 1/r
    const SPRING = 0.045;     // жёсткость возврата на место
    const FRICTION = 0.9;     // затухание скорости
    const MAX_SPEED = 7;      // предел скорости, px за кадр — иначе точки проскакивают курсор

    let clock = 0;
    let rafId = 0;
    let lastFrame = 0;

    const fields = [];

    // ===========================
    // ОДНО ПОЛЕ
    // ===========================

    const createField = (canvas) => {
        const host = canvas.parentElement;
        const ctx = canvas.getContext('2d');
        if (!host || !ctx) return null;

        const pointer = { x: 0, y: 0, active: false };

        let particles = [];
        let width = 0;
        let height = 0;
        let centerX = 0;
        let centerY = 0;
        let fieldRX = 0;
        let fieldRY = 0;
        let pullRadius = PULL_RADIUS;
        let pullCore = PULL_CORE;
        let pullGain = 0;
        let glowRadius = PULL_CORE * 5;

        // Закон притяжения, как в физике: сила убывает с расстоянием
        // (при PULL_DECAY = 2 — ньютоновское 1/r²). Ровно в нуле 1/r² даёт
        // бесконечность, поэтому ядро «размягчено» на pullCore (Plummer):
        //   F = G · r / (r² + core²)^((decay+1)/2)
        // — максимум силы приходится на r ≈ core, в центре сила равна нулю.
        const pullShape = (r) => {
            const soft = r * r + pullCore * pullCore;
            return r / Math.pow(soft, (PULL_DECAY + 1) / 2);
        };

        // Плавный обрез на границе радиуса влияния, чтобы сила не обрывалась
        // скачком там, где частица входит в зону/выходит из неё
        const pullWindow = (r) => {
            const t = r / pullRadius;
            const t2 = t * t;
            return Math.max(0, 1 - t2 * t2);
        };

        const resize = () => {
            const rect = host.getBoundingClientRect();
            width = Math.max(1, Math.round(rect.width));
            height = Math.max(1, Math.round(rect.height));

            // Плотнее 2x не нужно: точки мелкие, разница не видна, а памяти в 4 раза меньше
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            centerX = width / 2;
            centerY = height / 2;
            fieldRX = width * FIELD.rx;
            fieldRY = height * FIELD.ry;

            // Радиус влияния: весь блок, но не больше PULL_RADIUS. Жёстко
            // ограничивать его не нужно — закон 1/r² сам гасит силу вдали.
            pullRadius = Math.min(PULL_RADIUS, Math.max(width, height));
            pullCore = Math.min(PULL_CORE, pullRadius * 0.5);
            glowRadius = Math.min(pullRadius, pullCore * 5);

            // Нормируем закон так, чтобы PULL_FORCE был именно пиковым
            // ускорением: иначе коэффициент при 1/r² вблизи курсора давал бы
            // силу на порядки больше, чем при линейном затухании
            let peak = 0;
            for (let i = 1; i <= 128; i++) {
                const r = (pullRadius * i) / 128;
                const value = pullShape(r) * pullWindow(r);
                if (value > peak) peak = value;
            }
            pullGain = peak > 0 ? PULL_FORCE / peak : 0;
        };

        // Текущая «якорная» точка: эллипс + лёгкое дыхание по радиусу
        const anchorOf = (p) => {
            const breathe = 1 + Math.sin(clock * p.wobbleSpeed + p.phase) * p.wobbleAmp;
            const spread = p.t * breathe;
            return {
                x: centerX + Math.cos(p.angle) * fieldRX * spread,
                y: centerY + Math.sin(p.angle) * fieldRY * spread
            };
        };

        const snap = () => {
            particles.forEach((p) => {
                const anchor = anchorOf(p);
                p.x = anchor.x;
                p.y = anchor.y;
                p.vx = 0;
                p.vy = 0;
                p.glow = 0;
            });
        };

        const build = () => {
            resize();

            const count = Math.round(
                Math.min(FIELD.max, Math.max(FIELD.min, (width * height) / FIELD.area))
            );

            particles = [];

            for (let i = 0; i < count; i++) {
                // t — доля от полуоси: 0 в центре, 1 по краю.
                // Степень > 0.5 делает поле плотнее к центру, а не «бубликом».
                const t = Math.pow(Math.random(), 0.85);

                particles.push({
                    angle: Math.random() * TAU,
                    t,
                    // Внутренние точки обходят центр быстрее — как в галактике
                    speed: 0.06 / (0.45 + t),
                    size: 0.4 + Math.pow(Math.random(), 2) * 1.2,
                    // К краю точки тусклее, поэтому поле растворяется, а не обрывается
                    alpha: (0.12 + Math.random() * 0.28) * (0.5 + 0.5 * (1 - t)),
                    phase: Math.random() * TAU,
                    wobbleSpeed: 0.3 + Math.random() * 0.55,
                    wobbleAmp: 0.314 + Math.random() * 0.112,
                    x: 0,
                    y: 0,
                    vx: 0,
                    vy: 0,
                    glow: 0
                });
            }

            snap();
        };

        // ===========================
        // ФИЗИКА
        // ===========================

        const update = (dtSec, step) => {
            const pullRadiusSq = pullRadius * pullRadius;
            const spring = SPRING * step;
            const drag = Math.pow(FRICTION, step);
            const glowEase = Math.min(1, 0.14 * step);

            particles.forEach((p) => {
                p.angle += p.speed * dtSec;
                if (p.angle > TAU) p.angle -= TAU;
                else if (p.angle < -TAU) p.angle += TAU;

                const anchor = anchorOf(p);
                let target = 0;

                if (pointer.active) {
                    // Подсветку считаем по своей, более короткой дистанции:
                    // сила падает быстро, а свечение должно оставаться заметным
                    const anchorDx = anchor.x - pointer.x;
                    const anchorDy = anchor.y - pointer.y;
                    const anchorDist = Math.sqrt(anchorDx * anchorDx + anchorDy * anchorDy);
                    target = Math.max(0, 1 - anchorDist / glowRadius);

                    const dx = pointer.x - p.x;
                    const dy = pointer.y - p.y;
                    const distSq = dx * dx + dy * dy;

                    if (distSq < pullRadiusSq) {
                        const dist = Math.sqrt(distSq);
                        target = Math.max(target, 1 - dist / glowRadius);

                        if (dist > 0.5) {
                            // Сила по закону физики: 1/r² от расстояния,
                            // с размягчением у самого курсора
                            const force = pullGain * pullShape(dist) * pullWindow(dist) * step;
                            p.vx += (dx / dist) * force;
                            p.vy += (dy / dist) * force;
                        }
                    }
                }

                p.vx += (anchor.x - p.x) * spring;
                p.vy += (anchor.y - p.y) * spring;
                p.vx *= drag;
                p.vy *= drag;

                // Ограничение скорости: иначе близкие точки пролетают сквозь курсор
                const speedSq = p.vx * p.vx + p.vy * p.vy;
                if (speedSq > MAX_SPEED * MAX_SPEED) {
                    const scale = MAX_SPEED / Math.sqrt(speedSq);
                    p.vx *= scale;
                    p.vy *= scale;
                }

                p.x += p.vx * step;
                p.y += p.vy * step;
                p.glow += (target - p.glow) * glowEase;
            });
        };

        // ===========================
        // РИСОВАНИЕ
        // ===========================

        const draw = () => {
            ctx.clearRect(0, 0, width, height);

            ctx.fillStyle = '#ffffff';
            particles.forEach((p) => {
                const size = p.size * (1 + p.glow * 0.1);
                ctx.globalAlpha = Math.min(0.92, p.alpha + p.glow * 0.5);
                ctx.beginPath();
                ctx.arc(p.x, p.y, size, 0, TAU);
                ctx.fill();
            });

            ctx.globalAlpha = 1;
        };

        // ===========================
        // КУРСОР
        // ===========================

        const setPointer = (event) => {
            const rect = host.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            pointer.x = event.clientX - rect.left;
            pointer.y = event.clientY - rect.top;
            pointer.active = true;
        };

        const clearPointer = () => {
            pointer.active = false;
        };

        const onPointerMove = (event) => {
            if (reduceMotion.matches) return;
            // На тач-экране «наведение» — это палец на экране
            if (event.pointerType === 'touch' && event.pressure === 0 && event.buttons === 0) return;
            setPointer(event);
        };

        const onPointerDown = (event) => {
            if (reduceMotion.matches) return;
            if (event.pointerType === 'touch') setPointer(event);
        };

        host.addEventListener('pointermove', onPointerMove, { passive: true });
        host.addEventListener('pointerdown', onPointerDown, { passive: true });
        host.addEventListener('pointerleave', clearPointer);
        host.addEventListener('pointerup', clearPointer);
        host.addEventListener('pointercancel', clearPointer);

        build();

        return {
            visible: false,
            build,
            update,
            draw,
            // Статичный кадр: для reduced-motion и до первого кадра цикла
            renderStill() {
                clock = 0;
                snap();
                draw();
            }
        };
    };

    // ===========================
    // ПОДКЛЮЧЕНИЕ ПОЛЕЙ
    // ===========================

    const entries = [];

    canvases.forEach((canvas) => {
        const field = createField(canvas);
        if (!field) return;
        entries.push({ host: canvas.parentElement, field });
        fields.push(field);
    });

    if (!fields.length) return;

    // ===========================
    // ОБЩИЙ ЦИКЛ НА ВСЕ ПОЛЯ
    // ===========================

    const anyVisible = () => fields.some((field) => field.visible && !document.hidden);

    const frame = (now) => {
        rafId = requestAnimationFrame(frame);

        const delta = Math.min(64, now - lastFrame);
        lastFrame = now;

        // step = «сколько кадров 60 fps прошло»: при 120 Гц физика не ускоряется
        const step = Math.min(2.5, Math.max(0.4, delta / 16.667));
        const dtSec = delta / 1000;
        clock += dtSec;

        for (const field of fields) {
            if (!field.visible) continue;
            field.update(dtSec, step);
            field.draw();
        }
    };

    const startLoop = () => {
        if (rafId || !anyVisible()) return;
        lastFrame = performance.now();
        rafId = requestAnimationFrame(frame);
    };

    const stopLoop = () => {
        if (!rafId) return;
        cancelAnimationFrame(rafId);
        rafId = 0;
    };

    const sync = () => {
        stopLoop();

        if (reduceMotion.matches) {
            fields.forEach((field) => field.renderStill());
            return;
        }

        startLoop();
    };

    // ===========================
    // РЕАКЦИЯ НА ОКРУЖЕНИЕ
    // ===========================

    let resizeTimer = 0;
    const scheduleRebuild = () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            fields.forEach((field) => field.build());
            if (reduceMotion.matches) fields.forEach((field) => field.renderStill());
        }, 140);
    };

    entries.forEach(({ host, field }) => {
        if ('ResizeObserver' in window) {
            new ResizeObserver(scheduleRebuild).observe(host);
        }

        // Анимируем только те поля, что реально видны на экране
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(
                (records) => {
                    field.visible = records[0].isIntersecting;
                    if (field.visible) sync();
                    else if (!fields.some((f) => f.visible)) stopLoop();
                },
                { threshold: 0 }
            ).observe(host);
        } else {
            field.visible = true;
        }
    });

    if (!('ResizeObserver' in window)) {
        window.addEventListener('resize', scheduleRebuild);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopLoop();
        else sync();
    });

    reduceMotion.addEventListener('change', sync);

    // Первый кадр рисуем сразу, не дожидаясь IntersectionObserver:
    // дальше видимостью и циклом управляет он
    fields.forEach((field) => field.renderStill());
    sync();
})();
