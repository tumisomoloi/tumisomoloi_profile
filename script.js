// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Nav shadow on scroll
const nav = document.querySelector(".nav");
window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 20));

// Mobile menu
const menuBtn = document.querySelector(".menu-btn");
const links = document.querySelector(".nav nav");
menuBtn.addEventListener("click", () => {
  links.classList.toggle("open");
  menuBtn.classList.toggle("open");
});
links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  links.classList.remove("open");
  menuBtn.classList.remove("open");
}));

// Reveal sections on scroll
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

// Highlight the nav link for the section in view
const navLinks = links.querySelectorAll("a:not(.nav-cta)");
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("section[id]").forEach(s => sectionObserver.observe(s));

// Soft spotlight on cards that follows the cursor
document.querySelectorAll(".card").forEach(card => {
  card.addEventListener("pointermove", e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--x", `${e.clientX - r.left}px`);
    card.style.setProperty("--y", `${e.clientY - r.top}px`);
  });
});

// Code preview when hovering a language chip
const snippets = {
  "Java": ["Hello.java", `public class Hello {
  public static void main(String[] args) {
    System.out.println("Hello, World!");
  }
}`],
  "Python": ["greet.py", `def greet(name):
    return f"Hello, {name}!"

print(greet("Tumiso"))`],
  "JavaScript": ["greet.js", `const greet = (name) => \`Hello, \${name}!\`;

console.log(greet("Tumiso"));`],
  "React (Vite)": ["Hello.jsx", `export default function Hello({ name }) {
  return <h1>Hello, {name}!</h1>;
}`],
  "HTML": ["index.html", `<section class="hero">
  <h1>Hello, World!</h1>
  <a href="#projects">View my work</a>
</section>`],
  "CSS": ["style.css", `.card:hover {
  transform: translateY(-4px);
  border-color: #5b4cf0;
}`],
  "SQL": ["query.sql", `SELECT name, course
FROM students
WHERE year = 2026
ORDER BY name;`],
  "PL/SQL": ["block.sql", `BEGIN
  FOR s IN (SELECT name FROM students) LOOP
    DBMS_OUTPUT.PUT_LINE(s.name);
  END LOOP;
END;`],
  "MySQL": ["schema.sql", `CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL
);`],
  "PostgreSQL": ["query.sql", `SELECT title, created_at::date
FROM projects
WHERE tags @> ARRAY['python']
LIMIT 5;`],
};

// Tiny highlighter: 1 strings, 2 html tags, 3 numbers/colours, 4 keywords, 5 function calls
const tokenRe = /("(?:[^"\\]|\\.)*"|'[^']*'|`[^`]*`)|(<\/?[a-zA-Z]\w*|(?<!=)\/?>(?=\s|$|<|;))|(#[0-9a-fA-F]{3,6}\b|-?\b\d+(?:px)?\b)|\b(public|class|static|void|def|return|print|const|let|export|default|function|SELECT|FROM|WHERE|ORDER|BY|BEGIN|END|FOR|IN|LOOP|CREATE|TABLE|INT|AUTO_INCREMENT|PRIMARY|KEY|VARCHAR|NOT|NULL|LIMIT|ARRAY)\b|([a-zA-Z_][\w.]*)(?=\()/g;
const escapeHtml = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
function highlight(code) {
  let out = "", last = 0;
  for (const m of code.matchAll(tokenRe)) {
    out += escapeHtml(code.slice(last, m.index));
    const cls = m[1] ? "s" : m[2] ? "t" : m[3] ? "n" : m[4] ? "k" : "f";
    out += `<span class="${cls}">${escapeHtml(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + escapeHtml(code.slice(last));
}

const pop = document.createElement("div");
pop.className = "code-pop";
pop.setAttribute("role", "tooltip");
pop.innerHTML = `<header><i></i><i></i><i></i><span></span></header><pre><code></code></pre>`;
document.body.appendChild(pop);
let currentChip = null;

function showCode(chip) {
  const entry = snippets[chip.textContent.trim()];
  if (!entry) return;
  if (currentChip) currentChip.classList.remove("active");
  currentChip = chip;
  chip.classList.add("active");
  pop.querySelector("header span").textContent = entry[0];
  pop.querySelector("code").innerHTML = highlight(entry[1]);

  const r = chip.getBoundingClientRect();
  const w = pop.offsetWidth, h = pop.offsetHeight;
  const left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), window.innerWidth - w - 12);
  const above = r.top - h - 12;
  pop.style.left = `${left}px`;
  pop.style.top = `${above > 80 ? above : r.bottom + 12}px`;
  pop.classList.add("show");
}
function hideCode() {
  pop.classList.remove("show");
  if (currentChip) currentChip.classList.remove("active");
  currentChip = null;
}

document.querySelectorAll(".lang").forEach(chip => {
  chip.tabIndex = 0;
  chip.addEventListener("mouseenter", () => showCode(chip));
  chip.addEventListener("mouseleave", hideCode);
  chip.addEventListener("focus", () => showCode(chip));
  chip.addEventListener("blur", hideCode);
  chip.addEventListener("click", e => { e.stopPropagation(); showCode(chip); });
});
document.addEventListener("click", hideCode);
window.addEventListener("scroll", () => { if (currentChip) hideCode(); }, { passive: true });
