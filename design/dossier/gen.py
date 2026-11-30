#!/usr/bin/env python3
"""Канва сторінки повернення /[lang]/dossier: артборди 1280×720 (EN, FR) і телефон 390 (EN, FR).
Тексти — з src/lib/dossier-copy.ts (витяг регулярками не робимо: копія нижче, правка в обох місцях).
Запуск: python3 design/dossier/gen.py > canvas.html"""
import base64, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
font = base64.b64encode((R/'public/fonts/NAMU-1400.woff2').read_bytes()).decode()
img = base64.b64encode((R/'public/images/matisse-icare.jpg').read_bytes()).decode()
C = {
 'en': dict(t='L\'Envol d\'Icare', meta='Igor Markevitch · 1932 · 27 minutes',
  lead='A score that Serge Lifar commissioned from Igor Markevitch in 1932 for the Paris Opera. Almost a hundred years later, it has yet to be staged.',
  p1='Our Icarus holds the whole universe in his heart — the flight, the sun, the father and the fall are one.',
  credit='Concept &amp; choreography — Artem Hordieiev', cap='L\'Envol d\'Icare — Igor Markevitch conducting the Belgian National Orchestra (complete)',
  play='Play the video', dos='Dossier (PDF) [ДОСЬЄ]', rt='Reply in one line', mail='Or write directly to',
  n='Your name', h='Your house', a='Your answer', y='Yes', l='Later', no='No', sub='Write the reply',
  note='This page measures visits without cookies. The link in your letter carries a short code so that we know which house opened it; nothing else about you is recorded. To opt out, write to the address above.'),
 'fr': dict(t='L\'Envol d\'Icare', meta='Igor Markevitch · 1932 · 27 minutes',
  lead='Une partition que Serge Lifar a commandée à Igor Markevitch en 1932 pour l\'Opéra de Paris. Près de cent ans plus tard, elle n\'a toujours pas été portée à la scène.',
  p1='Notre Icare porte l\'univers entier dans son cœur : le vol, le soleil, le père et la chute ne font qu\'un.',
  credit='Conception et chorégraphie — Artem Hordieiev', cap='L\'Envol d\'Icare — Igor Markevitch dirigeant l\'Orchestre national de Belgique (version complète)',
  play='Lancer la vidéo', dos='Dossier (PDF) [ДОСЬЄ]', rt='Répondre en une ligne', mail='Ou écrivez directement à',
  n='Votre nom', h='Votre maison', a='Votre réponse', y='Oui', l='Plus tard', no='Non', sub='Rédiger la réponse',
  note='Cette page mesure les visites sans cookies. Le lien de votre courrier porte un court code qui permet de savoir quelle maison l\'a ouvert ; rien d\'autre sur vous n\'est enregistré. Pour vous y opposer, écrivez à l\'adresse ci-dessus.'),
}
def desk(l):
    c=C[l]
    return f'''<div class="ab" style="width:1280px;height:720px"><span class="nav" style="left:40px;top:20px">ARTEM HORDIEIEV</span><span class="pill gh" style="left:1090px;top:14px">CV</span><span class="pill gh" style="left:1150px;top:14px">EN FR UA</span>
<div class="vid" style="left:40px;top:90px;width:700px;height:394px"><img src="data:image/jpeg;base64,{img}"><span class="btn ap" style="left:16px;bottom:16px">{c['play']}</span></div>
<p class="cap" style="left:40px;top:494px;width:700px">{c['cap']}</p>
<h1 style="left:780px;top:90px;width:460px">{c['t']}</h1><p class="ap-t" style="left:780px;top:152px">{c['meta']}</p>
<p class="body" style="left:780px;top:196px;width:440px">{c['lead']}</p><p class="body" style="left:780px;top:306px;width:440px">{c['p1']}</p>
<p class="cap" style="left:780px;top:392px;width:440px">{c['credit']}</p><span class="btn po dash" style="left:780px;top:430px">{c['dos']}</span>
<div class="panel" style="left:40px;top:540px;width:1200px;height:150px"></div>
<h2 style="left:70px;top:560px">{c['rt']}</h2><p class="body s" style="left:70px;top:610px;width:300px">{c['mail']} <u class="ap-t">art_om@me.com</u></p>
<span class="inp" style="left:420px;top:560px">{c['n']}</span><span class="inp" style="left:660px;top:560px">{c['h']}</span>
<span class="btn ap" style="left:420px;top:620px">{c['y']}</span><span class="btn out" style="left:490px;top:620px">{c['l']}</span><span class="btn out" style="left:590px;top:620px">{c['no']}</span><span class="btn ap" style="left:900px;top:620px">{c['sub']}</span>
<p class="cap" style="left:40px;top:696px;width:1200px;font-size:11px">{c['note']}</p></div>'''
def mob(l):
    c=C[l]
    return f'''<div class="ab" style="width:390px;height:1090px"><span class="nav" style="left:16px;top:20px;font-size:11px">ARTEM HORDIEIEV</span><span class="pill gh" style="left:240px;top:12px">CV</span><span class="pill gh" style="left:286px;top:12px;padding:4px 7px">EN FR UA</span>
<div class="vid" style="left:16px;top:80px;width:358px;height:201px"><img src="data:image/jpeg;base64,{img}"><span class="btn ap" style="left:12px;bottom:12px;font-size:13px">{c['play']}</span></div>
<p class="cap" style="left:16px;top:290px;width:358px">{c['cap']}</p>
<h1 style="left:16px;top:350px;width:358px;font-size:42px">{c['t']}</h1><p class="ap-t" style="left:16px;top:408px">{c['meta']}</p>
<p class="body" style="left:16px;top:446px;width:358px">{c['lead']}</p><p class="body" style="left:16px;top:566px;width:358px">{c['p1']}</p>
<p class="cap" style="left:16px;top:660px;width:358px">{c['credit']}</p><span class="btn po dash" style="left:16px;top:696px">{c['dos']}</span>
<div class="panel" style="left:16px;top:766px;width:358px;height:250px"></div>
<h2 style="left:36px;top:782px;font-size:26px">{c['rt']}</h2>
<span class="inp" style="left:36px;top:830px;width:318px">{c['n']}</span><span class="inp" style="left:36px;top:880px;width:318px">{c['h']}</span>
<span class="btn ap" style="left:36px;top:934px">{c['y']}</span><span class="btn out" style="left:98px;top:934px">{c['l']}</span><span class="btn out" style="left:190px;top:934px">{c['no']}</span><span class="btn ap" style="left:36px;top:974px;display:none"></span>
<p class="cap" style="left:16px;top:1030px;width:358px;font-size:10px">{c['note']}</p></div>'''
html=f'''<title>Сторінка повернення — канва</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
@font-face{{font-family:NAMU;src:url(data:font/woff2;base64,{font}) format("woff2")}}
:root{{--bg:#1D1D1B;--ink:#EDE3DD;--mute:#B9B2AE;--pud:#FBD9C9;--ap:#F5A57C;--gr:#3C3C3B;--page:#F6F0EC;--pt:#1D1D1B}}
body{{background:var(--page);color:var(--pt);font:300 15px/1.5 "IBM Plex Sans",system-ui,sans-serif;padding-block:24px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}}
h0,.h{{font-family:NAMU,serif}}
.wrap{{max-width:1320px;margin:0 auto}}
.intro{{max-width:70ch}} .intro h3{{font-family:NAMU,serif;font-weight:400;font-size:28px;margin:0 0 8px}}
.slot{{overflow-x:auto;margin:20px 0}} .slot small{{display:block;color:#5b5550;margin:0 0 6px;font-size:13px}}
.ab{{position:relative;background:var(--bg);color:var(--ink);overflow:hidden;flex:none}}
.ab *{{box-sizing:border-box}} .ab>*{{position:absolute;margin:0}}
.nav{{font-family:NAMU,serif;letter-spacing:3px;color:var(--mute);font-size:13px}}
.pill{{font-size:11px;letter-spacing:1px;padding:5px 10px;border:1px solid #C8102E;color:#e8455e;border-radius:3px}}
h1{{font:400 56px/1.05 NAMU,serif;color:var(--pud)}} h2{{font:400 30px/1.1 NAMU,serif;color:var(--pud)}}
.ap-t{{color:var(--ap);font:400 15px/1.4 "IBM Plex Sans",sans-serif}} .body{{font-size:17px;line-height:1.55}} .body.s{{font-size:15px}}
.cap{{font-size:13px;color:var(--mute)}} .vid{{background:var(--gr)}} .vid img{{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}}
.btn{{border-radius:999px;padding:10px 20px;font:500 14px/1.2 "IBM Plex Sans",sans-serif;white-space:nowrap}}
.btn.ap{{background:var(--ap);color:var(--bg)}} .btn.po{{background:var(--pud);color:var(--bg)}} .btn.out{{border:1px solid #B9B2AE66;color:var(--ink)}}
.btn.dash{{background:none;border:1px dashed var(--pud);color:var(--pud)}}
.panel{{background:var(--gr);border-radius:8px}} .inp{{border:1px solid #B9B2AE66;border-radius:6px;padding:9px 12px;color:var(--mute);width:220px;font-size:15px}}
.q li{{margin:6px 0}}
</style>
<div class="wrap"><div class="intro"><h3>Сторінка повернення для директора</h3>
<p>Адреса /en/dossier і /fr/dossier, посилання з листа з кодом ?d=… Бренд NB · 2. Відео першим екраном, три рядки про твір (слово в слово з канви ICARE), досьє [ДОСЬЄ], відповідь одним рядком: три поля й «oui / plus tard / non». Нові тексти лише службові (кнопки, поля, примітка про вимір); їх затверджує Артем.</p></div>
<div class="slot"><small>EN · 1280×720</small><div id="s1">{desk('en')}</div></div>
<div class="slot"><small>FR · 1280×720</small><div id="s2">{desk('fr')}</div></div>
<div class="slot" style="display:flex;gap:24px;flex-wrap:wrap"><div><small>EN · телефон 390</small>{mob('en')}</div><div><small>FR · телефон 390</small>{mob('fr')}</div></div>
<div class="intro q"><h3>Що вирішує Артем</h3><ol><li>Відео першим кадром: поки постер Матісса (кадр з відео потім). Саме відео: запис Маркевича (BOpf7s2eqVs). Лишаємо чи потрібне власне відео?</li><li>Службові слова: «Reply in one line», «Yes / Later / No», примітка про вимір.</li><li>Реліз у main: лише твоїм словом.</li></ol></div></div>
<script>
function fit(){{document.querySelectorAll('#s1,#s2').forEach(function(w){{var b=w.firstElementChild,s=Math.min(1,w.parentElement.clientWidth/1280);b.style.transform='scale('+s+')';b.style.transformOrigin='0 0';w.style.height=720*s+'px';}});}}
addEventListener('resize',fit);fit();
</script>'''
print(html)
