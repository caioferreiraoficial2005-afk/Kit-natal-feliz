// Dados da criança: ficam só no aparelho da pessoa, até ela mandar pelo WhatsApp.
var Kit = (function(){
  var CHAVE = 'kit-papai-noel', memoria = {};
  return {
    whatsapp: '5582981401405',
    ler: function(){ try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch(e){ return memoria; } },
    salvar: function(d){ memoria = d; try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch(e){} },
    nome: function(n){
      return n.toLocaleLowerCase('pt-BR').split(/\s+/).map(function(w,i){
        return i && /^(de|da|do|das|dos|e)$/.test(w) ? w : w.charAt(0).toLocaleUpperCase('pt-BR') + w.slice(1);
      }).join(' ');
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
        '[data-conquista]': Kit.curto(d.conquista || '')
      };
      Object.keys(por).forEach(function(s){
        document.querySelectorAll(s).forEach(function(el){ el.textContent = por[s]; });
      });
    },
    mensagem: function(d){
      return ['Oi! Acabei de comprar o Kit do Papai Noel.', '',
        'Criança: ' + d.nome + ' (' + (d.g === 'a' ? 'menina' : 'menino') + ')',
        'Idade: ' + d.idade,
        'O que pediu: ' + d.presentes,
        'O que fez de bom este ano: ' + d.conquista,
        'O Papai Noel pode prometer: ' + (d.promessa || 'nada específico'), '',
        'E-mail da compra: '].join('\n');
    }
  };
})();
