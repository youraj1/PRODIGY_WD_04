/* ==========================================================================
   Yough Raj Portfolio — Interactive Animations & Micro-Interactions
   ========================================================================== */

(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Enable CSS choreography safely (content remains visible if JS fails)
    if (!prefersReducedMotion) {
        document.documentElement.classList.add('js-anim');
    }

    /* ----------------------------------------------------------------------
       1. Typewriter Role Effect
       ---------------------------------------------------------------------- */
    const roleEl = document.getElementById('element');
    if (roleEl) {
        const roles = [
            'Full Stack Developer',
            'Software Developer',
            'AI Engineer',
            'Cybersecurity Specialist'
        ];

        if (prefersReducedMotion) {
            roleEl.textContent = roles[0];
        } else {
            let roleIndex = 0;
            let charIndex = roles[0].length;
            let isDeleting = true;

            const tick = () => {
                const current = roles[roleIndex];
                if (isDeleting) {
                    charIndex -= 1;
                    roleEl.textContent = current.slice(0, charIndex);
                    if (charIndex === 0) {
                        isDeleting = false;
                        roleIndex = (roleIndex + 1) % roles.length;
                        setTimeout(tick, 340);
                        return;
                    }
                    setTimeout(tick, 34);
                } else {
                    charIndex += 1;
                    roleEl.textContent = current.slice(0, charIndex);
                    if (charIndex === current.length) {
                        isDeleting = true;
                        setTimeout(tick, 1850);
                        return;
                    }
                    setTimeout(tick, 62);
                }
            };

            setTimeout(tick, 1850);
        }
    }

    /* ----------------------------------------------------------------------
       2. Ambient Constellation Particle Canvas
       ---------------------------------------------------------------------- */
    const canvas = document.getElementById('bg-canvas');
    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let dpr = 1;
        let rafId = null;
        let particles = [];
        const mouse = { x: -9999, y: -9999, active: false };

        const initParticles = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const count = width < 640 ? 28 : width < 1024 ? 44 : 62;
            particles = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.34,
                vy: (Math.random() - 0.5) * 0.34,
                r: Math.random() * 1.7 + 0.9,
                hue: Math.random() > 0.45 ? '109, 40, 217' : '8, 145, 178',
                alpha: Math.random() * 0.24 + 0.12
            }));
        };

        const render = () => {
            ctx.clearRect(0, 0, width, height);
            const maxDist = width < 640 ? 110 : 145;

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < -10) p.x = width + 10;
                if (p.x > width + 10) p.x = -10;
                if (p.y < -10) p.y = height + 10;
                if (p.y > height + 10) p.y = -10;

                // Subtle pointer repel/glow
                if (mouse.active && isFinePointer) {
                    const mdx = mouse.x - p.x;
                    const mdy = mouse.y - p.y;
                    const mdist = Math.hypot(mdx, mdy);
                    if (mdist < 150 && mdist > 0) {
                        const lineAlpha = (1 - mdist / 150) * 0.22;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(8, 145, 178, ${lineAlpha.toFixed(3)})`;
                        ctx.lineWidth = 0.8;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.stroke();
                    }
                }

                // Connecting lines
                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < maxDist) {
                        const alpha = (1 - dist / maxDist) * 0.14;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(79, 70, 229, ${alpha.toFixed(3)})`;
                        ctx.lineWidth = 0.7;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
                ctx.fill();
            }

            rafId = requestAnimationFrame(render);
        };

        initParticles();
        render();

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(initParticles, 180);
        });

        if (isFinePointer) {
            window.addEventListener('pointermove', (e) => {
                mouse.x = e.clientX;
                mouse.y = e.clientY;
                mouse.active = true;
            }, { passive: true });
            document.addEventListener('pointerleave', () => {
                mouse.active = false;
            });
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                cancelAnimationFrame(rafId);
                rafId = null;
            } else if (!rafId) {
                render();
            }
        });
    }

    /* ----------------------------------------------------------------------
       3. Scroll Progress, Navbar State & Back-to-Top
       ---------------------------------------------------------------------- */
    const progressEl = document.getElementById('scroll-progress');
    const headerEl = document.getElementById('site-header');
    const backToTopBtn = document.getElementById('back-to-top');

    let scrollTicking = false;
    const updateScrollUI = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

        if (progressEl) {
            progressEl.style.transform = `scaleX(${progress})`;
        }
        if (headerEl) {
            headerEl.classList.toggle('scrolled', scrollTop > 24);
        }
        if (backToTopBtn) {
            backToTopBtn.classList.toggle('show', scrollTop > 480);
        }
        scrollTicking = false;
    };

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateScrollUI);
        }
    }, { passive: true });
    updateScrollUI();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    /* ----------------------------------------------------------------------
       4. Mobile Navigation Toggle
       ---------------------------------------------------------------------- */
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    const closeMenu = () => {
        if (!navToggle || !navMenu) return;
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('open');
    };

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
            navToggle.setAttribute('aria-expanded', String(!isOpen));
            navMenu.classList.toggle('open', !isOpen);
        });

        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMenu();
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 860) closeMenu();
        });
    }

    /* ----------------------------------------------------------------------
       5. Active Nav Spy (IntersectionObserver)
       ---------------------------------------------------------------------- */
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = `#${entry.target.id}`;
                    navLinks.forEach((link) => {
                        link.classList.toggle('active', link.getAttribute('href') === id);
                    });
                }
            });
        }, {
            rootMargin: '-32% 0px -58% 0px',
            threshold: 0
        });

        sections.forEach((sec) => navObserver.observe(sec));
    }

    /* ----------------------------------------------------------------------
       6. Scroll Reveal Choreography
       ---------------------------------------------------------------------- */
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length) {
        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            revealEls.forEach((el) => el.classList.add('is-visible'));
        } else {
            const revealObserver = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.12,
                rootMargin: '0px 0px -40px 0px'
            });

            revealEls.forEach((el) => revealObserver.observe(el));
        }
    }

    /* ----------------------------------------------------------------------
       7. Animated Stat Counters (PDF-Verified Figures)
       ---------------------------------------------------------------------- */
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    const animateCounter = (el) => {
        const target = parseFloat(el.dataset.target);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const duration = 1150;
        const start = performance.now();

        const step = (now) => {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = (target * eased).toFixed(decimals);
            if (t < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = target.toFixed(decimals);
            }
        };
        requestAnimationFrame(step);
    };

    if (statNumbers.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
        const statObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        statNumbers.forEach((el) => statObserver.observe(el));
    }

    /* ----------------------------------------------------------------------
       8. Cursor Spotlight & Subtle 3D Tilt (Fine Pointer Devices Only)
       ---------------------------------------------------------------------- */
    if (isFinePointer && !prefersReducedMotion) {
        document.querySelectorAll('.spotlight').forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                card.style.setProperty('--my', `${e.clientY - rect.top}px`);
            }, { passive: true });
        });

        document.querySelectorAll('.tilt-card').forEach((card) => {
            const maxTilt = parseFloat(card.dataset.tiltMax || '6');
            card.addEventListener('pointerenter', () => {
                card.classList.add('is-tilting');
            }, { passive: true });
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width - 0.5;
                const py = (e.clientY - rect.top) / rect.height - 0.5;
                const rotateY = px * maxTilt * 2;
                const rotateX = -py * maxTilt * 2;
                card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
            }, { passive: true });

            card.addEventListener('pointerleave', () => {
                card.style.transform = '';
                setTimeout(() => card.classList.remove('is-tilting'), 180);
            });
        });
    }

    /* ----------------------------------------------------------------------
       9. Unified Glass Hubs (Spotlight, Stagger Cascade & Core Stack Link)
       ---------------------------------------------------------------------- */
    document.querySelectorAll('.skills-hub').forEach((hub) => {
        const allChips = Array.from(hub.querySelectorAll('.hub-chip'));
        const corePills = Array.from(hub.querySelectorAll('.core-pill[data-skill]'));

        // Assign stagger indices dynamically for smooth cascade animations
        allChips.forEach((chip, idx) => {
            chip.style.setProperty('--ci', String(idx));
        });

        // Mark hub ready after initial scroll-in cascade finishes so hovers never replay entrance
        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            hub.classList.add('hub-ready');
        } else {
            const hubReadyObserver = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => hub.classList.add('hub-ready'), 1450);
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });
            hubReadyObserver.observe(hub);
        }

        // Pointer-tracking luminous surface spotlight inside the single div
        if (isFinePointer && !prefersReducedMotion) {
            hub.addEventListener('pointermove', (e) => {
                const rect = hub.getBoundingClientRect();
                hub.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                hub.style.setProperty('--my', `${e.clientY - rect.top}px`);
            }, { passive: true });
        }

        if (corePills.length) {
            // Cross-highlight matching chips when hovering, focusing, or pinning a Core Stack medallion
            let pinnedSkill = null;

            const setHighlightedSkill = (skillKey) => {
                allChips.forEach((chip) => {
                    const match = Boolean(skillKey) && chip.dataset.skill === skillKey;
                    chip.classList.toggle('is-highlighted', match);
                });
                corePills.forEach((pill) => {
                    pill.classList.toggle('is-pinned', Boolean(pinnedSkill) && pill.dataset.skill === pinnedSkill);
                });
            };

            corePills.forEach((pill) => {
                const key = pill.dataset.skill;
                pill.addEventListener('pointerenter', () => setHighlightedSkill(key));
                pill.addEventListener('pointerleave', () => setHighlightedSkill(pinnedSkill));
                pill.addEventListener('focus', () => setHighlightedSkill(key));
                pill.addEventListener('blur', () => setHighlightedSkill(pinnedSkill));
                pill.addEventListener('click', () => {
                    pinnedSkill = pinnedSkill === key ? null : key;
                    setHighlightedSkill(pinnedSkill);
                });
            });
        }
    });

    /* ----------------------------------------------------------------------
       10. One-Click Copy to Clipboard + Toast Feedback
       ---------------------------------------------------------------------- */
    const toastEl = document.getElementById('toast');
    let toastTimer;

    const showToast = (message) => {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('show');
        }, 2200);
    };

    const copyText = async (value) => {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(value);
            return;
        }
        const helper = document.createElement('textarea');
        helper.value = value;
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
    };

    document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
        const labelSpan = btn.querySelector('span');
        const originalText = labelSpan ? labelSpan.textContent : 'Copy';
        let resetTimer;

        btn.addEventListener('click', async () => {
            const value = btn.dataset.copy;
            try {
                await copyText(value);
                btn.classList.add('copied');
                if (labelSpan) labelSpan.textContent = 'Copied!';
                showToast(`Copied: ${value}`);
                clearTimeout(resetTimer);
                resetTimer = setTimeout(() => {
                    btn.classList.remove('copied');
                    if (labelSpan) labelSpan.textContent = originalText;
                }, 1800);
            } catch {
                showToast('Unable to copy automatically');
            }
        });
    });
})();
