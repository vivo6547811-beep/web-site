/* ===== AURUM — interactions ===== */
(function () {
    "use strict";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- Custom cursor ---------- */
    const cursor = document.getElementById("cursor");
    const cursorDot = document.getElementById("cursorDot");

    if (cursor && cursorDot && window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let ringX = mouseX;
        let ringY = mouseY;

        document.addEventListener("mousemove", (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursorDot.style.left = mouseX + "px";
            cursorDot.style.top = mouseY + "px";
        });

        (function follow() {
            ringX += (mouseX - ringX) * 0.18;
            ringY += (mouseY - ringY) * 0.18;
            cursor.style.left = ringX + "px";
            cursor.style.top = ringY + "px";
            requestAnimationFrame(follow);
        })();

        document.addEventListener("mouseover", (e) => {
            if (e.target.closest("a, button, input, .card, .checkbox, label")) {
                cursor.classList.add("hovering");
            }
        });
        document.addEventListener("mouseout", (e) => {
            if (e.target.closest("a, button, input, .card, .checkbox, label")) {
                cursor.classList.remove("hovering");
            }
        });
    }

    /* ---------- Gold particles ---------- */
    const canvas = document.getElementById("particles");
    if (canvas && !reduceMotion) {
        const ctx = canvas.getContext("2d");
        let particles = [];
        let width = 0;
        let height = 0;
        let dpr = 1;

        function makeParticle() {
            return {
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 1.6 + 0.5,
                vy: -(Math.random() * 0.35 + 0.1),
                vx: (Math.random() - 0.5) * 0.2,
                alpha: Math.random() * 0.5 + 0.15,
                twinkle: Math.random() * Math.PI * 2
            };
        }

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = width + "px";
            canvas.style.height = height + "px";
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const count = Math.round(Math.min(90, Math.max(24, width / 18)));
            particles = Array.from({ length: count }, makeParticle);
        }

        function draw() {
            ctx.clearRect(0, 0, width, height);
            particles.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;
                p.twinkle += 0.02;

                if (p.y < -10) {
                    p.y = height + 10;
                    p.x = Math.random() * width;
                }
                if (p.x < -10) p.x = width + 10;
                if (p.x > width + 10) p.x = -10;

                const alpha = p.alpha * (0.6 + 0.4 * Math.sin(p.twinkle));
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(212, 175, 55, " + alpha.toFixed(3) + ")";
                ctx.fill();
            });
            requestAnimationFrame(draw);
        }

        resize();
        draw();
        window.addEventListener("resize", resize);
    }

    /* ---------- Progress bar + header ---------- */
    const progress = document.getElementById("progress");
    const header = document.getElementById("header");

    function onScroll() {
        const top = window.scrollY || document.documentElement.scrollTop;
        const max = document.documentElement.scrollHeight - window.innerHeight;

        if (progress) {
            progress.style.width = (max > 0 ? (top / max) * 100 : 0) + "%";
        }
        if (header) {
            header.classList.toggle("scrolled", top > 20);
        }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- Reveal on scroll ---------- */
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reduceMotion) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

        revealEls.forEach((el) => io.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add("visible"));
    }

    /* ---------- Counters ---------- */
    const counters = document.querySelectorAll(".counter");

    function animateCounter(el) {
        const target = parseInt(el.dataset.target || "0", 10);
        const suffix = el.dataset.suffix || "";
        const duration = 1600;
        const start = performance.now();

        function step(now) {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    if (counters.length) {
        if ("IntersectionObserver" in window && !reduceMotion) {
            const co = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        co.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            counters.forEach((c) => co.observe(c));
        } else {
            counters.forEach((c) => {
                c.textContent = (c.dataset.target || "0") + (c.dataset.suffix || "");
            });
        }
    }

    /* ---------- Card glow follows pointer ---------- */
    document.querySelectorAll(".card").forEach((card) => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty("--x", e.clientX - rect.left + "px");
            card.style.setProperty("--y", e.clientY - rect.top + "px");
        });
    });

    /* =========================================================
       SweetAlert2 helper (CDN yuklanmasa — zaxira yo'l)
       ========================================================= */
    const hasSwal = typeof window.Swal !== "undefined";

    const swalTheme = {
        background: "#111111",
        color: "#f3f3f3",
        confirmButtonColor: "#d4af37",
        cancelButtonColor: "#2a2a2a",
        customClass: {
            popup: "aurum-swal",
            title: "aurum-swal-title",
            htmlContainer: "aurum-swal-text"
        },
        buttonsStyling: true
    };

    function fireAlert(options) {
        if (!hasSwal) return Promise.resolve();
        return window.Swal.fire(Object.assign({}, swalTheme, options));
    }

    /* =========================================================
       Registration
       ========================================================= */
    const modal = document.getElementById("registerModal");
    const form = document.getElementById("registerForm");
    const success = document.getElementById("regSuccess");
    const successText = document.getElementById("regSuccessText");
    const formMsg = document.getElementById("regMsg");
    const usersKey = "aurum_users";
    let lastFocused = null;

    function getUsers() {
        try {
            const raw = localStorage.getItem(usersKey);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            return [];
        }
    }

    function saveUser(user) {
        try {
            const users = getUsers();
            users.push(user);
            localStorage.setItem(usersKey, JSON.stringify(users));
            return true;
        } catch (err) {
            return false;
        }
    }

    function openModal() {
        if (!modal) return;
        lastFocused = document.activeElement;
        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
        if (form) form.hidden = false;
        if (success) success.hidden = true;
        if (formMsg) formMsg.textContent = "";
        const first = document.getElementById("regName");
        if (first) window.setTimeout(() => first.focus(), 120);
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
        if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }

    document.querySelectorAll("[data-open-register]").forEach((btn) => {
        btn.addEventListener("click", openModal);
    });
    document.querySelectorAll("[data-close-register]").forEach((btn) => {
        btn.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal && modal.classList.contains("open")) closeModal();
    });

    /* ---------- Validation ---------- */
    const emailRe = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

    function setError(id, message) {
        const field = document.getElementById(id);
        const slot = document.querySelector('[data-error-for="' + id + '"]');
        if (slot) slot.textContent = message || "";
        if (field) field.classList.toggle("invalid", Boolean(message));
    }

    const rules = {
        regName(value) {
            if (!value.trim()) return "Ismingizni kiriting.";
            if (value.trim().length < 2) return "Ism juda qisqa.";
            return "";
        },
        regEmail(value) {
            if (!value.trim()) return "Email manzilini kiriting.";
            if (!emailRe.test(value.trim())) return "Email formati noto'g'ri.";
            const exists = getUsers().some(
                (u) => String(u.email).toLowerCase() === value.trim().toLowerCase()
            );
            if (exists) return "Bu email allaqachon ro'yxatdan o'tgan.";
            return "";
        },
        regPhone(value) {
            if (!value.trim()) return "";
            const digits = value.replace(/\D/g, "");
            if (digits.length < 9) return "Telefon raqami to'liq emas.";
            return "";
        },
        regPassword(value) {
            if (!value) return "Parol kiriting.";
            if (value.length < 8) return "Parol kamida 8 belgidan iborat bo'lsin.";
            if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
                return "Parolda ham harf, ham raqam bo'lishi kerak.";
            }
            return "";
        }
    };

    function validateField(id) {
        const field = document.getElementById(id);
        if (!field) return true;

        let message = "";
        if (rules[id]) {
            message = rules[id](field.value);
        } else if (id === "regConfirm") {
            const pass = document.getElementById("regPassword");
            if (!field.value) message = "Parolni tasdiqlang.";
            else if (pass && field.value !== pass.value) message = "Parollar mos kelmaydi.";
        } else if (id === "regTerms") {
            if (!field.checked) message = "Shartlarga rozilik bildiring.";
        }

        setError(id, message);
        return !message;
    }

    ["regName", "regEmail", "regPhone", "regPassword", "regConfirm"].forEach((id) => {
        const field = document.getElementById(id);
        if (!field) return;
        field.addEventListener("blur", () => validateField(id));
        field.addEventListener("input", () => {
            const slot = document.querySelector('[data-error-for="' + id + '"]');
            if (slot && slot.textContent) validateField(id);
        });
    });

    const terms = document.getElementById("regTerms");
    if (terms) terms.addEventListener("change", () => validateField("regTerms"));

    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            if (formMsg) formMsg.textContent = "";

            const ids = ["regName", "regEmail", "regPhone", "regPassword", "regConfirm", "regTerms"];
            const results = ids.map(validateField);
            const allValid = results.every(Boolean);

            if (!allValid) {
                const firstInvalid = document.querySelector(".modal-card .invalid");
                if (firstInvalid) firstInvalid.focus();
                if (formMsg) formMsg.textContent = "Iltimos, belgilangan maydonlarni to'g'rilang.";
                fireAlert({
                    icon: "error",
                    title: "Forma to'liq emas",
                    text: "Belgilangan maydonlarni tekshirib, qaytadan urinib ko'ring.",
                    confirmButtonText: "Tushunarli"
                });
                return;
            }

            const name = document.getElementById("regName").value.trim();
            const email = document.getElementById("regEmail").value.trim();
            const phone = document.getElementById("regPhone").value.trim();

            const stored = saveUser({
                name: name,
                email: email,
                phone: phone,
                createdAt: new Date().toISOString()
            });

            if (!stored) {
                const message = "Ma'lumotni saqlab bo'lmadi. Brauzer xotirasi yopiq bo'lishi mumkin.";
                if (formMsg) formMsg.textContent = message;
                fireAlert({ icon: "error", title: "Xatolik", text: message });
                return;
            }

            form.reset();
            ids.forEach((id) => setError(id, ""));

            const greeting =
                name + ", hisobingiz " + email + " manziliga bog'landi. Tez orada siz bilan bog'lanamiz.";

            if (hasSwal) {
                closeModal();
                fireAlert({
                    icon: "success",
                    title: "Xush kelibsiz, " + name + "!",
                    text: greeting,
                    confirmButtonText: "Ajoyib",
                    timer: 6000,
                    timerProgressBar: true
                });
            } else if (success && successText) {
                successText.textContent = greeting;
                form.hidden = true;
                success.hidden = false;
            }
        });
    }
})();
