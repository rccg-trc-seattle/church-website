const header = document.querySelector(".nav");
const menuButton = document.querySelector(".burger");
const menu = document.getElementById("site-nav");

if (header) {
  const markScrolled = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  markScrolled();
  window.addEventListener("scroll", markScrolled, { passive: true });
}

if (header && menuButton && menu) {
  const backdrop = document.createElement("div");
  backdrop.className = "nav-backdrop";
  backdrop.hidden = true;
  document.body.appendChild(backdrop);
  let openedAtY = 0;

  const isOpen = () => menuButton.getAttribute("aria-expanded") === "true";
  const setMenu = open => {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    backdrop.hidden = !open;
    if (open) openedAtY = window.scrollY;
  };

  menuButton.addEventListener("click", () => setMenu(!isOpen()));
  menu.addEventListener("click", event => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", event => {
    if (isOpen() && !menu.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && isOpen()) {
      setMenu(false);
      menuButton.focus();
    }
  });
  // Small threshold so mobile browser toolbar resizing doesn't close the menu.
  window.addEventListener("scroll", () => {
    if (isOpen() && Math.abs(window.scrollY - openedAtY) > 24) setMenu(false);
  }, { passive: true });
  window.matchMedia("(min-width: 901px)").addEventListener("change", event => {
    if (event.matches && isOpen()) setMenu(false);
  });
}

const dock = document.querySelector(".dock");
if (dock) {
  // Keep the bar out of the way until the service details at the top are readable.
  const keyDetails = document.querySelector(".hero .facts, .visit-details");
  const spied = [...dock.querySelectorAll('a[href^="#"]')]
    .map(link => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter(item => item.section);

  const updateDock = () => {
    if (keyDetails) {
      dock.classList.toggle("is-hidden", keyDetails.getBoundingClientRect().bottom > window.innerHeight - dock.offsetHeight - 10);
    }
    const line = window.innerHeight * 0.4;
    spied.forEach(({ link, section }) => {
      const box = section.getBoundingClientRect();
      const current = box.top <= line && box.bottom > line;
      link.classList.toggle("on", current);
      if (current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  updateDock();
  window.addEventListener("scroll", updateDock, { passive: true });
  window.addEventListener("resize", updateDock);
  window.addEventListener("load", updateDock);
}

const year = document.getElementById("yr");
if (year) year.textContent = new Date().getFullYear();

document.querySelectorAll("[data-copy]").forEach(button => {
  const label = button.textContent;
  let resetLabel;
  button.addEventListener("click", async () => {
    const status = document.querySelector(".copy-status");
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      status.textContent = "Zelle email copied.";
      button.textContent = "Copied ✓";
      clearTimeout(resetLabel);
      resetLabel = setTimeout(() => { button.textContent = label; }, 2500);
    } catch (error) {
      console.error("Could not copy giving email:", error);
      status.textContent = "Copy didn't work. Select the Zelle email above and copy it manually.";
    }
  });
});

const prayerForm = document.querySelector("form#pray");
if (prayerForm) {
  prayerForm.addEventListener("submit", event => {
    event.preventDefault();
    const name = prayerForm.elements.name.value.trim();
    const request = prayerForm.elements.request.value.trim();
    if (!request) {
      prayerForm.elements.request.setCustomValidity("Please enter a prayer request.");
      prayerForm.elements.request.reportValidity();
      return;
    }
    const body = [
      name ? `First name: ${name}` : "",
      request,
      document.getElementById("pastor-contact").checked ? "I'd like a pastor to reach out by email." : ""
    ].filter(Boolean).join("\n\n");
    window.location.href = `mailto:rccgtherockcenterseattle@gmail.com?subject=Prayer%20request&body=${encodeURIComponent(body)}`;
    prayerForm.querySelector(".form-status").textContent = "Your request has not been sent by this website. Review and send it in your email app, or use the direct email link below.";
  });
  prayerForm.elements.request.addEventListener("input", () => {
    prayerForm.elements.request.setCustomValidity("");
  });
}

document.querySelectorAll(".calendar-link").forEach(button => {
  button.addEventListener("click", () => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date());
    const part = type => parts.find(item => item.type === type).value;
    const date = new Date(Date.UTC(Number(part("year")), Number(part("month")) - 1, Number(part("day"))));
    const day = Number(button.dataset.day);
    let daysAhead = (day - date.getUTCDay() + 7) % 7;
    if (daysAhead === 0 && button.dataset.time <= part("hour") + part("minute") + part("second")) daysAhead = 7;
    date.setUTCDate(date.getUTCDate() + daysAhead);
    const stamp = date.toISOString().slice(0, 10).replaceAll("-", "");
    const escape = text => text.replaceAll("\\", "\\\\").replaceAll("\n", "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TRC Seattle//Gatherings//EN",
      "BEGIN:VTIMEZONE", "TZID:America/Los_Angeles",
      "BEGIN:DAYLIGHT", "DTSTART:20070311T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
      "TZOFFSETFROM:-0800", "TZOFFSETTO:-0700", "END:DAYLIGHT",
      "BEGIN:STANDARD", "DTSTART:20071104T020000", "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
      "TZOFFSETFROM:-0700", "TZOFFSETTO:-0800", "END:STANDARD", "END:VTIMEZONE",
      "BEGIN:VEVENT", `UID:trc-weekly-${day}-${button.dataset.time}@rccgtrcseattle.org`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
      `DTSTART;TZID=America/Los_Angeles:${stamp}T${button.dataset.time}`,
      ...(button.dataset.end ? [`DTEND;TZID=America/Los_Angeles:${stamp}T${button.dataset.end}`] : []),
      `RRULE:FREQ=WEEKLY;BYDAY=${["SU", "MO", "TU", "WE", "TH", "FR", "SA"][day]}`,
      `SUMMARY:${escape(button.dataset.name)}`, `LOCATION:${escape(button.dataset.location)}`,
      "END:VEVENT", "END:VCALENDAR"
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `trc-${day}-${stamp}.ics`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
});
