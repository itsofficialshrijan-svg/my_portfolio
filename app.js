(() => {
    const $ = s => document.querySelector(s);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    /* Scene: stars, moon, Himalaya line art, Opera House line art, water, blossom branches */
    function blossom(x, y, r) {
        const petals = [0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0C${-r*.8} ${-r*.35} ${-r*.65} ${-r*1.15} ${-r*.2} ${-r}L0 ${-r*.8}L${r*.2} ${-r}C${r*.65} ${-r*1.15} ${r*.8} ${-r*.35} 0 0Z"/>`).join("");
        return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.floor(rnd()*72)})" fill="var(--petal)" stroke="var(--edge)" stroke-width=".8">${petals}<circle r="${r*.2}" fill="var(--gold)" stroke="none"/></g>`;
    }

    function branch(x, y, angle, len, depth) {
        const a = angle + (rnd() - .5) * .5,
            x2 = x + Math.cos(a) * len,
            y2 = y + Math.sin(a) * len;
        let wood = `<path d="M${x} ${y}Q${(x+x2)/2 + (rnd()-.5)*18} ${(y+y2)/2 + (rnd()-.5)*18} ${x2} ${y2}" stroke="var(--bark)" stroke-width="${depth*2}" fill="none" stroke-linecap="round"/>`;
        let flowers = depth < 4 ? Array.from({ length: 3 }, () => blossom(x2 + (rnd() - .5) * 34, y2 + (rnd() - .5) * 34, 6 + rnd() * 7)).join("") : "";
        if (depth > 1)
            for (const t of[-.6, .45]) {
                const [w, f] = branch(x2, y2, a + t, len * .72, depth - 1);
                wood += w;
                flowers += f;
            }
        return [wood, flowers];
    }
    const line = (d, extra = "") => `<path d="${d}" fill="none" stroke="var(--fg)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;

    function scene() {
        let s = "";
        for (let i = 0; i < 70; i++) s += `<circle cx="${rnd()*1200}" cy="${rnd()*220}" r="${rnd()*1.4}" fill="var(--muted)"/>`;
        s += `<circle cx="820" cy="105" r="48" fill="var(--moon)"/><circle cx="820" cy="105" r="62" fill="none" stroke="var(--gold)" stroke-dasharray="2 7"/>`;
        s += `<g class="far">`;
        s += `<path d="M0 330L90 262L140 285L235 170L285 222L330 196L430 95L495 182L540 158L620 250L700 205L790 290L900 250L1010 320L1200 285V370H0Z" fill="var(--bg2)"/>`;
        s += line("M0 330L90 262L140 285L235 170L285 222L330 196L430 95L495 182L540 158L620 250L700 205L790 290L900 250L1010 320L1200 285");
        s += line("M205 207L222 204L232 220L245 201L266 205M392 137L410 140L420 160L434 133L448 156L466 142M520 169L536 182L547 170L563 184", 'opacity=".8"');
        s += line("M0 355L120 312L210 340L360 250L440 305L560 268L690 345L820 318L960 355", 'opacity=".35"');
        s += `</g>`;
        /* Sydney Harbour Bridge */
        s += line("M540 350Q685 185 830 350M548 366Q685 222 822 366M505 350H880", 'stroke-width="2"');
        for (let i = 1; i < 14; i++) {
            const t = i / 14,
                x = 540 + 290 * t,
                up = 350 - 330 * t * (1 - t),
                x2 = 548 + 274 * t,
                low = 366 - 288 * t * (1 - t);
            s += line(`M${x} ${up}L${x2} ${low}M${x} ${up}V350`, 'opacity=".6" stroke-width="1"');
        }
        s += `<path d="M515 395V318H540V395ZM830 395V318H855V395Z" fill="var(--panel)" stroke="var(--fg)" stroke-width="2"/>`;
        /* Temple: five roofs on five plinths */
        let n = "";
        for (let i = 0; i < 5; i++) {
            const w = 66 - i * 8,
                y = 395 - i * 8;
            n += `M${335-w} ${y}V${y-8}H${335+w}V${y}Z`;
        }
        for (let i = 0; i < 5; i++) {
            const w = 52 - i * 8,
                y = 338 - i * 22;
            n += `M${335-w-7} ${y}Q${335-w+6} ${y-3} ${335-w*.55} ${y-13}H${335+w*.55}Q${335+w-6} ${y-3} ${335+w+7} ${y}ZM${335-w*.45} ${y}V${y+(i?9:17)}H${335+w*.45}V${y}`;
        }
        s += `<path d="${n}M335 237V216" fill="var(--panel)" stroke="var(--gold)" stroke-width="1.6" stroke-linejoin="round"/>`;
        /* Opera House shells on their podium */
        s += `<g transform="translate(190 39) scale(.9)"><g fill="var(--panel)" stroke="var(--fg)" stroke-width="2" stroke-linejoin="round">
   <path d="M712 372Q730 300 800 268Q792 330 812 372Z"/><path d="M770 372Q795 270 885 222Q868 305 896 372Z"/><path d="M856 372Q880 290 955 252Q942 320 962 372Z"/>
   <path d="M1010 372Q994 312 935 284Q944 335 928 372Z"/><path d="M1068 372Q1056 335 1008 315Q1014 345 1000 372Z"/>
   <path d="M680 372H1100L1112 392H668Z"/></g>`;
        s += line("M800 268Q770 320 764 372M885 222Q842 290 832 372M955 252Q920 310 915 372M935 284Q970 325 976 372M690 382H1092", 'opacity=".55"');
        s += "</g>";
        for (let i = 0; i < 9; i++) { const y = 405 + i * 8; for (let x = (i * 83) % 140; x < 1200; x += 190) s += `<path class="wave" d="M${x} ${y}q18 -4 36 0t36 0" fill="none" stroke="var(--water)" opacity="${.75 - i*.07}"/>`; }
        s += line("M0 395H1200", 'opacity=".4"');
        const [w1, f1] = branch(1215, 40, Math.PI * .93, 105, 4), [w2, f2] = branch(-15, 455, -.62, 75, 4);
        return `<svg viewBox="0 0 1200 480" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Line drawing of the Himalayas, a five-roofed temple, Sydney Harbour Bridge and Opera House under a moon, framed by white cherry blossom">${s}<g class="near">${w1}${w2}${f1}${f2}</g></svg>`;
    }
    $("#art").innerHTML = scene();

    /* Greeting */
    const hellos = ["Hello", "नमस्ते", "ज्वजलपा"];
    let h = 0;
    if (!still) setInterval(() => {
        h = (h + 1) % 3;
        $("#hello").textContent = hellos[h];
    }, 3200);

    /* Elevation line graph */
    const peaks = [
        ["Everest", 8849],
        ["Kangchenjunga", 8586],
        ["Lhotse", 8516],
        ["Makalu", 8485],
        ["Cho Oyu", 8188],
        ["Dhaulagiri", 8167],
        ["Manaslu", 8163],
        ["Annapurna", 8091]
    ];
    (() => {
        const X = i => 55 + i * 75,
            Y = m => 250 - (m - 8000) * .22;
        let s = [8000, 8250, 8500, 8750].map(m => `<path d="M45 ${Y(m)}H600" stroke="var(--line)"/><text x="40" y="${Y(m)+4}" text-anchor="end">${m}</text>`).join("");
        const pts = peaks.map((p, i) => `${X(i)},${Y(p[1])}`).join(" ");
        s += `<polygon points="55,250 ${pts} ${X(7)},250" fill="var(--water)" opacity=".14"/><polyline points="${pts}" fill="none" stroke="var(--gold)" stroke-width="2.5"/>`;
        s += peaks.map(([n, m], i) => `<circle cx="${X(i)}" cy="${Y(m)}" r="4" fill="var(--petal)" stroke="var(--edge)"><title>${n}: ${m} m</title></circle><text x="${X(i)}" y="${Y(m)-11}" text-anchor="middle">${m}</text><text transform="translate(${X(i)+6} 264) rotate(-35)" text-anchor="end">${n}</text>`).join("");
        $("#chart").innerHTML = `<svg viewBox="-20 0 640 330" role="img" aria-label="Elevation of eight Himalayan peaks in metres" font-size="11" fill="var(--muted)">${s}</svg>`;
    })();

    /* Falling petals: always on, no switch. Three depths, with a slow shared breeze. */
    const canvas = $("#petals"),
        ctx = canvas.getContext("2d");
    const size = () => {
        const r = Math.min(devicePixelRatio || 1, 2);
        canvas.width = innerWidth * r;
        canvas.height = innerHeight * r;
        ctx.setTransform(r, 0, 0, r, 0, 0);
    };
    size();
    addEventListener("resize", size);
    const css = getComputedStyle(document.documentElement);
    const petal = css.getPropertyValue("--petal"),
        edge = css.getPropertyValue("--edge");
    const flakes = Array.from({ length: innerWidth < 700 ? 24 : 55 }, () => {
        const z = Math.random(); // 0 = far, 1 = near
        return { x: Math.random(), y: Math.random(), z, r: 3 + z * 6, v: .025 + z * .045, p: Math.random() * 7 };
    });
    let last = 0;

    function fall(t) {
        const dt = Math.min(.05, (t - last) / 1000 || 0); // same speed on every screen
        last = t;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        ctx.fillStyle = petal;
        ctx.strokeStyle = edge;
        ctx.lineWidth = .7;
        const breeze = .008 + Math.sin(t / 5200) * .012;
        for (const f of flakes) {
            f.y += f.v * dt;
            f.x = (f.x + breeze * (.4 + f.z) * dt + 1) % 1;
            if (f.y > 1.04) { f.y = -.04;
                f.x = Math.random(); }
            ctx.save();
            ctx.globalAlpha = .45 + f.z * .5;
            ctx.translate(f.x * innerWidth + Math.sin(t / 1400 + f.p) * 28, f.y * innerHeight);
            ctx.rotate(t / 1700 + f.p);
            ctx.scale(1, .45 + Math.abs(Math.sin(t / 900 + f.p)) * .55);
            ctx.beginPath();
            ctx.moveTo(0, f.r);
            ctx.bezierCurveTo(-f.r * 1.2, 0, -f.r * .6, -f.r, 0, -f.r * .5);
            ctx.bezierCurveTo(f.r * .6, -f.r, f.r * 1.2, 0, 0, f.r);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
        requestAnimationFrame(fall);
    }
    requestAnimationFrame(fall);

    // Modal windows sit above the whole page, so the petals move into whichever one is open.
    const dialogs = [...document.querySelectorAll("dialog")];
    const placePetals = () => (dialogs.find(d => d.open) || document.body).append(canvas);
    dialogs.forEach(d => new MutationObserver(placePetals).observe(d, { attributes: true, attributeFilter: ["open"] }));

    /* Clocks and typing line */
    const time = zone => new Intl.DateTimeFormat("en-AU", { timeZone: zone, weekday: "short", hour: "2-digit", minute: "2-digit" }).format(new Date());
    const tick = () => {
        $("#syd").textContent = time("Australia/Sydney");
        $("#ktm").textContent = time("Asia/Kathmandu");
    };
    tick();
    setInterval(tick, 15000);
    const roles = ["Software development", "Web development", "Cloud computing", "Data analytics and visualisation", "Database management", "Business information systems"];
    if (!still) {
        let r = 0,
            n = 0,
            dir = 1;
        (function type() {
            n += dir;
            $("#role").textContent = roles[r].slice(0, n) || "\u00a0";
            let wait = dir > 0 ? 70 : 30;
            if (n >= roles[r].length) {
                dir = -1;
                wait = 2000;
            } else if (n <= 0) {
                dir = 1;
                r = (r + 1) % roles.length;
            }
            setTimeout(type, wait);
        })();
    }

    /* Contact */
    const links = [
        ["GitHub", CONFIG.github],
        ["LinkedIn", CONFIG.linkedin]
    ].filter(l => l[1]);
    $("#links").innerHTML = links.map(([k, v]) => `<dt>${k}</dt><dd><a href="${v}" target="_blank" rel="noopener">${v}</a></dd>`).join("");
    if (CONFIG.photo) $("#portrait").innerHTML = `<img src="${CONFIG.photo}" alt="Shrijan Prajapati">`;
    const copy = (text, out, done) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
        .then(() => out.textContent = done, () => out.textContent = "Copying is blocked here. Select the text and copy it.");
    $("#copyMail").onclick = () => copy(CONFIG.email, $("#note .msg"), "Email address copied.");
    /* Send straight from the page. FormSubmit forwards the message to CONFIG.email. */
    document.querySelectorAll("form.mail").forEach(f => f.addEventListener("submit", async e => {
        const button = f.querySelector(".send button, button[type='submit']"),
            status = f.querySelector(".msg");
        if (!status) return;

        e.preventDefault();
        const nameInput = f.elements["Full name"] || f.elements.sender;
        const emailInput = f.elements["Email"] || f.elements.email;
        const msgInput = f.elements["Message"] || f.elements.message;
        const name = (nameInput?.value || "").trim(),
            email = (emailInput?.value || "").trim(),
            message = (msgInput?.value || "").trim();
        const say = (text, bad) => { status.className = bad ? "msg bad" : "msg";
            status.textContent = text; };
        if (!name || !email || !message) return say("Please fill in your name, email, and message.", true);
        if (button) {
            button.disabled = true;
            button.textContent = "Sending…";
        }
        say("");

        const formData = new FormData(f);
        formData.set("Full name", name);
        formData.set("Email", email);
        formData.set("Message", message);
        formData.set("_subject", `Portfolio message from ${name}`);

        try {
            const res = await fetch(CONFIG.formEndpoint, {
                method: "POST",
                body: formData,
                headers: { Accept: "application/json" },
                signal: AbortSignal.timeout(20000)
            });

            if (!res.ok) {
                const errText = await res.text().catch(() => "");
                throw Error(`FormSubmit rejected the request (${res.status}): ${errText}`);
            }

            f.reset();
            say("Message sent. Thank you!");
        } catch (err) {
            console.warn("Send failed:", err.message);
            const honeypot = f.elements["_formsubmit_id"]?.value || "";
            if (!honeypot && f.action && /^https?:\/\//i.test(f.action) && !String(err.message || "").includes("rejected the request")) {
                f.submit();
                return;
            }
            say("Your message was not sent. Your text is still here, so try again, or email ", true);
            const a = document.createElement("a");
            a.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Portfolio message from " + name)}&body=${encodeURIComponent(message)}`;
            a.textContent = CONFIG.email;
            status.append(a);
        } finally {
            if (button) {
                button.disabled = false;
                button.textContent = "Send message";
            }
        }
    }));
    const mailBox = $("#mailBox");
    document.querySelectorAll("[data-mail]").forEach(b => b.onclick = () => { $("#who").hidden = true;
        mailBox.showModal(); });
    $("#mailClose")?.addEventListener("click", () => mailBox.close());
    $("#printCv").onclick = () => print();

    /* Highlight the section being read, and fade sections in */
    const links2 = [...document.querySelectorAll(".top nav a")];
    const spy = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) links2.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
    }), { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main > section").forEach(s => spy.observe(s));


    /* Opening, profiles, episodes, posters, intro reel */
    const who = $("#who"),
        main = $("main"),
        intro = $("#intro");
    const names = { about: "About me", journey: "My journey", originals: "Originals", projects: "Live demos", picks: "Top 10", resume: "Resume", cloud: "Cloud", contact: "Contact" };
    const orders = { recruiter: "resume originals projects picks about journey cloud contact", developer: "originals projects picks cloud about journey resume contact", friend: "about journey originals projects picks resume cloud contact" };
    const pick = k => {
        const ids = orders[k].split(" ");
        ids.forEach(id => main.append(document.getElementById(id)));
        $("#cont").innerHTML = ids.map((id, i) => `<a class="card2" href="#${id}" data-s="${id}"><small>Episode ${i + 1}</small><b>${names[id]}</b><u><em></em></u></a>`).join("");
        who.hidden = true;
        store("viewer", k);
        progress();
    };

    function progress() {
        document.querySelectorAll("[data-s]").forEach(a => {
            const r = document.getElementById(a.dataset.s).getBoundingClientRect();
            a.querySelector("em").style.width = Math.max(4, Math.min(100, (innerHeight - r.top) / r.height * 100)) + "%";
        });
    }
    const open = () => { if (still) return;
        intro.hidden = false;
        setTimeout(() => intro.hidden = true, 2600); };
    who.querySelectorAll("button").forEach(b => b.onclick = () => { pick(b.dataset.who);
        scrollTo({ top: 0, behavior: "instant" }); });
    $("#switch").onclick = () => who.hidden = false;
    $("#replay").onclick = () => { scrollTo(0, 0);
        who.hidden = false;
        open(); };
    if (orders[store("viewer")]) pick(store("viewer"));
    else { pick("friend");
        store("viewer", "");
        who.hidden = false;
        open(); }

    document.querySelectorAll(".rail").forEach(r => {
        const wrap = document.createElement("div");
        wrap.className = "wraprail";
        r.before(wrap);
        wrap.append(r);
        for (const [c, t, d] of[["prev", "‹", -1], ["next", "›", 1]]) {
            const b = document.createElement("button");
            b.className = "arrow " + c;
            b.textContent = t;
            b.setAttribute("aria-label", c);
            b.onclick = () => r.scrollBy({ left: d * r.clientWidth * .8, behavior: "smooth" });
            wrap.append(b);
        }
    });

    const modal = $("#modal");
    document.querySelectorAll("[data-project]").forEach(p => p.onclick = () => {
        modal.dataset.k = p.dataset.project;
        modal.querySelector(".art").className = "art p-" + p.dataset.project;
        modal.querySelector("h2").textContent = p.dataset.title;
        modal.querySelector(".d").textContent = p.dataset.text;
        modal.querySelector(".t").textContent = p.dataset.tech;
        modal.showModal();
    });
    $("#close").onclick = () => modal.close();
    $("#run").onclick = () => { modal.close();
        document.querySelector(`[data-app="${modal.dataset.k}"]`).click();
        $("#demo").scrollIntoView(); };

    const slides = [
        ["Shrijan Prajapati", "From Nepal. Based in Sydney."],
        ["The study", "Bachelor of Business Information Systems"],
        ["The toolkit", "Python · Java · SQL · Docker · Power BI"],
        ["The originals", "Student records, hotel booking and library"],
        ["Next episode", "Cloud, data and AI"]
    ];
    const reel = $("#reel");
    let timer, n;
    const slide = () => { if (n >= slides.length) return reel.close(); const box = reel.querySelector("div");
        box.querySelector("h2").textContent = slides[n][0];
        box.querySelector("p").textContent = slides[n][1];
        box.style.animation = "none";
        box.offsetWidth;
        box.style.animation = "";
        n++; };
    $("#play").onclick = () => { n = 0;
        reel.showModal();
        slide();
        timer = setInterval(slide, 2600); };
    $("#skip").onclick = () => reel.close();
    reel.addEventListener("close", () => clearInterval(timer));

    addEventListener("scroll", () => { $(".top").classList.toggle("solid", scrollY > 40);
        progress(); }, { passive: true });
})();
