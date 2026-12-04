(function () {
  "use strict";

  var adScripts = [
    "https://afders.org/1/5f19f3f76814206508a66e630d26488d",
    "https://bicea.org/14/5913d5262d78db6d872510ee6790d220"
  ];

  adScripts.forEach(function (src) {
    var script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    document.body.appendChild(script);
  });
})();
