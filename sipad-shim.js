/* Substitui google.script.run, google.script.url e google.script.history fora do Apps Script.
   As chamadas viram POST de texto simples para a entrada JSON da Consulta (doPost), sem credenciais de conta. */
(function () {
  var API = (window.SIPAD_CONFIG && window.SIPAD_CONFIG.API) || '';
  function criar(ok, no) {
    return new Proxy({}, {
      get: function (_, nome) {
        if (nome === 'withSuccessHandler') return function (fn) { return criar(fn, no); };
        if (nome === 'withFailureHandler') return function (fn) { return criar(ok, fn); };
        if (typeof nome !== 'string') return undefined;
        return function () {
          var args = [].slice.call(arguments);
          fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: nome, args: args }), credentials: 'omit', redirect: 'follow' })
            .then(function (r) { return r.json(); })
            .then(function (j) {
              if (j && j.ok) { if (ok) ok(j.data); }
              else if (no) no(new Error((j && j.erro) || 'Erro no servidor.'));
            })
            .catch(function () { if (no) no(new Error('Não foi possível conectar ao servidor. Verifique a internet e tente novamente.')); });
        };
      }
    });
  }
  window.google = { script: {
    run: criar(null, null),
    url: { getLocation: function (cb) { cb({ hash: (location.hash || '').replace(/^#?/, '#'), parameter: {} }); } },
    history: { push: function () {}, replace: function () {}, setChangeHandler: function () {} }
  } };
})();
