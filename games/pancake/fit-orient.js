/* fit-audit: on phones this game asks for upright; iPad and desktop keep both ways.
   External file because the page CSP only allows scripts from 'self'. */
(function () {
  var A = window.Arcade;
  if (A && A.Orient && A.Orient.want) {
    var phone = Math.min(screen.width || 9999, screen.height || 9999) < 600;
    A.Orient.want(phone ? 'upright' : 'any');
  }
})();
