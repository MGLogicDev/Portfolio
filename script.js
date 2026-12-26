(() => {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const THEME_STORAGE_KEY = 'mglogic-theme';

    const getStoredTheme = () => {
        try {
            const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
            return saved === 'light' || saved === 'dark' ? saved : null;
        } catch {
            return null;
        }
    };

    const getPreferredTheme = () => {
        const stored = getStoredTheme();
        if (stored) return stored;
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
            ? 'light'
            : 'dark';
    };

    const applyTheme = (theme) => {
        const resolved = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', resolved);
        const toggleBtn = document.getElementById('themeToggle');
        if (toggleBtn) {
            const isLight = resolved === 'light';
            const label = isLight ? 'Switch to dark mode' : 'Switch to light mode';
            toggleBtn.setAttribute('aria-label', label);
            toggleBtn.setAttribute('title', label);
            toggleBtn.setAttribute('aria-pressed', String(isLight));
        }
    };

    // Apply initial theme immediately before DOMContentLoaded to minimize theme flash
    applyTheme(getPreferredTheme());

    const initThemeToggle = () => {
        const toggleBtn = document.getElementById('themeToggle');
        applyTheme(document.documentElement.getAttribute('data-theme') || getPreferredTheme());

        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
                const next = current === 'light' ? 'dark' : 'light';
                applyTheme(next);
                try {
                    window.localStorage.setItem(THEME_STORAGE_KEY, next);
                } catch {
                    // Ignore storage errors in restricted contexts
                }
            });
        }

        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
            const handleSystemChange = (e) => {
                if (getStoredTheme()) return;
                applyTheme(e.matches ? 'light' : 'dark');
            };
            if (typeof mediaQuery.addEventListener === 'function') {
                mediaQuery.addEventListener('change', handleSystemChange);
            }
        }
    };

    // Shared damped harmonic spring solver (GPU transform-only animations)
    const animateSpring = ({
        from,
        to,
        stiffness = 500,
        damping = 25,
        mass = 0.8,
        onUpdate,
        onComplete
    }) => {
        let value = from;
        let velocity = 0;
        let lastTime = performance.now();
        let rafId = 0;

        const step = (now) => {
            const dt = Math.min((now - lastTime) / 1000, 0.032);
            lastTime = now;

            const displacement = value - to;
            const springForce = -stiffness * displacement;
            const dampingForce = -damping * velocity;
            const acceleration = (springForce + dampingForce) / mass;

            velocity += acceleration * dt;
            value += velocity * dt;

            if (Math.abs(velocity) < 0.002 && Math.abs(to - value) < 0.001) {
                onUpdate(to);
                if (onComplete) onComplete();
                return;
            }

            onUpdate(value);
            rafId = window.requestAnimationFrame(step);
        };

        rafId = window.requestAnimationFrame(step);
        return () => window.cancelAnimationFrame(rafId);
    };

    // Subtle Architectural Drafting Grid Canvas (replaces generic floating particle web)
    const initSpatialCanvas = (prefersReducedMotion) => {
        const canvas = document.getElementById('spatialCanvas');
        if (!canvas || prefersReducedMotion) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = 0;
        let height = 0;
        let dpr = 1;
        let rafId = 0;
        let dirty = true;

        const pointer = { x: -9999, y: -9999, active: false };
        const GRID_STEP = 44;

        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            dirty = true;
        };

        const render = () => {
            rafId = 0;
            if (!dirty) return;
            dirty = false;
            ctx.clearRect(0, 0, width, height);

            const isLight = document.documentElement.getAttribute('data-theme') === 'light';
            const baseDot = isLight ? 'rgba(20, 20, 18, 0.11)' : 'rgba(243, 241, 234, 0.09)';
            const accentRgb = isLight ? '200, 66, 27' : '232, 93, 53';

            for (let x = GRID_STEP / 2; x < width; x += GRID_STEP) {
                for (let y = GRID_STEP / 2; y < height; y += GRID_STEP) {
                    let radius = 0.85;
                    let fill = baseDot;

                    if (pointer.active) {
                        const dist = Math.hypot(pointer.x - x, pointer.y - y);
                        if (dist < 140) {
                            const t = 1 - dist / 140;
                            radius = 0.85 + t * 1.15;
                            fill = `rgba(${accentRgb}, ${(0.14 + t * 0.42).toFixed(3)})`;
                        }
                    }

                    ctx.fillStyle = fill;
                    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
                }
            }
        };

        const scheduleRender = () => {
            dirty = true;
            if (!rafId) {
                rafId = window.requestAnimationFrame(render);
            }
        };

        resize();
        scheduleRender();

        window.addEventListener('resize', () => {
            resize();
            scheduleRender();
        }, { passive: true });

        window.addEventListener('pointermove', (e) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
            pointer.active = true;
            scheduleRender();
        }, { passive: true });

        window.addEventListener('pointerleave', () => {
            pointer.active = false;
            scheduleRender();
        });

        const observer = new MutationObserver(scheduleRender);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    };

    // Magnetic CTA Attraction (subtle ±6px cursor pull with spring release)
    const initMagneticButtons = (prefersReducedMotion) => {
        if (prefersReducedMotion) return;
        const buttons = document.querySelectorAll('[data-magnetic]');
        buttons.forEach((btn) => {
            let cancelReturn = null;
            let offsetX = 0;
            let offsetY = 0;

            btn.addEventListener('pointermove', (e) => {
                if (e.buttons > 0) return;
                if (cancelReturn) cancelReturn();
                const rect = btn.getBoundingClientRect();
                const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
                offsetX = nx * 6;
                offsetY = ny * 5;
                btn.style.transform = `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0)`;
            });

            btn.addEventListener('pointerleave', () => {
                if (Math.abs(offsetX) < 0.2 && Math.abs(offsetY) < 0.2) return;
                const startX = offsetX;
                const startY = offsetY;
                offsetX = 0;
                offsetY = 0;
                cancelReturn = animateSpring({
                    from: 1,
                    to: 0,
                    stiffness: 420,
                    damping: 26,
                    mass: 0.8,
                    onUpdate: (t) => {
                        btn.style.transform = `translate3d(${(startX * t).toFixed(2)}px, ${(startY * t).toFixed(2)}px, 0)`;
                    },
                    onComplete: () => {
                        btn.style.transform = '';
                    }
                });
            });
        });
    };

    // Subtle Portrait Depth Parallax
    const initPortraitParallax = (prefersReducedMotion) => {
        if (prefersReducedMotion) return;
        const frame = document.getElementById('profileFrame');
        if (!frame) return;

        frame.addEventListener('pointermove', (e) => {
            const rect = frame.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            frame.style.transform = `perspective(700px) rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg) translate3d(${(nx * 4).toFixed(1)}px, ${(ny * 4).toFixed(1)}px, 0)`;
        });

        frame.addEventListener('pointerleave', () => {
            frame.style.transform = '';
        });
    };

    // Interactive Project Discipline Filter (FLIP animation + live RollingNumber update)
    const initProjectFilters = (rollingCounters, prefersReducedMotion) => {
        const filterBtns = document.querySelectorAll('.filter-btn');
        const grid = document.getElementById('projectsGrid');
        const countEl = document.getElementById('projectCountNumber');
        if (!filterBtns.length || !grid) return;

        const countInstance = rollingCounters.find((c) => c.el === countEl);

        filterBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter || 'all';
                filterBtns.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle('is-active', active);
                    b.setAttribute('aria-selected', String(active));
                });

                const cards = Array.from(grid.querySelectorAll('.project-card'));
                const firstRects = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));

                let visibleCount = 0;
                cards.forEach((card) => {
                    const cat = card.dataset.category || 'game';
                    const show = filter === 'all' || cat === filter;
                    card.classList.toggle('is-filtered-out', !show);
                    if (show) {
                        visibleCount += 1;
                        card.classList.add('active');
                    }
                });

                if (countInstance) {
                    countInstance.setValue(visibleCount);
                } else if (countEl) {
                    countEl.textContent = String(visibleCount);
                }

                if (prefersReducedMotion) return;

                cards.forEach((card) => {
                    if (card.classList.contains('is-filtered-out')) return;
                    const first = firstRects.get(card);
                    const last = card.getBoundingClientRect();
                    if (!first || first.width === 0) {
                        card.style.opacity = '0';
                        card.style.transform = 'translate3d(0, 12px, 0)';
                        window.requestAnimationFrame(() => {
                            card.style.transition = 'opacity 350ms cubic-bezier(0.16, 1, 0.3, 1), transform 350ms cubic-bezier(0.16, 1, 0.3, 1)';
                            card.style.opacity = '1';
                            card.style.transform = 'translate3d(0, 0, 0)';
                        });
                        card.addEventListener('transitionend', () => {
                            card.style.transition = '';
                            card.style.opacity = '';
                            card.style.transform = '';
                        }, { once: true });
                        return;
                    }

                    const dx = first.left - last.left;
                    const dy = first.top - last.top;
                    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

                    card.style.transition = 'none';
                    card.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
                    window.requestAnimationFrame(() => {
                        card.style.transition = 'transform 350ms cubic-bezier(0.16, 1, 0.3, 1)';
                        card.style.transform = 'translate3d(0, 0, 0)';
                    });
                    card.addEventListener('transitionend', () => {
                        card.style.transition = '';
                        card.style.transform = '';
                    }, { once: true });
                });
            });
        });
    };

    // Cursor-Tracked Specular Lighting & Subtle 3D Micro-Tilt on Project Cards
    const initCardSpecular = (prefersReducedMotion) => {
        if (prefersReducedMotion) return;
        const cards = document.querySelectorAll('.project-card');
        cards.forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                if (card.classList.contains('is-dragging')) return;
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--mx', `${x.toFixed(1)}px`);
                card.style.setProperty('--my', `${y.toFixed(1)}px`);

                const rx = ((y / rect.height) - 0.5) * -3.2;
                const ry = ((x / rect.width) - 0.5) * 3.2;
                card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
            });

            card.addEventListener('pointerleave', () => {
                if (card.classList.contains('is-dragging')) return;
                card.style.transform = '';
            });
        });
    };

    // 1. Tactile Button Press ("Squish & Spring": 0.95 on down, spring back on release)
    const initTactileButtons = (prefersReducedMotion) => {
        if (prefersReducedMotion) return;

        const targets = document.querySelectorAll('[data-tactile], .menu-toggle');
        targets.forEach((el) => {
            let cancelSpring = null;
            let pressed = false;

            const pressDown = () => {
                if (cancelSpring) cancelSpring();
                pressed = true;
                el.style.transform = 'scale(0.95)';
            };

            const release = () => {
                if (!pressed) return;
                pressed = false;
                if (cancelSpring) cancelSpring();
                cancelSpring = animateSpring({
                    from: 0.95,
                    to: 1,
                    stiffness: 500,
                    damping: 25,
                    mass: 0.8,
                    onUpdate: (s) => {
                        el.style.transform = `scale(${s.toFixed(4)})`;
                    },
                    onComplete: () => {
                        el.style.transform = '';
                    }
                });
            };

            el.addEventListener('pointerdown', pressDown);
            el.addEventListener('pointerup', release);
            el.addEventListener('pointercancel', release);
            el.addEventListener('pointerleave', release);
        });
    };

    // 2. Pull-to-Refresh with 0.35 Physical Resistance & Spring Snap-Back
    const initPullToRefresh = (prefersReducedMotion, onRefresh) => {
        const mainEl = document.getElementById('main-content');
        const indicator = document.getElementById('ptrIndicator');
        const label = indicator?.querySelector('.ptr-label');
        const icon = indicator?.querySelector('.ptr-icon');
        if (!mainEl || !indicator || !label || !icon) return;

        const RESISTANCE = 0.35;
        const THRESHOLD = 56;
        const MAX_PULL = 92;

        let startY = 0;
        let currentDisplacement = 0;
        let pulling = false;
        let refreshing = false;
        let cancelSnap = null;

        const renderPull = (y) => {
            mainEl.style.transform = y > 0.1 ? `translate3d(0, ${y.toFixed(2)}px, 0)` : '';
            const progress = Math.min(y / THRESHOLD, 1);
            indicator.style.opacity = String(progress.toFixed(3));
            indicator.style.transform = `translate3d(-50%, ${(-16 + y * 0.45).toFixed(2)}px, 0)`;
            if (!refreshing) {
                icon.style.transform = `rotate(${(progress * 180).toFixed(1)}deg)`;
            }
        };

        const snapBack = (fromY) => {
            if (cancelSnap) cancelSnap();
            if (prefersReducedMotion || fromY <= 0.5) {
                renderPull(0);
                indicator.classList.remove('is-ready', 'is-refreshing');
                label.textContent = 'Pull to refresh';
                return;
            }
            cancelSnap = animateSpring({
                from: fromY,
                to: 0,
                stiffness: 420,
                damping: 28,
                mass: 0.9,
                onUpdate: renderPull,
                onComplete: () => {
                    renderPull(0);
                    indicator.classList.remove('is-ready', 'is-refreshing');
                    label.textContent = 'Pull to refresh';
                    icon.style.transform = '';
                }
            });
        };

        window.addEventListener(
            'touchstart',
            (e) => {
                if (refreshing || window.scrollY > 0 || e.touches.length !== 1) return;
                if (e.target.closest('.drag-handle, input, textarea, button')) return;
                startY = e.touches[0].clientY;
                pulling = true;
                currentDisplacement = 0;
                if (cancelSnap) cancelSnap();
            },
            { passive: true }
        );

        window.addEventListener(
            'touchmove',
            (e) => {
                if (!pulling || refreshing) return;
                const rawDelta = e.touches[0].clientY - startY;
                if (rawDelta <= 0 || window.scrollY > 0) {
                    if (currentDisplacement > 0) {
                        currentDisplacement = 0;
                        renderPull(0);
                    }
                    return;
                }
                currentDisplacement = Math.min(rawDelta * RESISTANCE, MAX_PULL);
                const ready = currentDisplacement >= THRESHOLD;
                indicator.classList.toggle('is-ready', ready);
                label.textContent = ready ? 'Release to refresh' : 'Pull to refresh';
                renderPull(currentDisplacement);
            },
            { passive: true }
        );

        const endPull = () => {
            if (!pulling) return;
            pulling = false;
            const displaced = currentDisplacement;
            currentDisplacement = 0;

            if (displaced >= THRESHOLD && !refreshing) {
                refreshing = true;
                indicator.classList.remove('is-ready');
                indicator.classList.add('is-refreshing');
                label.textContent = 'Refreshing…';
                icon.style.transform = '';
                if (onRefresh) onRefresh();

                setTimeout(() => {
                    refreshing = false;
                    snapBack(displaced);
                }, 600);
            } else {
                snapBack(displaced);
            }
        };

        window.addEventListener('touchend', endPull, { passive: true });
        window.addEventListener('touchcancel', endPull, { passive: true });
    };

    // 3. Reusable RollingNumber Controller (vertical per-digit reels with stagger)
    class RollingNumber {
        constructor(el, prefersReducedMotion) {
            this.el = el;
            this.prefersReducedMotion = prefersReducedMotion;
            this.targetValue = String(el.dataset.rollingNumber ?? el.textContent ?? '0').trim();
            this.reels = [];
            this.hasAnimated = false;
            this.build();
        }

        build() {
            this.el.classList.add('rolling-number');
            this.el.setAttribute('aria-label', this.targetValue);
            this.el.replaceChildren();
            this.reels = [];

            const chars = this.targetValue.split('');
            chars.forEach((ch, idx) => {
                if (!/\d/.test(ch)) {
                    const literal = document.createElement('span');
                    literal.textContent = ch;
                    literal.setAttribute('aria-hidden', 'true');
                    this.el.appendChild(literal);
                    return;
                }

                const digitWrap = document.createElement('span');
                digitWrap.className = 'rolling-digit';
                digitWrap.setAttribute('aria-hidden', 'true');

                const reel = document.createElement('span');
                reel.className = 'rolling-reel';
                reel.style.transitionDelay = `${idx * 45}ms`;

                for (let n = 0; n <= 9; n++) {
                    const numSpan = document.createElement('span');
                    numSpan.className = 'rolling-num';
                    numSpan.textContent = String(n);
                    reel.appendChild(numSpan);
                }

                digitWrap.appendChild(reel);
                this.el.appendChild(digitWrap);
                this.reels.push({ reel, target: Number(ch) });
            });

            if (this.prefersReducedMotion) {
                this.setImmediate();
            }
        }

        setImmediate() {
            this.reels.forEach(({ reel, target }) => {
                reel.style.transform = `translate3d(0, -${target * 1.15}em, 0)`;
            });
            this.hasAnimated = true;
        }

        rollIn() {
            if (this.prefersReducedMotion) {
                this.setImmediate();
                return;
            }
            this.reels.forEach(({ reel }) => {
                reel.style.transform = 'translate3d(0, 0, 0)';
            });
            window.requestAnimationFrame(() => {
                window.requestAnimationFrame(() => {
                    this.reels.forEach(({ reel, target }) => {
                        reel.style.transform = `translate3d(0, -${target * 1.15}em, 0)`;
                    });
                });
            });
            this.hasAnimated = true;
        }

        setValue(nextValue) {
            this.targetValue = String(nextValue);
            this.el.dataset.rollingNumber = this.targetValue;
            this.build();
            this.rollIn();
        }
    }

    const initRollingNumbers = (prefersReducedMotion) => {
        const instances = [];
        const nodes = document.querySelectorAll('[data-rolling-number]');

        nodes.forEach((node) => {
            const counter = new RollingNumber(node, prefersReducedMotion);
            instances.push(counter);
        });

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            instances.forEach((c) => c.setImmediate());
            return instances;
        }

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const instance = instances.find((c) => c.el === entry.target);
                    if (instance && !instance.hasAnimated) {
                        instance.rollIn();
                    }
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.25 }
        );

        instances.forEach((c) => observer.observe(c.el));
        return instances;
    };

    // 4. Card-Like Drag-to-Reorder (scale 1.05 + z-index + shadow + FLIP sibling spring)
    const initCardReorder = (prefersReducedMotion) => {
        const grid = document.getElementById('projectsGrid');
        if (!grid) return;

        let draggedCard = null;
        let pointerId = null;
        let startX = 0;
        let startY = 0;
        let lastDx = 0;
        let lastDy = 0;

        const animateFlipSiblings = (mutateDom) => {
            const cards = Array.from(grid.querySelectorAll('.project-card'));
            const firstRects = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));

            mutateDom();

            if (prefersReducedMotion) return;

            cards.forEach((card) => {
                if (card === draggedCard) return;
                const first = firstRects.get(card);
                const last = card.getBoundingClientRect();
                const dx = first.left - last.left;
                const dy = first.top - last.top;
                if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

                card.style.transition = 'none';
                card.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;

                window.requestAnimationFrame(() => {
                    card.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
                    card.style.transform = 'translate3d(0, 0, 0)';
                });

                const cleanup = () => {
                    card.style.transition = '';
                    card.style.transform = '';
                };
                card.addEventListener('transitionend', cleanup, { once: true });
            });
        };

        grid.addEventListener('pointerdown', (e) => {
            const handle = e.target.closest('.drag-handle');
            if (!handle) return;
            const card = handle.closest('.project-card');
            if (!card) return;

            e.preventDefault();
            draggedCard = card;
            pointerId = e.pointerId;
            startX = e.clientX;
            startY = e.clientY;
            lastDx = 0;
            lastDy = 0;

            handle.setPointerCapture(pointerId);
            card.classList.add('is-dragging');
            card.style.transform = prefersReducedMotion
                ? 'translate3d(0, 0, 0)'
                : 'translate3d(0, 0, 0) scale(1.05)';
        });

        grid.addEventListener('pointermove', (e) => {
            if (!draggedCard || e.pointerId !== pointerId) return;

            lastDx = e.clientX - startX;
            lastDy = e.clientY - startY;
            const scaleExpr = prefersReducedMotion ? '' : ' scale(1.05)';
            draggedCard.style.transform = `translate3d(${lastDx}px, ${lastDy}px, 0)${scaleExpr}`;

            const siblings = Array.from(grid.querySelectorAll('.project-card')).filter(
                (c) => c !== draggedCard
            );

            for (const target of siblings) {
                const rect = target.getBoundingClientRect();
                const insideX = e.clientX >= rect.left && e.clientX <= rect.right;
                const insideY = e.clientY >= rect.top && e.clientY <= rect.bottom;
                if (!insideX || !insideY) continue;

                const draggedRectBefore = draggedCard.getBoundingClientRect();
                const allCards = Array.from(grid.children);
                const draggedIdx = allCards.indexOf(draggedCard);
                const targetIdx = allCards.indexOf(target);

                animateFlipSiblings(() => {
                    if (draggedIdx < targetIdx) {
                        grid.insertBefore(draggedCard, target.nextSibling);
                    } else {
                        grid.insertBefore(draggedCard, target);
                    }
                });

                const draggedRectAfter = draggedCard.getBoundingClientRect();
                startX += draggedRectAfter.left - draggedRectBefore.left;
                startY += draggedRectAfter.top - draggedRectBefore.top;
                lastDx = e.clientX - startX;
                lastDy = e.clientY - startY;
                draggedCard.style.transform = `translate3d(${lastDx}px, ${lastDy}px, 0)${scaleExpr}`;
                break;
            }
        });

        const endDrag = (e) => {
            if (!draggedCard || (pointerId !== null && e.pointerId !== pointerId)) return;
            const card = draggedCard;
            draggedCard = null;
            pointerId = null;

            if (prefersReducedMotion) {
                card.classList.remove('is-dragging');
                card.style.transform = '';
                return;
            }

            const releaseDx = lastDx;
            const releaseDy = lastDy;
            animateSpring({
                from: 1,
                to: 0,
                stiffness: 460,
                damping: 30,
                mass: 0.85,
                onUpdate: (t) => {
                    const scale = 1 + 0.05 * t;
                    card.style.transform = `translate3d(${(releaseDx * t).toFixed(2)}px, ${(releaseDy * t).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
                },
                onComplete: () => {
                    card.classList.remove('is-dragging');
                    card.style.transform = '';
                }
            });
        };

        grid.addEventListener('pointerup', endDrag);
        grid.addEventListener('pointercancel', endDrag);
    };

    // 5. Smooth Card Expansion (strict 350ms ease-out via CSS + accessible toggle)
    const initCardExpansion = () => {
        const buttons = document.querySelectorAll('.card-expand-btn');

        const setPanelState = (btn, isOpen) => {
            const panelId = btn.getAttribute('aria-controls');
            const panel = panelId ? document.getElementById(panelId) : null;
            btn.setAttribute('aria-expanded', String(isOpen));
            if (panel) {
                panel.classList.toggle('is-open', isOpen);
                panel.setAttribute('aria-hidden', String(!isOpen));
            }
        };

        buttons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const isOpen = btn.getAttribute('aria-expanded') === 'true';
                setPanelState(btn, !isOpen);
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                buttons.forEach((btn) => setPanelState(btn, false));
            }
        });
    };

    // 6. Reusable Sequential SVG Success Checkmark (circle 0->1, then tick 0->1)
    const createSuccessCheckmark = () => {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', 'success-check-svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');

        const circle = document.createElementNS(SVG_NS, 'circle');
        circle.setAttribute('class', 'success-check-circle');
        circle.setAttribute('cx', '12');
        circle.setAttribute('cy', '12');
        circle.setAttribute('r', '9.5');
        circle.setAttribute('pathLength', '1');

        const tick = document.createElementNS(SVG_NS, 'path');
        tick.setAttribute('class', 'success-check-tick');
        tick.setAttribute('d', 'M8 12.5l2.6 2.6L16.5 9');
        tick.setAttribute('pathLength', '1');

        svg.appendChild(circle);
        svg.appendChild(tick);
        return svg;
    };

    // Safe SVG icon helper (zero innerHTML)
    const createSpriteIcon = (symbolId) => {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', 'icon');
        svg.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS(SVG_NS, 'use');
        use.setAttribute('href', `#${symbolId}`);
        svg.appendChild(use);
        return svg;
    };

    document.addEventListener('DOMContentLoaded', () => {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const menuToggle = document.getElementById('menuToggle');
        const navLinksContainer = document.getElementById('navLinks');
        const navLinks = document.querySelectorAll('.nav-links a');
        const sections = document.querySelectorAll('main section[id]');

        // Initialize theme toggle, spatial canvas, magnetic CTAs, portrait parallax, filters, and six physics micro-interactions
        initThemeToggle();
        initSpatialCanvas(prefersReducedMotion);
        initCardSpecular(prefersReducedMotion);
        initMagneticButtons(prefersReducedMotion);
        initPortraitParallax(prefersReducedMotion);
        initTactileButtons(prefersReducedMotion);
        const rollingCounters = initRollingNumbers(prefersReducedMotion);
        initProjectFilters(rollingCounters, prefersReducedMotion);
        initPullToRefresh(prefersReducedMotion, () => {
            rollingCounters.forEach((counter) => counter.rollIn());
        });
        initCardReorder(prefersReducedMotion);
        initCardExpansion();

        // Quick-jump keyboard shortcuts (1-4 when not typing)
        const sectionIds = ['hero', 'projects', 'about', 'contact'];
        document.addEventListener('keydown', (e) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            const idx = Number(e.key) - 1;
            if (idx >= 0 && idx < sectionIds.length) {
                const target = document.getElementById(sectionIds[idx]);
                if (target) {
                    window.scrollTo({
                        top: Math.max(0, target.offsetTop - 68),
                        behavior: prefersReducedMotion ? 'auto' : 'smooth'
                    });
                }
            }
        });

        // Mobile Navigation Drawer
        const setMenuOpen = (isOpen) => {
            if (!menuToggle || !navLinksContainer) return;
            menuToggle.classList.toggle('active', isOpen);
            navLinksContainer.classList.toggle('active', isOpen);
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        };

        if (menuToggle && navLinksContainer) {
            menuToggle.addEventListener('click', () => {
                setMenuOpen(!navLinksContainer.classList.contains('active'));
            });

            document.addEventListener('click', (e) => {
                if (!menuToggle.contains(e.target) && !navLinksContainer.contains(e.target)) {
                    setMenuOpen(false);
                }
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') setMenuOpen(false);
            });
        }

        // Scroll Reveal
        const revealElements = document.querySelectorAll('.reveal-element');
        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            revealElements.forEach((el) => el.classList.add('active'));
        } else {
            const revealObserver = new IntersectionObserver(
                (entries, observer) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('active');
                            observer.unobserve(entry.target);
                        }
                    });
                },
                { root: null, rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
            );
            revealElements.forEach((el) => revealObserver.observe(el));
        }

        // Smooth Scroll Navigation
        navLinks.forEach((link) => {
            link.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (!href || !href.startsWith('#')) return;
                e.preventDefault();
                setMenuOpen(false);

                navLinks.forEach((l) => l.classList.remove('active'));
                this.classList.add('active');

                const targetSection = document.getElementById(href.slice(1));
                if (targetSection) {
                    window.scrollTo({
                        top: Math.max(0, targetSection.offsetTop - 68),
                        behavior: prefersReducedMotion ? 'auto' : 'smooth'
                    });
                }
            });
        });

        // Throttled Scroll-Spy & Scroll Progress Hairline
        const scrollProgress = document.getElementById('scrollProgress');
        let isScrolling = false;
        const updateActiveNav = () => {
            let current = sections[0]?.getAttribute('id') || '';
            sections.forEach((section) => {
                if (window.scrollY >= section.offsetTop - 120) {
                    current = section.getAttribute('id');
                }
            });

            navLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
            });

            if (scrollProgress) {
                const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
                const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
                scrollProgress.style.transform = `scaleX(${progress.toFixed(4)})`;
            }

            isScrolling = false;
        };

        window.addEventListener(
            'scroll',
            () => {
                if (!isScrolling) {
                    window.requestAnimationFrame(updateActiveNav);
                    isScrolling = true;
                }
            },
            { passive: true }
        );
        updateActiveNav();

        // Hardened Contact Form with Sequential SVG Success Checkmark
        const setStatus = (el, type, iconNode, message) => {
            el.className = `form-status ${type ? `status-${type}` : ''}`.trim();
            el.replaceChildren();
            if (!message) return;
            if (iconNode) el.appendChild(iconNode);
            const textSpan = document.createElement('span');
            textSpan.textContent = message;
            el.appendChild(textSpan);
        };

        const contactForm = document.getElementById('contactForm');
        const formStatus = document.getElementById('formStatus');
        const submitBtn = document.getElementById('submitBtn');
        const submitLabel = submitBtn?.querySelector('span');
        let lastSubmitTime = 0;
        let statusTimer = null;

        if (contactForm && formStatus && submitBtn) {
            contactForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                clearTimeout(statusTimer);

                const honeypot = contactForm.querySelector('input[name="_gotcha"]');
                if (honeypot && honeypot.value.trim() !== '') {
                    contactForm.reset();
                    return;
                }

                const now = Date.now();
                if (now - lastSubmitTime < 5000) {
                    setStatus(formStatus, 'error', createSpriteIcon('icon-clock'), 'Please wait a moment.');
                    return;
                }

                if (!contactForm.checkValidity()) {
                    contactForm.reportValidity();
                    setStatus(formStatus, 'error', createSpriteIcon('icon-info'), 'Please complete all fields.');
                    return;
                }

                if (submitLabel) submitLabel.textContent = 'Sending…';
                submitBtn.disabled = true;

                const formData = new FormData(contactForm);
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 15000);

                try {
                    const response = await fetch(contactForm.action, {
                        method: 'POST',
                        body: formData,
                        headers: { Accept: 'application/json' },
                        signal: controller.signal
                    });

                    if (response.ok) {
                        lastSubmitTime = Date.now();
                        setStatus(formStatus, 'success', createSuccessCheckmark(), 'Message sent.');
                        contactForm.reset();
                    } else {
                        let errorMsg = 'Unable to send. Please try again.';
                        try {
                            const data = await response.json();
                            if (data && Array.isArray(data.errors) && data.errors.length > 0) {
                                const messages = data.errors
                                    .map((err) => (typeof err?.message === 'string' ? err.message : ''))
                                    .filter(Boolean);
                                if (messages.length > 0) errorMsg = messages.join(', ');
                            }
                        } catch {
                            // Ignore non-JSON error responses
                        }
                        setStatus(formStatus, 'error', createSpriteIcon('icon-info'), errorMsg);
                    }
                } catch {
                    setStatus(formStatus, 'error', createSpriteIcon('icon-info'), 'Network error. Please retry.');
                } finally {
                    clearTimeout(timeoutId);
                    if (submitLabel) submitLabel.textContent = 'Send Dispatch';
                    submitBtn.disabled = false;
                    statusTimer = setTimeout(() => setStatus(formStatus, '', null, ''), 6000);
                }
            });
        }
    });
})();
