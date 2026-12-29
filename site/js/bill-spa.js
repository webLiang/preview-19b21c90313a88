(function () {
  const root = document.getElementById("spaRoot");
  const proofStylesheet = document.getElementById("proofStylesheet");
  const home = root.firstElementChild.cloneNode(true);
  const pages = {
    home: { file: "bills.html", title: "转账" },
    detail: { file: "bill-detail.html", selector: ".bill-stage", title: "账单详情" },
    proof: { file: "bill-proof.html", selector: ".proof-wrap", title: "交易流水证明" }
  };
  const templates = new Map([["home", home]]);
  const options = new URLSearchParams(location.search);
  const endDate = options.get("end");
  let renderId = 0;
  let renderedHash = location.hash === "#/" ? "#/" : "";

  function readRoute(hash) {
    const [name, id] = hash.replace(/^#\/?/, "").split("/");
    if (name === "detail" || name === "proof") {
      return { name, id: /^\d+$/.test(id) ? id : "1" };
    }
    return { name: "home" };
  }

  function linkRoute(url, currentRoute) {
    if (url.origin !== location.origin) return null;
    const directory = new URL("./", location.href).pathname;
    if (!url.pathname.startsWith(directory)) return null;

    switch (url.pathname.slice(directory.length)) {
      case pages.home.file:
        return readRoute(url.hash);
      case pages.detail.file:
        return { name: "detail", id: url.searchParams.get("id") || "1" };
      case pages.proof.file:
        return { name: "proof", id: currentRoute.id || "1" };
      default:
        return null;
    }
  }

  function routeHash(route) {
    return route.id ? "#/" + route.name + "/" + route.id : "#/";
  }

  function directUrl(route) {
    const url = new URL(pages[route.name].file, location.href);
    if (route.name === "detail") url.searchParams.set("id", route.id);
    if (endDate) url.searchParams.set("end", endDate);
    if (options.get("notitle") === "1") url.searchParams.set("notitle", "1");
    return url;
  }

  async function getTemplate(route) {
    if (templates.has(route.name)) return templates.get(route.name);
    const page = pages[route.name];
    const response = await fetch(page.file);
    if (!response.ok) throw new Error("Unable to load " + page.file);
    const documentNode = new DOMParser().parseFromString(await response.text(), "text/html");
    const template = documentNode.querySelector(page.selector);
    if (!template) throw new Error("Missing " + page.selector);
    templates.set(route.name, template);
    return template;
  }

  function fitProof() {
    const pageWidth = 595 * 96 / 72;
    const availableWidth = document.documentElement.clientWidth - 16;
    root.style.setProperty("--proof-scale", Math.min(1, availableWidth / pageWidth));
  }

  async function render() {
    if (location.hash === renderedHash) return;
    renderedHash = location.hash;
    const requestId = ++renderId;
    const route = readRoute(location.hash);
    try {
      const template = await getTemplate(route);
      if (requestId !== renderId) return;

      const isProof = route.name === "proof";
      proofStylesheet.media = isProof ? "all" : "not all";
      root.className = isProof ? "proof-shell" : "bill-viewport";
      root.replaceChildren(template.cloneNode(true));
      if (isProof) {
        const proofNavigation = root.querySelector("#proofNavigation");
        proofNavigation.href = routeHash({ name: "detail", id: route.id });
        proofNavigation.textContent = "返回账单详情";
      }
      document.title = pages[route.name].title;
      window.fitBillStage(root);
      window.initBillClock(root);
      window.initBillDates(root, endDate);
      if (route.name === "detail") window.initBillDetail(root, route.id);
      if (isProof) fitProof();
      window.scrollTo(0, 0);
    } catch (error) {
      if (requestId !== renderId) return;
      console.error(error);
      location.replace(directUrl(route));
    }
  }

  document.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.target.closest("a[href]");
    if (!link || !root.contains(link)) return;
    const route = linkRoute(new URL(link.href), readRoute(location.hash));
    if (!route) return;

    event.preventDefault();
    const hash = routeHash(route);
    const currentHash = location.hash || "#/";
    if (hash === currentHash) return;

    if (link.id === "proofNavigation" || link.classList.contains("detail-back")) {
      if (history.state?.billPreviousRoute === hash) {
        history.back();
        return;
      }
      history.replaceState(null, "", hash);
    } else {
      history.pushState({ billPreviousRoute: currentHash }, "", hash);
    }
    render();
  });

  window.addEventListener("popstate", render);
  window.addEventListener("hashchange", render);
  window.addEventListener("resize", function () {
    if (readRoute(location.hash).name === "proof") fitProof();
  });

  if (location.hash && location.hash !== "#/") render();
})();
