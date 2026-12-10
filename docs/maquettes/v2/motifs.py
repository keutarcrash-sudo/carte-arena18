# Signatures dessinées autour des titres : contour noir comme sur les visuels fléchettes.
K='stroke="#171717" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"'
SPARK=lambda c: f'<svg viewBox="-2 -2 28 28"><path d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0z" fill="{c}" {K}/></svg>'
STAR=lambda c: f'<svg viewBox="-2 -2 28 28"><path d="M12 1l2.9 7.1L22 9l-5.5 4.8L18.2 22 12 17.8 5.8 22l1.7-8.2L2 9l7.1-.9z" fill="{c}" {K}/></svg>'
AST=lambda c: f'<svg viewBox="-2 -2 28 28"><g stroke="#171717" stroke-width="6" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10"/></g><g stroke="{c}" stroke-width="3" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10"/></g></svg>'
DOT=lambda c: f'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="{c}" {K}/></svg>'
RAYS=lambda c: f'<svg viewBox="0 0 30 30"><g stroke="{c}" stroke-width="3.4" stroke-linecap="round"><path d="M12.6 25.2L27.1 21.3M9.8 20.2L20.4 9.6M4.8 17.4L8.7 2.9"/></g></svg>'
WAVE=lambda c: f'<svg viewBox="0 0 120 14" preserveAspectRatio="none"><path d="M2 8c8-8 16 8 24 0s16 8 24 0 16 8 24 0 16 8 24 0 16 8 22 0" fill="none" stroke="{c}" stroke-width="4" stroke-linecap="round"/></svg>'
CHECK='<i class="m chk"></i>'
Y,P,C,O,B='#FFE11A','#FF4FB8','#0CC0DF','#FF8A1F','#2F6BFF'
def m(svg, cls): return f'<i class="m {cls}">{svg}</i>'
SIGNATURES=[
  m(SPARK(Y),'sp1')+m(DOT(P),'dot3'),                   # étincelle + point
  m(WAVE(C),'wave')+m(DOT(P),'dot1'),                   # vague sous le titre + point
  m(STAR(B),'st1')+m(AST(Y),'as1'),                     # étoile + astérisque
  CHECK+m(SPARK(C),'sp2'),                              # damier + étincelle
  m(AST(P),'as2')+m(DOT(Y),'dot2'),                    # astérisque + point
  m(SPARK(Y),'sp3')+m(STAR(P),'st2'),                   # étincelle + petite étoile
  m(WAVE(P),'wave')+m(SPARK(C),'sp4'),
]
