(function () {
  var cleanup;

  window.initBillClock = function (scope) {
    if (cleanup) cleanup();

    var clock = (scope || document).querySelector(".bill-status:not([hidden]) #billClock");
    if (!clock) return;

    function render() {
      var now = new Date();
      var hours = String(now.getHours()).padStart(2, "0");
      var minutes = String(now.getMinutes()).padStart(2, "0");
      var value = hours + ":" + minutes;
      clock.textContent = value;
      clock.dateTime = now.toISOString();
      clock.setAttribute("aria-label", "当前时间 " + value);
    }

    render();
    var timer = window.setInterval(render, 1000);
    cleanup = function () { window.clearInterval(timer); };
  };

  window.initBillClock(document);
})();
