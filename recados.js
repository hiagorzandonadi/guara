// Recados: tudo que o jogo escreve na tela mora numa coluna só, no canto de cima à esquerda, pequeno e curto. O meio fica livre para jogar.
{
  const { xbind, hcartao, guide } = Z;
  Object.assign(Z, {
    xbind() {
      xbind.call(this); if (save.nohelp === undefined) save.nohelp = true; // a lista de atalhos começa fechada: J abre
      const r = document.createElement('div'); r.id = 'zrec'; $('zprox').after(r); for (const k of ['zfeito', 'zaviso', 'zcart', 'zloc', 'zradio', 'zguia', 'ztoasts']) if ($(k)) r.append($(k));
    },
    // a faixa do próximo passo já diz qual é a missão: o cartão repetido não aparece, e o do capítulo mostra só o nome
    hcartao(a, b, c, d) { if (/^Missão /.test(a)) return; hcartao.call(this, a, b, /^(Capítulo|Feito)/.test(a) ? '' : c, d); },
    // na campanha quem ensina são as primeiras missões, não a guia
    guide(v) { this.guiaP = !!v; return guide.apply(this, arguments); },
  });
  const st = document.createElement('style'); st.textContent = `
#zrec{order:-1;display:flex;flex-direction:column;align-items:flex-start;gap:6px;width:300px;margin-top:8px;text-align:left;font-family:"Barlow Semi Condensed",Figtree,sans-serif;pointer-events:none}
#zhud #zrec>*{position:static!important;transform:none!important;width:auto!important;min-width:0!important;max-width:100%!important;margin:0!important;box-sizing:border-box;text-align:left!important;animation:none!important}
#zhud #zrec>:is(#zfeito,#zcart,#zloc,#zradio,#zguia){padding:7px 12px!important;border-radius:10px!important;background:rgba(18,20,22,.7)!important;color:#fff}#zhud #zrec>#zaviso{padding:6px 12px!important;border-radius:10px!important}
#zhud #zrec>[hidden]{display:none!important}
#zhud #zrec small{display:block;font:700 13px/1.2 "Barlow Semi Condensed",Figtree,sans-serif!important}
#zhud #zrec strong{display:block;margin:0!important;font:800 17px/1.15 "Barlow Semi Condensed",Figtree,sans-serif!important}
#zhud #zrec p{margin:1px 0 0!important;min-height:0!important;font:600 15px/1.25 "Barlow Semi Condensed",Figtree,sans-serif!important}
#zhud #zrec em{display:block;margin:1px 0 0!important;font:600 13px/1.2 "Barlow Semi Condensed",Figtree,sans-serif!important}
#zhud #zrec :is(p,em,small,strong):empty{display:none}
#zhud #zrec #zradio{display:grid;grid-template-columns:36px 1fr;gap:9px;align-items:start}#zhud #zrec #zradio img{width:36px;height:36px;border-radius:7px}#zhud #zrec #zradio strong{font-size:14px!important}
#zhud #zrec #zaviso img{width:26px;height:26px}
#zhud #zrec #ztoasts{display:flex;flex-direction:column;align-items:flex-start;gap:1px}#zhud #zrec #ztoasts .toast{margin:0;padding:0;font:700 15px/1.2 "Barlow Semi Condensed",Figtree,sans-serif!important;animation:none}#zhud #zrec #ztoasts .toast *{font:inherit!important}#zhud #zrec #ztoasts .toast.big{font-size:17px!important}
#zhud.pc:has(#zradio:not([hidden])) #ztip{bottom:21%}
#zhud.cel .ztl{width:226px}#zhud.cel #zrec{width:226px;margin-top:5px;gap:4px;max-height:calc(100vh - 292px);min-height:0;overflow:hidden}
#zhud.cel #zprox{position:relative!important;left:auto!important;top:auto!important;transform:none!important;margin:5px 0 0!important;max-width:226px!important;padding:4px 10px 4px 5px!important;border-radius:12px!important}#zhud.cel #zprox span{width:28px!important;height:28px!important}#zhud.cel #zprox svg{width:17px!important;height:17px!important}#zhud.cel #zprox strong{font-size:14px!important}#zhud.cel #zprox b{font-size:13px!important}#zhud.cel #zprox small{font-size:11px!important}
#zhud.cel #zrec>:is(#zfeito,#zcart,#zloc,#zradio,#zguia){padding:5px 9px!important}#zhud.cel #zrec strong{font-size:14px!important}#zhud.cel #zrec p{font-size:13px!important;line-height:1.2!important}#zhud.cel #zrec :is(small,em){font-size:11px!important}
#zhud.cel #zrec #zradio{grid-template-columns:26px 1fr;gap:7px}#zhud.cel #zrec #zradio img{width:26px;height:26px}#zhud.cel #zrec #zradio strong{font-size:12px!important}
#zhud.cel #zrec #ztoasts .toast{font-size:13px!important}#zhud.cel #zrec #ztoasts .toast:nth-last-child(n+3){display:none}
#zhud.cel #zrec:has(#zradio:not([hidden])) :is(#ztoasts,#zcart){display:none!important}
@media(orientation:landscape){#zhud.cel #zpads #zmaisb{left:calc(var(--l) + 224px)!important;top:var(--t)!important}#zhud.cel #zpads #zbb{left:calc(var(--l) + 276px)!important;top:var(--t)!important}#zhud.cel #zmais{left:calc(var(--l) + 236px)!important;top:calc(var(--t) + 54px)!important}#zhud.cel :is(#zbk,#zbq){left:calc(var(--l) + 328px)!important;top:var(--t)!important}#zhud.cel #zbk:not([hidden])~#zbq{left:calc(var(--l) + 408px)!important}}
@media(orientation:landscape) and (max-width:700px){#zhud.cel #zpads #zmaisb{left:calc(var(--l) + 172px)!important}#zhud.cel #zpads #zbb{left:calc(var(--l) + 224px)!important}#zhud.cel #zmais{left:calc(var(--l) + 172px)!important}}
@media(orientation:portrait){#zhud.cel .ztl{top:calc(var(--t) + 128px)!important}#zhud.cel #zrec{max-height:200px!important}}`; document.head.append(st);
}
