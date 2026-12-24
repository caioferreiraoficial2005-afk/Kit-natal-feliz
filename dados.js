// O pedido é gravado no banco antes do pagamento. A chave abaixo é pública e só permite gravar, nunca ler.
var Kit = (function(){
  var CHAVE = 'kit-papai-noel', memoria = {};
  var URL_BANCO = 'https://iykghxzccuewgtsexbga.supabase.co/rest/v1/rpc/registrar_pedido';
  var CHAVE_PUBLICA = 'sb_publishable_QQ2t0qB3X1-sLextPprchw_-9wSuys7';
  function novoId(){
    if(window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function(){ return (Math.random() * 16 | 0).toString(16); });
  }
  return {
    whatsapp: '5582981401405',
    ler: function(){ try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch(e){ return memoria; } },
    salvar: function(d){ memoria = d; try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch(e){} },
    nome: function(n){
      return n.toLocaleLowerCase('pt-BR').split(/\s+/).map(function(w,i){
        return i && /^(de|da|do|das|dos|e)$/.test(w) ? w : w.charAt(0).toLocaleUpperCase('pt-BR') + w.slice(1);
      }).join(' ');
    },
    flexao: function(t, d){ return t.replace(/\{g\}/g, d.g || 'o').replace(/\{ao\}/g, d.g === 'a' ? 'ona' : 'ão'); },
    conquistas: function(d){ return (d.conquistas || []).concat(d.outra || []).map(function(t){ return Kit.flexao(t, d); }); },
    jeito: function(d){ return (d.jeito || []).map(function(t){ return Kit.flexao(t, d); }); },
    enviar: function(d, checkout){
      // cada criança é um pedido próprio
      if(!d.id || d.idDe !== d.nome){ d.id = novoId(); d.idDe = d.nome; d.codigo = ''; }
      Kit.salvar(d);
      return fetch(URL_BANCO, {
        method: 'POST', keepalive: true,
        headers: { apikey: CHAVE_PUBLICA, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p: { id: d.id, responsavel: d.responsavel, whatsapp: d.whatsapp, crianca: d.nome, genero: d.g === 'a' ? 'menina' : 'menino',
          idade: d.idade, conquistas: Kit.conquistas(d), jeito: Kit.jeito(d), conselho: d.conselho, presentes: d.presentes, promessa: d.promessa, recado: d.recado, checkout: !!checkout } })
      }).then(function(r){ return r.ok ? r.json() : null; }).then(function(c){ if(c){ d.codigo = c; Kit.salvar(d); } return c; }).catch(function(){ return null; });
    },
    curto: function(t){
      t = t.replace(/[.!\s]+$/, '').replace(/\s+/g, ' ');
      t = t.charAt(0).toLocaleLowerCase('pt-BR') + t.slice(1);
      return t.length > 60 ? t.slice(0, 57).replace(/\s\S*$/, '') + '…' : t;
    },
    preencher: function(d){
      var por = {
        '[data-nome]': d.nome || '',
        '[data-g]': d.g || 'o',
        '[data-ele]': d.g === 'a' ? 'ela' : 'ele',
        '[data-ao]': d.g === 'a' ? 'ona' : 'ão',
        '[data-conquista]': Kit.curto(Kit.conquistas(d)[0] || '')
      };
      Object.keys(por).forEach(function(s){
        document.querySelectorAll(s).forEach(function(el){ el.textContent = por[s]; });
      });
    },
    mensagem: function(d){
      return ['Oi! Acabei de comprar o Kit do Papai Noel.', '',
'Pedido: ' + (d.codigo || 'sem código'),
        'Criança: ' + d.nome + ', ' + d.idade + ' anos (' + (d.g === 'a' ? 'menina' : 'menino') + ')',
        'Conquistas: ' + Kit.conquistas(d).join(', '),
        'Jeito: ' + Kit.jeito(d).join(', '),
        'Conselho: ' + d.conselho,
        'Pediu: ' + d.presentes,
        'O Papai Noel pode dizer: ' + d.promessa,
        'Mais: ' + (d.recado || 'nada')].join('\n');
    }
  };
})();
