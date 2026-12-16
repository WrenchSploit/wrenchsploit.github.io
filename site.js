const $ = (id) => document.getElementById(id);
const themes = ["orange", "amber", "purple"];
let theme = 0;
try {
  theme = Math.max(
    0,
    themes.indexOf(localStorage.getItem("ws-industrial-theme")),
  );
  document.body.classList.toggle(
    "scanlines",
    localStorage.getItem("ws-scan") === "1",
  );
} catch {}
function paint() {
  document.body.dataset.theme = themes[theme];
  $("theme").textContent = "CRT: " + themes[theme];
}
paint();
$("theme").onclick = () => {
  theme = (theme + 1) % themes.length;
  paint();
  try {
    localStorage.setItem("ws-industrial-theme", themes[theme]);
  } catch {}
};
$("scan").onclick = () => {
  let on = document.body.classList.toggle("scanlines");
  try {
    localStorage.setItem("ws-scan", on ? "1" : "0");
  } catch {}
};
if ($("search")) {
  const filter = () => {
    let n = 0;
    document.querySelectorAll(".entry").forEach((e) => {
      e.hidden = !e.dataset.search
        .toLowerCase()
        .includes($("search").value.toLowerCase());
      if (!e.hidden) n++;
    });
    $("count").textContent = n + " entries";
  };
  $("search").value =
    new URLSearchParams(location.search).get("category") || "";
  $("search").oninput = filter;
  filter();
}
if ($("shell")) {
  const out = $("console");
  function log(s) {
    out.textContent += "\n" + s;
    out.scrollTop = out.scrollHeight;
  }
  function toggle() {
    $("game").hidden = !$("game").hidden;
    if (!$("game").hidden && !$("board").children.length) start();
  }
  $("minimize").onclick = toggle;
  $("shell").onsubmit = (e) => {
    e.preventDefault();
    let c = $("cmd").value.trim().toLowerCase();
    $("cmd").value = "";
    if (!c) return;
    log("guest:~$ " + c);
    switch (c) {
      case "help":
        log(
          "help · whoami · ls · cat about.txt · notes · projects · theme · clear · minesweeper",
        );
        break;
      case "whoami":
        log("guest");
        break;
      case "ls":
        log("about.txt  notes/  projects/");
        break;
      case "cat about.txt":
        log("Former mechanic. Sysadmin. Always learning.");
        break;
      case "notes":
      case "archive":
        location.href = "archive.html";
        break;
      case "projects":
        location.href = "projects.html";
        break;
      case "theme":
        $("theme").click();
        break;
      case "clear":
        out.textContent = "";
        break;
      case "minesweeper":
        toggle();
        break;
      default:
        log("Unknown command. Type help.");
    }
  };
  let mines, seen, done;
  function start() {
    mines = new Set();
    while (mines.size < 4) mines.add(Math.floor(Math.random() * 25));
    seen = new Set();
    done = false;
    $("board").replaceChildren();
    $("gameStatus").textContent =
      "Reveal 21 safe squares. Right-click to flag.";
    for (let i = 0; i < 25; i++) {
      let b = document.createElement("button");
      b.textContent = "·";
      b.setAttribute("aria-label", "Square " + (i + 1));
      b.onclick = () => reveal(i);
      b.oncontextmenu = (e) => {
        e.preventDefault();
        if (!done && !seen.has(i))
          b.textContent = b.textContent === "⚑" ? "·" : "⚑";
      };
      $("board").append(b);
    }
  }
  function reveal(i) {
    let b = $("board").children[i];
    if (done || seen.has(i) || b.textContent === "⚑") return;
    if (mines.has(i)) {
      done = true;
      for (let m of mines) $("board").children[m].textContent = "×";
      $("gameStatus").textContent = "Game over. Try again.";
      return;
    }
    seen.add(i);
    let n = [...mines].filter(
      (m) =>
        Math.abs((m % 5) - (i % 5)) <= 1 &&
        Math.abs(Math.floor(m / 5) - Math.floor(i / 5)) <= 1,
    ).length;
    b.textContent = n || "0";
    b.disabled = true;
    if (seen.size === 21) {
      done = true;
      $("gameStatus").textContent = "All clear. You win.";
    }
  }
  $("reset").onclick = start;
}
