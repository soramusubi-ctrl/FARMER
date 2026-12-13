// 全コースをHTMLに残し、スクリプトが動くときだけ季節を切り替える。
function setupCourses(month) {
  const picker = document.getElementById("season-picker");
  const buttons = [...picker.querySelectorAll("button")];
  const courses = buttons.map(button => document.getElementById(button.getAttribute("aria-controls")));
  const initialSeason = month >= 11 || month <= 3 ? "winter" :
    month <= 5 ? "spring" : month <= 8 ? "summer" : "autumn";

  function showCourse(id) {
    courses.forEach((course, i) => {
      const selected = course.id === id;
      course.hidden = !selected;
      buttons[i].setAttribute("aria-pressed", String(selected));
    });
  }

  function followCourseLink() {
    const target = courses.find(course => location.hash === "#" + course.id);
    if (!target) return false;
    showCourse(target.id);
    document.getElementById("courses").scrollIntoView({ behavior: "instant" });
    return true;
  }

  picker.hidden = false;
  if (!followCourseLink()) showCourse(initialSeason + "-course");
  buttons.forEach(button => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("aria-controls");
      showCourse(id);
      // 表示位置を変えず、選択した季節をURLに残す。
      history.replaceState(null, "", "#" + id);
    });
  });
  window.addEventListener("hashchange", followCourseLink);
  // 同じ季節へのリンクを再度押したときは hashchange が発生しない。
  document.querySelectorAll('a[href$="-course"]').forEach(link => {
    link.addEventListener("click", event => {
      if (link.hash === location.hash) {
        event.preventDefault();
        followCourseLink();
      }
    });
  });
}

function setupScrollSpy() {
  const nav = document.querySelector(".top-nav");
  const links = [...nav.querySelectorAll("a")];
  const sections = [...document.querySelectorAll("main, main > section[id]")];
  let current;
  function highlight() {
    const top = nav.closest("header").offsetHeight + 28;
    const visible = sections.filter(section => section.getBoundingClientRect().top <= top).pop();
    const active = links.find(link => link.hash === "#" + visible?.id) || links.at(-1);
    if (current === active) return;
    current = active;
    links.forEach(link => {
      link.classList.toggle("is-active", link === active);
      if (link === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  highlight();
  window.addEventListener("scroll", highlight, { passive: true });
  window.addEventListener("resize", highlight);
}

// 日本時間の月を初期表示に使用。時期を過ぎた告知から開通日は推定しない。
const calendar = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit"
}).formatToParts(new Date());
const year = Number(calendar.find(part => part.type === "year").value);
const month = Number(calendar.find(part => part.type === "month").value);
const period = document.getElementById("closure-period");
if (year * 100 + month > Number(period.dataset.reviewAfter)) {
  period.textContent = "閉鎖・再開通の最新情報をご確認ください";
  const notice = document.querySelector("#winter .sources a");
  notice.href = "https://konanmachi.com/郡山布引風の高原情報/";
  notice.textContent = "布引高原のお知らせ";
}
setupCourses(month);
setupScrollSpy();
