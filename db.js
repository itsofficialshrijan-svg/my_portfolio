// Three small database apps running real SQL (SQLite compiled to JavaScript) in the browser.
(() => {
  const KEY = "sp-portfolio-db-v2";
  const SCHEMA = `
CREATE TABLE students(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, course TEXT NOT NULL, mark INTEGER NOT NULL CHECK(mark BETWEEN 0 AND 100));
CREATE TABLE rooms(number INTEGER PRIMARY KEY, type TEXT NOT NULL, rate INTEGER NOT NULL CHECK(rate>0));
CREATE TABLE bookings(id INTEGER PRIMARY KEY, room INTEGER NOT NULL REFERENCES rooms(number), guest TEXT NOT NULL, check_in TEXT NOT NULL, check_out TEXT NOT NULL, CHECK(check_out>check_in));
CREATE TABLE books(id INTEGER PRIMARY KEY, title TEXT NOT NULL, author TEXT NOT NULL, copies INTEGER NOT NULL CHECK(copies>=0));
CREATE TABLE members(id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE loans(id INTEGER PRIMARY KEY, book INTEGER NOT NULL REFERENCES books(id), member INTEGER NOT NULL REFERENCES members(id), due TEXT NOT NULL, returned TEXT);
INSERT INTO students(name,email,course,mark) VALUES ('Ram','ram@example.com','Business Information Systems',82),('Hari','hari@example.com','Information Technology',67),('Sita','sita@example.com','Accounting',91);
INSERT INTO rooms VALUES (101,'Standard',120),(102,'Standard',120),(201,'Deluxe',180),(202,'Deluxe',180),(301,'Harbour Suite',320);
INSERT INTO bookings(room,guest,check_in,check_out) VALUES (201,'Sita',date('now','localtime'),date('now','localtime','+3 day'));
INSERT INTO books(title,author,copies) VALUES ('Database System Concepts','Silberschatz',3),('Clean Code','Robert C. Martin',2),('Learning SQL','Alan Beaulieu',1);
INSERT INTO members(name) VALUES ('Ram'),('Hari'),('Sita');
INSERT INTO loans(book,member,due) VALUES (3,1,date('now','localtime','-2 day'));
`;

  let SQL, db;
  const qSel = (s, el = document) => el.querySelector(s);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const log = [];

  function bytesToBase64(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function save() {
    if (!db) return;
    try {
      localStorage.setItem(KEY, bytesToBase64(db.export()));
    } catch (e) {}
    db.run("PRAGMA foreign_keys=ON"); // export() reopens the database, which resets this
  }

  function load(fresh) {
    let saved = null;
    if (!fresh) {
      try { saved = localStorage.getItem(KEY); } catch (e) {}
    }
    try {
      db = saved ? new SQL.Database(base64ToBytes(saved)) : null;
    } catch (e) {
      db = null;
    }
    if (!db) {
      db = new SQL.Database();
      db.exec(SCHEMA);
    }
    db.run("PRAGMA foreign_keys=ON");
  }

  function q(sql, params = []) {
    const st = db.prepare(sql);
    const out = [];
    st.bind(params);
    while (st.step()) out.push(st.getAsObject());
    st.free();
    log.unshift(sql.replace(/\s+/g, " ").trim() + (params.length ? "  -- " + JSON.stringify(params) : ""));
    log.length = Math.min(log.length, 25);
    return out;
  }

  const table = (rows, action) => !rows.length ? "<p>No rows yet.</p>" :
    `<div class="scroll"><table><tr>${Object.keys(rows[0]).map(k => `<th>${esc(k.replace(/_/g, " "))}</th>`).join("")}${action ? "<th></th>" : ""}</tr>` +
    rows.map(r => `<tr>${Object.values(r).map(v => `<td>${esc(v)}</td>`).join("")}${action ? `<td>${action(r)}</td>` : ""}</tr>`).join("") + "</table></div>";
  const stats = list => `<div class="stats">${list.map(([n, l]) => `<div><b>${esc(n)}</b>${esc(l)}</div>`).join("")}</div>`;
  const field = (label, name, attrs = "") => `<label>${label}<input name="${name}" required ${attrs}></label>`;
  const options = (rows, v, t) => rows.map(r => `<option value="${esc(r[v])}">${esc(r[t])}</option>`).join("");
  const iso = (d = 0) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toLocaleDateString("en-CA"); };

  const APPS = {
    students: {
      form: () => `<form class="row" data-do="addStudent">${field("Name", "name")}${field("Email", "email", 'type="email"')}${field("Course", "course")}${field("Mark (0-100)", "mark", 'type="number" min="0" max="100"')}<button class="primary">Add student</button></form>
      <form class="row" data-live><label>Search name or course<input name="find" type="search"></label></form>`,
      view(find = "") {
        const s = q("SELECT COUNT(*) n, ROUND(AVG(mark),1) avg, MAX(mark) top FROM students")[0];
        const rows = q(`SELECT id, name, email, course, mark, CASE WHEN mark>=85 THEN 'HD' WHEN mark>=75 THEN 'D' WHEN mark>=65 THEN 'C' WHEN mark>=50 THEN 'P' ELSE 'F' END AS grade
        FROM students WHERE name LIKE ? OR course LIKE ? ORDER BY mark DESC`, [`%${find}%`, `%${find}%`]);
        return stats([[s.n, "students"], [s.avg ?? "-", "average mark"], [s.top ?? "-", "top mark"]]) +
          table(rows, r => `<button data-do="editMark" data-id="${r.id}">Edit mark</button> <button data-do="delStudent" data-id="${r.id}">Delete</button>`);
      }
    },
    hotel: {
      form: () => `<form class="row" data-do="book">${field("Guest name", "guest")}${field("Check in", "in", `type="date" min="${iso()}" value="${iso()}"`)}${field("Check out", "out", `type="date" min="${iso(1)}" value="${iso(1)}"`)}<label>Room<select name="room">${q("SELECT number, number||' · '||type||' · $'||rate AS label FROM rooms").map(r => `<option value="${r.number}">${esc(r.label)}</option>`).join("")}</select></label><button class="primary">Book room</button></form>`,
      view() {
        const rooms = q(`SELECT number AS room, type, rate, CASE WHEN EXISTS(SELECT 1 FROM bookings b WHERE b.room=number AND b.check_in<=date('now','localtime') AND b.check_out>date('now','localtime')) THEN 'Occupied' ELSE 'Free' END AS tonight FROM rooms`);
        const bookings = q(`SELECT b.id, b.guest, b.room, b.check_in, b.check_out, '$'||CAST((julianday(b.check_out)-julianday(b.check_in))*r.rate AS INTEGER) AS total FROM bookings b JOIN rooms r ON r.number=b.room ORDER BY b.check_in`);
        return stats([[rooms.filter(r => r.tonight === "Free").length, "rooms free tonight"], [bookings.length, "bookings"]]) + table(rooms) +
          "<h3>Bookings</h3>" + table(bookings, r => `<button data-do="cancel" data-id="${r.id}">Cancel</button>`);
      }
    },
    library: {
      form: () => `<form class="row" data-do="addBook">${field("Title", "title")}${field("Author", "author")}${field("Copies", "copies", 'type="number" min="1" value="1"')}<button>Add book</button></form>
      <form class="row" data-do="lend"><label>Book<select name="book">${options(q("SELECT id,title FROM books ORDER BY title"), "id", "title")}</select></label><label>Member<select name="member">${options(q("SELECT id,name FROM members"), "id", "name")}</select></label><button class="primary">Lend for 14 days</button></form>`,
      view() {
        const books = q(`SELECT b.id, b.title, b.author, b.copies - (SELECT COUNT(*) FROM loans l WHERE l.book=b.id AND l.returned IS NULL) AS available, b.copies FROM books b ORDER BY b.title`);
        const loans = q(`SELECT l.id, b.title, m.name AS member, l.due, CASE WHEN l.due<date('now','localtime') THEN 'Overdue' ELSE 'On loan' END AS status FROM loans l JOIN books b ON b.id=l.book JOIN members m ON m.id=l.member WHERE l.returned IS NULL ORDER BY l.due`);
        return stats([[books.length, "titles"], [loans.length, "on loan"], [loans.filter(l => l.status === "Overdue").length, "overdue"]]) + table(books) +
          "<h3>Open loans</h3>" + table(loans, r => `<button data-do="ret" data-id="${r.id}">Return</button>`);
      }
    }
  };

  const ACTIONS = {
    addStudent: f => { q("INSERT INTO students(name,email,course,mark) VALUES(?,?,?,?)", [f.name.trim(), f.email.trim().toLowerCase(), f.course.trim(), +f.mark]); return "Student added."; },
    editMark: (_, id, btn) => {
      const cell = btn.closest("tr")?.children[4];
      if (!cell) return null;
      if (btn.textContent === "Edit mark") {
        cell.innerHTML = `<input type="number" min="0" max="100" value="${esc(cell.textContent.trim())}" style="width:80px" aria-label="New mark">`;
        btn.textContent = "Save";
        return null;
      }
      const inp = qSel("input", cell);
      const v = inp ? inp.value.trim() : "";
      if (v === "" || Number.isNaN(+v) || +v < 0 || +v > 100) throw new Error("Enter a mark from 0 to 100.");
      q("UPDATE students SET mark=? WHERE id=?", [+v, id]);
      return "Mark updated.";
    },
    delStudent: (_, id) => { q("DELETE FROM students WHERE id=?", [id]); return "Student deleted."; },
    book: f => {
      if (f.out <= f.in) throw new Error("Check out must be after check in.");
      if (q("SELECT 1 FROM bookings WHERE room=? AND check_in<? AND check_out>?", [+f.room, f.out, f.in]).length) throw new Error("That room is already booked for those dates. Pick another room or date.");
      q("INSERT INTO bookings(room,guest,check_in,check_out) VALUES(?,?,?,?)", [+f.room, f.guest.trim(), f.in, f.out]);
      return "Room booked.";
    },
    cancel: (_, id) => { q("DELETE FROM bookings WHERE id=?", [id]); return "Booking cancelled."; },
    addBook: f => { q("INSERT INTO books(title,author,copies) VALUES(?,?,?)", [f.title.trim(), f.author.trim(), +f.copies]); return "Book added."; },
    lend: f => {
      const n = q("SELECT copies-(SELECT COUNT(*) FROM loans WHERE book=books.id AND returned IS NULL) AS n FROM books WHERE id=?", [+f.book])[0].n;
      if (n < 1) throw new Error("No copies left. Return one first.");
      q("INSERT INTO loans(book,member,due) VALUES(?,?,?)", [+f.book, +f.member, iso(14)]);
      return "Book lent.";
    },
    ret: (_, id) => { q("UPDATE loans SET returned=date('now','localtime') WHERE id=?", [id]); return "Book returned."; }
  };

  let current = "students";
  function refresh() {
    const find = qSel("#app [name=find]")?.value || "";
    const out = qSel("#out");
    const sqlLog = qSel("#sqllog");
    if (out) out.innerHTML = APPS[current].view(find);
    if (sqlLog) sqlLog.textContent = log.join("\n");
  }

  function openApp(name) {
    current = name;
    document.querySelectorAll("[data-app]").forEach(b => b.setAttribute("aria-pressed", b.dataset.app === name));
    if (!db) return;
    const appEl = qSel("#app");
    const msgEl = qSel("#msg");
    if (appEl) appEl.innerHTML = APPS[name].form();
    if (msgEl) msgEl.textContent = "";
    refresh();
  }

  function run(action, data, id, btn) {
    const msg = qSel("#msg");
    try {
      const text = ACTIONS[action](data, id, btn);
      if (text === null) return false;
      save();
      if (msg) { msg.className = "msg"; msg.textContent = text; }
      refresh();
      return true;
    } catch (e) {
      if (msg) {
        msg.className = "msg bad";
        msg.textContent = /UNIQUE/.test(e.message) ? "That email is already registered." : /CHECK/.test(e.message) ? "A value is out of range." : e.message;
      }
      return false;
    }
  }

  const demo = qSel("#demo");
  if (demo) {
    demo.addEventListener("submit", e => {
      e.preventDefault();
      const f = e.target;
      if (f.id === "console") {
        const sql = f.sql.value.trim();
        const resEl = qSel("#result");
        if (!/^(select|with)\b/i.test(sql)) {
          if (resEl) resEl.textContent = "This console is read only. Start with SELECT or WITH.";
          return;
        }
        let copy;
        try { // run on a throwaway copy so nothing typed here can change the saved data
          copy = new SQL.Database(db.export());
          db.run("PRAGMA foreign_keys=ON");
          const r = copy.exec(sql)[0];
          if (resEl) resEl.innerHTML = r ? table(r.values.slice(0, 100).map(v => Object.fromEntries(r.columns.map((c, i) => [c, v[i]])))) : "No rows.";
        } catch (err) {
          if (resEl) resEl.textContent = err.message;
        } finally {
          copy?.close();
        }
        return;
      }
      if (f.dataset.do && run(f.dataset.do, Object.fromEntries(new FormData(f)))) {
        if (f.dataset.do === "addBook") {
          const text = qSel("#msg")?.textContent || "";
          openApp("library");
          if (qSel("#msg")) qSel("#msg").textContent = text;
        } else if (current === "students") {
          f.reset();
        }
      }
    });

    demo.addEventListener("input", e => { if (e.target.name === "find") refresh(); });
    demo.addEventListener("click", e => {
      const b = e.target.closest("button[data-do]");
      if (b) run(b.dataset.do, null, +b.dataset.id, b);
    });
  }

  document.querySelectorAll("[data-app]").forEach(b => { b.onclick = () => openApp(b.dataset.app); });
  const resetBtn = qSel("#reset");
  if (resetBtn) {
    resetBtn.onclick = () => {
      if (!db) return;
      load(true);
      save();
      openApp(current);
      const msg = qSel("#msg");
      if (msg) msg.textContent = "Sample data restored.";
    };
  }

  if (typeof window.initSqlJs === "function") {
    window.initSqlJs({
      locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/${file}`
    }).then(lib => {
      SQL = lib;
      load();
      openApp(current);
    }).catch(() => {
      const out = qSel("#out");
      if (out) out.textContent = "The database engine could not load. Check your connection and reload.";
    });
  } else {
    const out = qSel("#out");
    if (out) out.textContent = "The database engine could not load. Check your connection and reload.";
  }
})();
