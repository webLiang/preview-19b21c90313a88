(function () {
  const phonePortrait = window.matchMedia("(max-width: 600px) and (orientation: portrait)");
  const launchUrl = new URL(location.href);
  const standalone = navigator.standalone === true ||
    window.matchMedia("(display-mode: standalone)").matches;

  if (standalone && !launchUrl.searchParams.has("notitle")) {
    launchUrl.searchParams.set("notitle", "1");
    history.replaceState(history.state, "", launchUrl.href);
  }

  const hideStatus = launchUrl.searchParams.get("notitle") === "1";
  let activeStage;

  function hideBillStatus(stage) {
    const status = stage.querySelector(".bill-status");
    if (status) {
      status.hidden = true;
      stage.classList.add("without-status");
    }

    for (const link of stage.querySelectorAll('.bill-record[href], a[href="bills.html"]')) {
      const url = new URL(link.href);
      url.searchParams.set("notitle", "1");
      link.href = url.href;
    }
  }

  function fit(stage) {
    const viewport = stage.parentElement;
    const widthScale = viewport.clientWidth / stage.offsetWidth;
    const heightScale = window.innerHeight / stage.offsetHeight;
    const scale = phonePortrait.matches ? widthScale : Math.min(widthScale, heightScale);

    stage.style.transform = "scale(" + scale + ")";
    viewport.style.setProperty("--bill-rendered-height", Math.ceil(stage.offsetHeight * scale) + "px");
  }

  window.fitBillStage = function (scope) {
    activeStage = (scope || document).querySelector(".bill-stage");
    if (!activeStage) return;
    if (hideStatus) hideBillStatus(activeStage);
    fit(activeStage);
  };

  window.addEventListener("resize", function () {
    if (activeStage) fit(activeStage);
  });
  window.fitBillStage(document);
})();
