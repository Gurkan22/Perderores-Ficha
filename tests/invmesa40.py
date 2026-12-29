"""Executar na raiz com Playwright e CHROME configurado.
V40: invocação na mesa ataca, cura, protege e aplica buffs/debuffs com alvos escolhidos."""
from pathlib import Path
exec(Path("tests/combate_r11.py").read_text().split("failed=[]")[0])
failed=[]
def check(name,js,exp):
    try: got=ev(js)
    except Exception as e: got='ERRO '+str(e).split('\n')[0][:200]
    ok=exp(got) if callable(exp) else got==exp
    print('ok' if ok else 'FALHOU',name,'' if ok else [got,exp]);ok or failed.append(name)
ev("""setup();M.livre=true;[x,y,z].forEach(c=>{c.ef=[];c.esc=0;c.res=[];c.fraq=[];c.bloq=0;c.def=0;c.hp={v:60,m:100}});y.ca=0;
const k=novoAliado({nome:'Capanga',lado:'i',hp:{v:80,m:80}});M.c.push(k);window.k=k;
x.habs=[{nome:'Espírito guardião',tipo:'Invocação',elem:'FOGO',d:6,c:5,s:20,u:1,qa:1,custo:0,desc:'Invoca um espírito. Aplica Aumento de dano I e Lentidão I.'}];commit();render();
mHab(x,0)""")
p.wait_for_timeout(300)
check('janela mostra ataque e cura com escolha de alvo',"return [!!document.querySelector('#im40Dano'),!!document.querySelector('#im40Cura'),[...document.querySelectorAll('#im40Dano option')].map(o=>o.text)]",lambda r:r[0] and r[1] and 'Capanga' in r[2])
check('efeitos separados: buffs em aliados, debuffs em inimigos',"return [...document.querySelectorAll('.im40-grp')].map(g=>[g.dataset.g,[...g.querySelectorAll('label.tal')].map(l=>l.textContent.trim().split(' ')[0])])",lambda r:len(r)==2 and r[0][0]=='b' and 'Aliada' in r[0][1] and r[1][0]=='d' and 'Alvo' in r[1][1])
ev("const s=document.querySelector('#im40Dano');s.value=k.id;const c=document.querySelector('#im40Cura');c.value=z.id;const g=[...document.querySelectorAll('.im40-grp')];const cb=(sec,n)=>{const i=[...sec.querySelectorAll('label.tal')].find(l=>l.textContent.includes(n)).querySelector('input');i.checked=true;i.dispatchEvent(new Event('change',{bubbles:true}))};cb(g[0],'Aliada');cb(g[1],'Alvo')")
check('dá para marcar um aliado E um inimigo com 1 alvo',"return [...document.querySelectorAll('#hAlvos input:checked')].length",2)
ev("const i=[...document.querySelectorAll('.im40-grp')][0].querySelector('label.tal input:not(:checked)');if(i){i.checked=true;i.dispatchEvent(new Event('change',{bubbles:true}))}")
check('cada lado respeita o limite de alvos',"return [...document.querySelectorAll('.im40-grp')][0].querySelectorAll('input:checked').length",1)
ev("const g=[...document.querySelectorAll('.im40-grp')][0];g.querySelectorAll('input').forEach(i=>i.checked=false);const i=[...g.querySelectorAll('label.tal')].find(l=>l.textContent.includes('Aliada')).querySelector('input');i.checked=true")
ev("document.querySelector('[data-act=hUsar]').click()");p.wait_for_timeout(300)
check('a criatura guarda os alvos escolhidos',"const m=x.invs[0];return [m.alvoDano===k.id,m.alvoCura===z.id]",[True,True])
check('ao agir: ataca o escolhido, cura o escolhido, buff no aliado e debuff no inimigo',"const m=x.invs[0];m.agiuEm=null;const hk=C(k.id).hp.v,hz=z.hp.v,hy=y.hp.v;agirInv(m,x,true);commit();return [C(k.id).hp.v<hk,z.hp.v>hz,z.ef.some(e=>/Aumento de dano/.test(e.nome)),y.ef.some(e=>/Lentidão/.test(e.nome))]",[True,True,True,True])
check('tocar na invocação mostra os alvos para trocar',"mVer(x.invs[0]);return [...document.querySelectorAll('[data-im40]')].map(s=>s.dataset.im40.split('|')[1])",['alvoDano','alvoCura'])
ev("const s=document.querySelector('[data-im40$=alvoDano]');s.value=y.id;s.dispatchEvent(new Event('change',{bubbles:true}))");p.wait_for_timeout(200)
check('trocar o alvo do ataque',"const m=x.invs[0];m.agiuEm=null;const hy=y.hp.v,hk=C(k.id).hp.v;agirInv(m,x,true);commit();return [m.alvoDano===y.id,y.hp.v<hy,C(k.id).hp.v===hk]",[True,True,True])
ev("UI.modal=null;mHab(x,0)");p.wait_for_timeout(250)
check('modo escudo: protege o aliado escolhido',"const cb=document.querySelector('#orbInvShield');cb.checked=true;cb.dispatchEvent(new Event('change',{bubbles:true}));const e=document.querySelector('#im40Esc');if(!e)return 'sem seletor';e.value=z.id;z.esc=0;x.esc=0;document.querySelector('[data-act=hUsar]').click();const m=x.invs.at(-1);return [m.alvoEsc===z.id,z.esc>0,x.esc]",lambda r:r!='sem seletor' and r[0] and r[1] and r[2]==0)
print('erros JS:',errors[:3])
print('Invmesa 40:','OK' if not failed and not errors else failed)
if failed or errors: raise SystemExit(1)
