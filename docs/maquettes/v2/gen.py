import json, html
from motifs import SIGNATURES
d = json.load(open('/home/user/carte-arena18/secours.json'))['carte']['rubriques']
e = html.escape
PHOTO = {'pizzas':'club-copains-table','fritures':'club-pinte','apero':'apero-planche-table','bieres-pression':'pression-pichet','bieres-bouteille':'bar-decapsuleur','vins-cocktails':'vins-discussion','softs-cafes':'bar-cola'}
POS = {'apero-planche-table':'50% 62%','pression-pichet':'50% 55%','club-copains-table':'50% 45%','apero-planche-service':'50% 50%','pression-blanche-hermine':'50% 50%'}
NOTES = {'pizzas':'Pizzas by Augusto. À partager… ou pas.','bieres-pression':'Du 25 cl au pichet de 1,5 L.'}
COEUR = {'apero':('Planche mixte XL','apero-planche-service'),'bieres-pression':('Blanche Hermine','pression-blanche-hermine'),'pizzas':('Montagnarde',None)}
def img(n, cls=''): return f'<img class="{cls}" src="photos/{n}.jpg" style="object-position:{POS.get(n,"50% 50%")}">'
def eur(c): return '—' if c is None else f"{c//100},{c%100:02d} €"
def court(c): return '—' if c is None else f"{c//100},{c%100:02d}"
SPARK='<svg viewBox="0 0 24 24"><path d="M12 0c.8 6.5 5.5 11.2 12 12-6.5.8-11.2 5.5-12 12-.8-6.5-5.5-11.2-12-12C6.5 11.2 11.2 6.5 12 0z"/></svg>'
DROP='<svg viewBox="0 0 24 34"><path d="M12 0C12 0 0 15 0 22a12 12 0 0024 0C24 15 12 0 12 0z"/></svg>'
STAR='<svg viewBox="0 0 24 24"><path d="M12 1l2.9 7.1L22 9l-5.5 4.8L18.2 22 12 17.8 5.8 22l1.7-8.2L2 9l7.1-.9z"/></svg>'
def burst(i=0):
    return SIGNATURES[i % len(SIGNATURES)]
def _old():
    return ('<span class="burst">' + f'<i class="d c1" style="--r:-35deg">{DROP}</i><i class="d c2" style="--r:0deg">{DROP}</i><i class="d c3" style="--r:35deg">{DROP}</i>' + '</span>')
def produit(p):
    tag = f'<span class="tag">{e(p["tag"])}</span>' if p['tag'] else ''
    if len(p['prix']) > 1:
        cases=''.join(f'<span><i>{e(x["format"])}</i>{court(x["centimes"])}</span>' for x in p['prix'])
        return f'<div class="multi"><b>{e(p["nom"])}{tag}</b><div class="fmt" style="--n:{len(p["prix"])}">{cases}</div></div>'
    x=p['prix'][0]; det=' · '.join(e(v) for v in [x['format'],p['description']] if v)
    return f'<div class="item"><b>{e(p["nom"])}{tag}</b><span class="p">{eur(x["centimes"])}</span>{f"<small>{det}</small>" if det else ""}</div>'
def tete(r):
    note = NOTES.get(r['id'], r['note'])
    return (f'<div class="banner"><div class="frame">{img(PHOTO[r["id"]])}</div><div class="bt"><h2><span class="tt">{e(r["nom"])}{burst(IDX[r["id"]])}</span></h2>{f"<p>{e(note)}</p>" if note else ""}</div></div>')
def coeur(r):
    c=COEUR.get(r['id'])
    if not c: return ''
    p=next(p for p in r['produits'] if p['nom']==c[0])
    if not c[1]: return ''
    x=next(x for x in p['prix'] if x['centimes'])
    return (f'<div class="coeur">{img(c[1])}<div class="cv"><span class="lab"><i class="d sp">{SPARK}</i>Coup de cœur</span><b>{e(p["nom"])}</b>'
            f'<span class="cp">{"dès " if len(p["prix"])>1 else ""}{eur(x["centimes"])}</span></div></div>')
def section(r): return '<section>'+tete(r)+coeur(r)+'<div class="list">'+''.join(produit(p) for p in r['produits'])+'</div></section>'
TRIB=[('club-salon-trinque','On trinque'),('club-puissance4-famille','Puissance 4 en famille'),('club-ping-pong','Ping-pong'),('club-tonneau-chouffe','Debout au tonneau'),('club-discussion-chouffe','Entre amis'),('club-puissance4','Revanche'),('pression-service','À la tireuse'),('club-salon','Les canapés')]
def club():
    return ('<div class="club"><div class="ch"><span class="kick">Avant ou après la partie</span><h2>Le club-house'+burst()+'</h2><p>Bar, canapés, ping-pong, Puissance 4 et retransmissions.</p></div><div class="defile">'
      + ''.join(f'<figure>{img(t)}<figcaption>{e(c)}</figcaption></figure>' for t,c in TRIB) + '</div></div>')
hero = (f'<header class="hero">{img("club-ambiance","bg")}<div class="top"><img class="logo" src="photos/logo-a18.png"><span class="open">Club-house</span></div>'
        f'<div class="t"><span class="kick">Arena 18 · Caudan</span><h1>La carte<i class="d spk">{SPARK}</i><i class="d str">{STAR}</i></h1><p>À boire, à grignoter, à partager entre deux parties.</p></div></header><div class="checker"></div>')
hache = '<div class="hache"><div><b>Pas d\'idée ?</b><small>Laissez la hache choisir pour vous.</small></div><button>Lancer la hache</button></div>'
fin = f'<footer class="fin">{img("padel-revers","bg")}<div class="ft"><b>À vous de jouer</b><small>Commande et paiement au bar</small></div></footer>'
def tabs(g, actif):
    seg=''.join(f'<a class="{"on" if x==g else ""}">{x}</a>' for x in ['À manger','À boire'])
    pills=''.join(f'<a class="{"on" if r["id"]==actif else ""}">{e(r["nom"])}</a>' for r in d if r['groupe']==g)
    return f'<div class="tabs"><div class="seg">{seg}</div><nav class="nav">{pills}</nav></div>'
css=open('style.css').read()
def page(b): return f'<!doctype html><html lang="fr"><meta charset="utf-8"><style>{css}</style><body><div class="a18">{b}</div></body></html>'
R={r['id']:r for r in d}
IDX={r['id']:i for i,r in enumerate(d)}
open('T.html','w').write(page(''.join(f'<section class="demo">{tete(r)}</section>' for r in d)))
for n,(g,i) in {'A':('À manger','apero'),'B':('À boire','bieres-pression'),'C':('À manger','pizzas')}.items():
    open(f'{n}.html','w').write(page(hero+tabs(g,i)+hache+section(R[i])+club()+fin))
