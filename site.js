// 새싹 공방 공통 스크립트 (한국어·일본어 페이지가 함께 씀)

// 연락 방법이 정해지면 여기 한 곳만 채운다. 두 언어 페이지에 모두 적용된다.
// 예) 카카오톡 채널 주소 'https://pf.kakao.com/...' 또는 전화 'tel:010...'
const CONTACT_URL = "";

(() => {
  const lang = document.documentElement.lang === "ja" ? "ja" : "ko";
  const T = {
    ko: {
      pending: "연락 방법을 준비하고 있어요. 곧 이 버튼으로 바로 연결해 드릴게요.",
      ready: "문의는 위 버튼으로 받아요",
    },
    ja: {
      pending: "お問い合わせ方法を準備しています。まもなく、このボタンから直接つながるようにします。",
      ready: "お問い合わせは上のボタンから受け付けています",
    },
  }[lang];

  // 문의 버튼
  const btn = document.getElementById("contact-btn");
  const status = document.getElementById("contact-status");
  const foot = document.getElementById("contact-foot");
  if (btn) {
    if (CONTACT_URL) {
      btn.href = CONTACT_URL;
      if (CONTACT_URL.startsWith("http")) { btn.target = "_blank"; btn.rel = "noopener"; }
      if (foot) foot.textContent = T.ready;
    } else {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        if (status) status.textContent = T.pending;
      });
    }
  }

  // 공지사항: notices.json 은 사이트 맨 위 폴더에 하나만 둔다.
  // 한 줄 형식: { "id": "2026-12-20-1", "date": "2026-12-20", "title": "제목", "body": "내용",
  //              "title_ja": "일본어 제목(선택)", "body_ja": "일본어 내용(선택)" }
  // 일본어가 없으면 일본어 페이지에도 한국어 글이 그대로 보인다.
  const home = document.getElementById("home-notices");
  const full = document.getElementById("notice-list");
  if (!home && !full) return;

  const src = new URL("notices.json", document.currentScript ? document.currentScript.src : location.href);
  const pick = (n, key) => (lang === "ja" && n[key + "_ja"]) || n[key] || "";
  const fmt = (d) => String(d).replaceAll("-", ".");
  const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text != null) el.textContent = text; return el; };

  fetch(src, { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : []))
    .then((rows) => {
      rows = (Array.isArray(rows) ? rows : []).sort((a, b) => String(b.date).localeCompare(String(a.date)));
      if (!rows.length) return;

      if (home) {
        for (const n of rows.slice(0, 3)) {
          const a = make("a", "n-link");
          a.href = "notices.html#" + encodeURIComponent(n.id);
          const tm = make("time", null, fmt(n.date)); tm.dateTime = n.date;
          a.append(make("span", "n-title", pick(n, "title")), tm);
          const li = make("li"); li.append(a); home.append(li);
        }
        home.hidden = false;
        document.getElementById("home-notices-empty").hidden = true;
      }

      if (full) {
        const open = decodeURIComponent(location.hash.slice(1));
        for (const n of rows) {
          const det = make("details"); det.id = n.id;
          if (n.id === open) det.open = true;
          const sum = make("summary");
          const tm = make("time", null, fmt(n.date)); tm.dateTime = n.date;
          sum.append(make("span", "n-title", pick(n, "title")), tm);
          det.append(sum, make("div", "n-body", pick(n, "body")));
          const li = make("li"); li.append(det); full.append(li);
        }
        full.hidden = false;
        document.getElementById("notice-empty").hidden = true;
        if (open) document.getElementById(open)?.scrollIntoView();
      }
    })
    .catch(() => {});
})();
