import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','screens')
BG='#F4EFE6';CARD='#FFFFFF';SUNK='#E9E2D5';LINE='#E0D8C9';INK='#1B1A17';MUTE='#6B6357';INV='#F7F3EC';HOT='#F2542D';T0='#F28A17';T1='#3D6BFF';OK='#1F8A4C';BAD='#D63A1F'
LIFT='0 1px 0 rgba(27,26,23,.05), 0 12px 28px -14px rgba(27,26,23,.22)'
D="Unbounded, system-ui, sans-serif";B="Manrope, system-ui, sans-serif"
FONTS='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;800&amp;family=Manrope:wght@500;600;700;800&amp;display=swap">'
def page(title,body,w=390,h=844,pad='16px 16px 0',extra=''):
    return f'''<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONTS}
<style>
body{{margin:0}}
</style>
</helmet>
<div style="width: {w}px; height: {h}px; box-sizing: border-box; position: relative; overflow: hidden; background: {BG}; color: {INK}; font-family: {B}; font-weight: 500; padding: {pad}; display: flex; flex-direction: column; gap: 12px{extra}">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
def svg(d,size=20,stroke='currentColor'):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
IC={'mic':'<rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5 11a7 7 0 0 0 14 0M12 18v3"></path>',
'keys':'<rect x="2" y="6" width="20" height="12" rx="2"></rect><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"></path>',
'share':'<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"></path>',
'eye':'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle>',
'more':'<circle cx="5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle>',
'chev':'<path d="M6 9l6 6 6-6"></path>','arrow':'<path d="M5 12h14M13 6l6 6-6 6"></path>','check':'<path d="M5 12l5 5L20 7"></path>'}
def wave(w=132):
    return f'<svg width="{w}" height="{int(w*28/132)}" viewBox="0 0 132 28" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 14h30l5-10 7 20 7-20 5 10h22" stroke="{HOT}"></path><path d="M78 14l5-10 7 20 7-20 5 10h26" stroke="{T1}"></path></svg>'
def dot(c,s=8): return f'<span style="flex: none; width: {s}px; height: {s}px; border-radius: 50%; background: {c}"></span>'
def pill(name,c,hits,miss,me=False):
    bg,fg=(INK,INV) if me else (SUNK,INK)
    dots=''.join(f'<span style="width: 8px; height: 8px; border-radius: 50%; box-sizing: border-box; border: 1.5px solid {c if i<hits else fg}; background: {c if i<hits else "transparent"}; opacity: {1 if i<hits else .45}"></span>' for i in range(2))
    xs=''.join(f'<span style="font-size: 11px; font-weight: 900; line-height: 1; color: {(BAD if not me else "#FF8E73") if i<miss else fg}; opacity: {1 if i<miss else .3}">✕</span>' for i in range(2))
    return f'<span style="display: flex; align-items: center; gap: 4px; padding: 8px 12px; border-radius: 999px; background: {bg}; color: {fg}; font-size: 12.5px; font-weight: 800">{dot(c)}<span style="margin: 0 3px 0 2px">{name}</span>{dots}{xs}</span>'
def hud(rnd,me=0,s0=(0,0),s1=(0,0)):
    return f'<div style="display: flex; align-items: center; gap: 8px">{pill("Маяк",T0,*s0,me==0)}{pill("Хвиля",T1,*s1,me==1)}<span style="margin-left: auto; white-space: nowrap; font-size: 12.5px; font-weight: 800; color: {MUTE}">{rnd}</span></div>'
def steps(on,skip=None):
    names=['Підказки','Перехоплення','Відгадка','Підсумок']
    cells=''.join(f'<div style="padding-top: 8px; border-top: 3px solid {HOT if i==on else LINE}; color: {INK if i==on else MUTE}; font-weight: {800 if i==on else 700}; opacity: {.4 if i==skip else 1}">{n}</div>' for i,n in enumerate(names))
    return f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; font-size: 11px; text-align: center">{cells}</div>'
def badge(t,c=HOT,col=None):
    return f'<span style="display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; color: {col or c}">{dot(c)}{t}</span>'
def h1(t,size=30): return f'<h1 style="margin: 0; font-family: {D}; font-size: {size}px; line-height: 1.06; font-weight: 800; letter-spacing: -.02em">{t}</h1>'
def h2(t,size=19): return f'<h2 style="margin: 0; font-size: {size}px; line-height: 1.25; font-weight: 800">{t}</h2>'
def p(t,c=MUTE,size=15,m='0'): return f'<p style="margin: {m}; font-size: {size}px; line-height: 1.45; color: {c}">{t}</p>'
def card(inner,pad=16,gap=12,bg=CARD,shadow=True,extra=''):
    sh=f'; box-shadow: {LIFT}' if shadow else ''
    return f'<div style="background: {bg}; border-radius: 24px; padding: {pad}px; display: flex; flex-direction: column; gap: {gap}px{sh}{extra}">{inner}</div>'
def outline(inner,pad=16,gap=8): return f'<div style="border-radius: 24px; padding: {pad}px; display: flex; flex-direction: column; gap: {gap}px; box-shadow: inset 0 0 0 1.5px {LINE}">{inner}</div>'
def btn(t,kind='primary',icon=None,h=56):
    ic=svg(IC[icon]) if icon else ''
    if kind=='primary': st=f'background: {INK}; color: {INV}; border-radius: 16px'
    elif kind=='hot': st=f'background: {HOT}; color: #fff; border-radius: 16px'
    elif kind=='outline': st=f'background: transparent; color: {INK}; box-shadow: inset 0 0 0 1.5px rgba(27,26,23,.16); border-radius: 16px'
    elif kind=='danger': st=f'background: transparent; color: {BAD}; box-shadow: inset 0 0 0 1.5px rgba(27,26,23,.16); border-radius: 16px'
    elif kind=='confirm': st=f'background: {BAD}; color: #fff; border-radius: 16px'
    elif kind=='disabled': st=f'background: {SUNK}; color: {MUTE}; border-radius: 16px'
    elif kind=='link': return f'<button style="width: 100%; min-height: 48px; border: 0; background: none; color: {MUTE}; font: 600 15px {B}; text-decoration: underline; text-underline-offset: 3px">{t}</button>'
    return f'<button style="width: 100%; height: {h}px; border: 0; {st}; font: 700 {17 if h>=56 else 16}px {B}; display: flex; align-items: center; justify-content: center; gap: 8px">{ic}{t}</button>'
def tile(n,size=64,fs=34,r=16,bg=HOT,fg='#fff'):
    return f'<span style="flex: none; width: {size}px; height: {size}px; border-radius: {r}px; background: {bg}; color: {fg}; display: grid; place-items: center; font-family: {D}; font-size: {fs}px; font-weight: 700">{n}</span>'
def say(rows):
    return '<div style="display: flex; flex-direction: column; gap: 12px">'+''.join(f'<div style="display: flex; align-items: center; gap: 16px; background: {CARD}; border-radius: 24px; padding: 8px 16px 8px 8px; box-shadow: {LIFT}">{tile(n)}<span style="font-size: 23px; font-weight: 800; letter-spacing: -.01em">{w}</span></div>' for n,w in rows)+'</div>'
def code(digits):
    return '<div style="display: flex; gap: 8px; justify-content: center">'+''.join(tile(d,72,42,16) for d in digits)+'</div>'
def words(ws,hidden=False,cols=2):
    cells=''.join(f'<div style="display: flex; align-items: center; gap: 12px; background: {SUNK if not hidden else "transparent"}; {"background-image: repeating-linear-gradient(135deg, #E9E2D5 0 7px, #F1EBE0 7px 14px);" if hidden else ""} border-radius: 16px; padding: 8px; min-height: 56px; font-size: 17px; font-weight: 800; min-width: 0; overflow-wrap: anywhere"><span style="flex: none; width: 28px; height: 28px; border-radius: 8px; background: {CARD}; display: grid; place-items: center; font-family: {D}; font-size: 13px; font-weight: 700">{i+1}</span><span style="visibility: {"hidden" if hidden else "visible"}">{w}</span></div>' for i,w in enumerate(ws))
    return f'<div style="display: grid; grid-template-columns: repeat({cols}, minmax(0, 1fr)); gap: 8px">{cells}</div>'
def words_card(ws,note=False,hidden=False):
    eye=f'<span style="width: 40px; height: 40px; border-radius: 8px; background: {SUNK}; display: grid; place-items: center" aria-label="Сховати слова">{svg(IC["eye"])}</span>'
    return card(f'<div style="display: flex; align-items: center; justify-content: space-between">{h2("Ваші секретні слова")}{eye}</div>'+(p('Вони однакові до кінця гри. Щоразу змінюється лише код.') if note else '')+words(ws,hidden))
def opt(n,label,sel=False):
    bg,fg=(INK,INV) if sel else (SUNK,INK)
    nb=f'background: {HOT}; color: #fff' if sel else f'background: {CARD}; color: {INK}'
    return f'<span style="display: flex; align-items: center; gap: 8px; min-height: 56px; padding: 8px 12px 8px 8px; border-radius: 16px; background: {bg}; color: {fg}; font-size: 15px; font-weight: 600; min-width: 0; line-height: 1.2"><span style="flex: none; width: 28px; height: 28px; border-radius: 8px; {nb}; display: grid; place-items: center; font-family: {D}; font-size: 13px; font-weight: 700">{n}</span><span style="min-width: 0; overflow-wrap: anywhere">{label}</span></span>'
def picker(i,clue,labels,sel):
    return f'<div style="display: flex; flex-direction: column; gap: 8px"><span style="font-size: 18px; font-weight: 800">{i}. «{clue}»</span><div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">'+''.join(opt(n+1,l,sel==n+1) for n,l in enumerate(labels))+'</div></div>'
def field(label,ph,value='',num=None):
    lab=f'<span style="display: flex; align-items: center; gap: 8px; font-weight: 800">{(tile(num,28,13,8,SUNK,INK)) if num else ""}{label}</span>'
    val=f'<span style="color: {INK}">{value}</span>' if value else f'<span style="color: #968D7F">{ph}</span>'
    return f'<div style="display: flex; flex-direction: column; gap: 8px">{lab}<div style="height: 56px; border-radius: 16px; background: {CARD}; box-shadow: inset 0 0 0 1.5px {INK if value else LINE}; padding: 0 16px; display: flex; align-items: center; font-size: 17px">{val}</div></div>'
def seg(a,b,on=0):
    def one(t,ic,o): return f'<span style="height: 40px; border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 15px; font-weight: 700; {"background: #fff; color: "+INK+"; box-shadow: 0 2px 8px rgba(27,26,23,.12)" if o else "color: "+MUTE}">{svg(IC[ic],18)}{t}</span>'
    return f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 8px; border-radius: 16px; background: {SUNK}">{one(a,"mic",on==0)}{one(b,"keys",on==1)}</div>'
def av(name,c): return f'<span style="flex: none; width: 32px; height: 32px; border-radius: 50%; background: {c}; color: #fff; display: grid; place-items: center; font-family: {D}; font-size: 13px; font-weight: 700">{name[0]}</span>'
def player(name,c,tag='',sub=''):
    t=f' <span style="color: {MUTE}; font-weight: 600">· {tag}</span>' if tag else ''
    s=f'<span style="display: block; font-size: 13px; color: {MUTE}; font-weight: 600">{sub}</span>' if sub else ''
    return f'<div style="display: flex; align-items: center; gap: 8px; padding: 8px 0; border-top: 1px solid {LINE}">{av(name,c)}<span style="min-width: 0; font-size: 15px; font-weight: 800; line-height: 1.25; overflow-wrap: break-word; hyphens: auto">{name}{t}{s}</span></div>'
def teamcard(name,c,players):
    return card(f'<span style="display: flex; align-items: center; gap: 8px; font-family: {D}; font-size: 15px; font-weight: 700">{dot(c,8)}{name}</span>'+''.join(players),pad=16,gap=0)
def summary(t,n=None):
    cnt=f' <span style="color: {MUTE}; font-weight: 600">· {n}</span>' if n is not None else ''
    return f'<div style="height: 56px; border-radius: 16px; background: {CARD}; box-shadow: {LIFT}; padding: 0 16px; display: flex; align-items: center; justify-content: space-between; font-size: 16px; font-weight: 800"><span>{t}{cnt}</span>{svg(IC["chev"],18,MUTE)}</div>'
def plaque(kick,c,head,sub,dark=False,big=False):
    bg,fg,sb=(INK,INV,'#C9C1B3') if dark else (CARD,INK,MUTE)
    return f'<div style="background: {bg}; color: {fg}; border-radius: 24px; padding: 16px; display: flex; flex-direction: column; gap: 8px; box-shadow: {LIFT}">{badge(kick,c,fg)}<span style="font-family: {D}; font-size: {32 if big else 25}px; line-height: 1.1; font-weight: 800; letter-spacing: -.02em">{head}</span><span style="font-size: 15px; color: {sb}; line-height: 1.4">{sub}</span></div>'
def resrows(rows):
    return f'<div style="background: {SUNK}; border-radius: 24px; padding: 4px 16px">'+''.join(f'<div style="display: grid; grid-template-columns: minmax(0, 1fr) 40px minmax(0, 36%); gap: 12px; align-items: center; padding: 12px 0; {"border-top: 1px solid "+LINE if i else ""}; font-weight: 700"><span>«{c}»</span>{tile(n,40,20,8)}<span>{w}</span></div>' for i,(c,n,w) in enumerate(rows))+'</div>'
def bottom(*items): return '<div style="margin-top: auto; padding: 16px 0 32px; display: flex; flex-direction: column; gap: 8px">'+''.join(items)+'</div>'
