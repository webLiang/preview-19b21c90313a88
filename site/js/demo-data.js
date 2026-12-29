(function () {
  const records = [
    { id: "1", name: "示例商户 A", amount: 38.50, daysAgo: 1, hour: 15, minute: 42 },
    { id: "2", name: "示例商户 B", amount: 72.00, daysAgo: 3, hour: 9, minute: 23 },
    { id: "3", name: "示例商户 C", amount: 24.90, daysAgo: 6, hour: 16, minute: 50 },
    { id: "4", name: "示例商户 D", amount: 18.00, daysAgo: 8, hour: 11, minute: 5 }
  ];

  const number = new Intl.NumberFormat("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const pad = value => String(value).padStart(2, "0");
  const dateText = date => [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
  const timeText = date => [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())].join(":");
  const timestamp = date => dateText(date) + " " + timeText(date);

  for (const record of records) {
    const date = new Date();
    date.setDate(date.getDate() - record.daysAgo);
    date.setHours(record.hour, record.minute, 0, 0);
    record.date = date;
  }

  function fillRecord(scope, record, full) {
    for (const field of scope.querySelectorAll("[data-demo-name]")) field.textContent = record.name;
    scope.querySelector("[data-demo-amount]").textContent = "-" + number.format(record.amount);
    scope.querySelector("[data-demo-date]").textContent = full
      ? timestamp(record.date)
      : dateText(record.date).slice(5) + " " + timeText(record.date).slice(0, 5);
  }

  function renderList(scope, card) {
    const search = scope.querySelector("[data-demo-search]");
    const end = scope.querySelector("[data-demo-end]");
    const template = card.querySelector("[data-demo-record]");
    scope.querySelector(".bill-range").textContent =
      dateText(records[records.length - 1].date) + " 至 " + dateText(new Date());

    function filterRecords() {
      for (const row of card.querySelectorAll(".bill-record")) row.remove();
      const query = search.value.trim().toLowerCase();
      const shown = records.filter(record => record.name.toLowerCase().includes(query));
      for (const record of shown) {
        const fragment = template.content.cloneNode(true);
        const link = fragment.firstElementChild;
        const url = new URL("bill-detail.html", location.href);
        url.searchParams.set("id", record.id);
        const notitle = new URLSearchParams(location.search).get("notitle");
        if (notitle === "1") url.searchParams.set("notitle", notitle);
        link.href = url.href;
        fillRecord(link, record, false);
        card.append(fragment);
      }
      scope.querySelector("[data-demo-total]").textContent =
        "支出 " + number.format(shown.reduce((sum, record) => sum + record.amount, 0));
      end.textContent = shown.length ? "到底了" : "没有找到对应账单";
      end.style.top = (530 + 294 * shown.length) + "px";
      card.hidden = shown.length === 0;
    }

    search.oninput = filterRecords;
    filterRecords();
  }

  function renderProof(scope, body) {
    body.replaceChildren();
    for (const record of records) {
      const row = body.insertRow();
      for (const content of [record.name, "支出", number.format(record.amount), timestamp(record.date)]) {
        row.insertCell().textContent = content;
      }
    }
    function setGeneratedTime() {
      const date = new Date();
      scope.querySelector("[data-demo-proof-number]").textContent = "DEMO-" + dateText(date);
      scope.querySelector("[data-demo-proof-date]").textContent = timestamp(date);
    }
    setGeneratedTime();
    scope.querySelector("[data-demo-print]").onclick = function () {
      setGeneratedTime();
      window.print();
    };
  }

  window.initBillDates = function (scope) {
    const card = scope.querySelector(".demo-records");
    if (card) renderList(scope, card);
    const proof = scope.querySelector("[data-demo-proof-records]");
    if (proof) renderProof(scope, proof);
  };

  window.initBillDetail = function (scope, id) {
    const hero = scope.querySelector(".detail-hero");
    if (!hero) return;
    const record = records.find(candidate => candidate.id === id) || records[0];
    fillRecord(hero, record, true);
    hero.querySelector("[data-demo-reference]").textContent = "DEMO-00" + record.id;
  };

  window.initBillDates(document);
  window.initBillDetail(document, new URLSearchParams(location.search).get("id"));
})();
