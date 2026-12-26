import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','screens')
BG='#F4EFE6';CARD='#FFFFFF';SUNK='#E9E2D5';SUNK2='#F1EBE0';LINE='#E0D8C9';INK='#1B1A17';MUTE='#6B6357';INV='#F7F3EC';INV2='rgba(247,243,236,.72)';HOT='#F2542D';T0='#F28A17';T1='#3D6BFF';OK='#1F8A4C';BAD='#D63A1F'
LIFT='0 1px 0 rgba(27,26,23,.05), 0 12px 28px -14px rgba(27,26,23,.22)';SCRIM='rgba(27,26,23,.32)';STROKE='inset 0 0 0 1.5px rgba(27,26,23,.16)'
D="Unbounded, system-ui, sans-serif";B="Manrope, system-ui, sans-serif"
FONTS='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@700;800&amp;family=Manrope:wght@500;700;800&amp;display=swap">'
T={'display':f'font-family: {D}; font-size: 44px; line-height: 1; font-weight: 800; letter-spacing: -.02em',
 'h1':f'font-family: {D}; font-size: 28px; line-height: 1.1; font-weight: 800; letter-spacing: -.02em; text-wrap: balance',
 'h2':'font-size: 20px; line-height: 1.25; font-weight: 800',
 'lg':'font-size: 24px; line-height: 1.15; font-weight: 800',
 'body':'font-size: 16px; line-height: 1.45; font-weight: 500',
 'ui':'font-size: 16px; line-height: 1.25; font-weight: 700',
 'sm':'font-size: 14px; line-height: 1.4; font-weight: 500',
 'smb':'font-size: 14px; line-height: 1.3; font-weight: 700',
 'cap':'font-size: 12px; line-height: 1.3; font-weight: 800'}
def num(size): return f'font-family: {D}; font-size: {size}px; line-height: 1; font-weight: 700; font-variant-numeric: tabular-nums'
def page(title,body,w=390,h=844,pad='16px 16px 0',gap=16,extra=''):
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
<div style="width: {w}px; height: {h}px; box-sizing: border-box; position: relative; overflow: hidden; background: {BG}; color: {INK}; font-family: {B}; {T['body']}; padding: {pad}; display: flex; flex-direction: column; gap: {gap}px{extra}">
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
'chev':'<path d="M6 9l6 6 6-6"></path>','arrow':'<path d="M5 12h14M13 6l6 6-6 6"></path>','check':'<path d="M5 12l5 5L20 7"></path>','x':'<path d="M6 6l12 12M18 6L6 18"></path>'}
def wave(w=132):
    return f'<svg width="{w}" height="{int(w*28/132)}" viewBox="0 0 132 28" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 14h30l5-10 7 20 7-20 5 10h22" stroke="{HOT}"></path><path d="M78 14l5-10 7 20 7-20 5 10h26" stroke="{T1}"></path></svg>'
def dot(c,s=8): return f'<span style="flex: none; width: {s}px; height: {s}px; border-radius: 50%; background: {c}"></span>'
def txt(t,style='body',c=None,extra=''):
    col=f'; color: {c}' if c else ''
    return f'<span style="display: block; {T[style]}{col}{extra}">{t}</span>'
def p(t,c=MUTE,style='body',extra=''): return f'<p style="margin: 0; {T[style]}; color: {c}{extra}">{t}</p>'
# --- top bars
def pill(name,c,hits,miss,me=False):
    bg,fg,xc=(INK,INV,'#FF8E73') if me else (SUNK,INK,BAD)
    dots=''.join(f'<span style="width: 8px; height: 8px; border-radius: 50%; box-sizing: border-box; border: 1.5px solid {c if i<hits else fg}; background: {c if i<hits else "transparent"}; opacity: {1 if i<hits else .4}"></span>' for i in range(2))
    xs=''.join(f'<span style="display: flex; color: {xc if i<miss else fg}; opacity: {1 if i<miss else .3}">{svg(IC["x"],10)}</span>' for i in range(2))
    return f'<span style="display: flex; align-items: center; gap: 4px; height: 32px; padding: 0 12px; box-sizing: border-box; border-radius: 999px; background: {bg}; color: {fg}; {T["cap"]}">{dot(c)}<span style="margin: 0 4px">{name}</span>{dots}{xs}</span>'
def hud(rnd,me=0,s0=(0,0),s1=(0,0)):
    return f'<div style="display: flex; align-items: center; gap: 8px; height: 32px">{pill("Маяк",T0,*s0,me==0)}{pill("Хвиля",T1,*s1,me==1)}<span style="margin-left: auto; white-space: nowrap; {T["cap"]}; color: {MUTE}">{rnd}</span></div>'
def brand(right='Гра 476533'):
    return f'<div style="display: flex; align-items: center; justify-content: space-between; height: 32px"><span style="font-family: {D}; font-size: 16px; font-weight: 800">Радіотиша</span><span style="{T["cap"]}; color: {MUTE}">{right}</span></div>'
def sub(label,action='Закрити'):
    return f'<div style="display: flex; align-items: center; justify-content: space-between; height: 32px"><span style="{T["smb"]}">{label}</span><span style="{T["smb"]}; color: {MUTE}; text-decoration: underline; text-underline-offset: 3px">{action}</span></div>'
def steps(on,skip=None):
    names=['Підказки','Перехоплення','Відгадка','Підсумок']
    cells=''.join(f'<div style="padding-top: 8px; border-top: 3px solid {HOT if i==on else LINE}; color: {INK if i==on else MUTE}; opacity: {.4 if i==skip else 1}">{n}</div>' for i,n in enumerate(names))
    return f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; font-size: 12px; line-height: 1.3; font-weight: 800; letter-spacing: -.01em; text-align: center">{cells}</div>'
def top(h,st=None,skip=None): return f'<div style="display: flex; flex-direction: column; gap: 12px">{h}{steps(st,skip) if st is not None else ""}</div>'
# --- title block
def kicker(t,c=HOT): return f'<span style="display: flex; align-items: center; gap: 8px; {T["smb"]}; color: {INK}">{dot(c)}{t}</span>'
def title(h,k=None,kc=HOT,lead=None,display=False):
    ks=kicker(k,kc) if k else ''
    ls=p(lead) if lead else ''
    return f'<div style="display: flex; flex-direction: column; gap: 8px; padding-top: 8px">{ks}<h1 style="margin: 0; {T["display" if display else "h1"]}">{h}</h1>{ls}</div>'
# --- surfaces
def card(inner,pad=16,gap=12,bg=CARD,shadow=True,extra=''):
    sh=f'; box-shadow: {LIFT}' if shadow else ''
    return f'<div style="background: {bg}; border-radius: 24px; padding: {pad}px; display: flex; flex-direction: column; gap: {gap}px{sh}{extra}">{inner}</div>'
def chead(t,right=''): return f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 40px"><h2 style="margin: 0; {T["h2"]}">{t}</h2>{right}</div>'
def count(t): return f'<span style="{T["cap"]}; color: {MUTE}">{t}</span>'
def iconbtn(ic): return f'<span style="flex: none; width: 40px; height: 40px; border-radius: 8px; background: {SUNK}; display: grid; place-items: center">{svg(IC[ic],20)}</span>'
def btn(t,kind='primary',icon=None):
    ic=svg(IC[icon]) if icon else ''
    h=56 if kind in ('primary','disabled') else 48
    st={'primary':f'background: {INK}; color: {INV}','disabled':f'background: {SUNK}; color: {MUTE}','outline':f'background: transparent; color: {INK}; box-shadow: {STROKE}','danger':f'background: transparent; color: {BAD}; box-shadow: {STROKE}','confirm':f'background: {BAD}; color: #fff'}
    if kind=='link': return f'<button style="width: 100%; height: 48px; border: 0; background: none; color: {MUTE}; font-family: {B}; {T["smb"]}; text-decoration: underline; text-underline-offset: 3px">{t}</button>'
    return f'<button style="width: 100%; height: {h}px; border: 0; border-radius: 16px; {st[kind]}; font-family: {B}; {T["ui"]}; display: flex; align-items: center; justify-content: center; gap: 8px">{ic}{t}</button>'
def actions(*items): return '<div style="margin-top: auto; padding: 16px 0 32px; display: flex; flex-direction: column; gap: 8px">'+''.join(items)+'</div>'
def status(t): return f'<div style="height: 48px; display: grid; place-items: center; {T["smb"]}; color: {MUTE}">{t}</div>'
def tile(n,size=64,fs=32,r=16,bg=HOT,fg='#fff'):
    return f'<span style="flex: none; width: {size}px; height: {size}px; border-radius: {r}px; background: {bg}; color: {fg}; display: grid; place-items: center; {num(fs)}">{n}</span>'
def chip(n,sel=False,bg=CARD): return f'<span style="flex: none; width: 28px; height: 28px; border-radius: 8px; {"background: "+HOT+"; color: #fff" if sel else "background: "+bg+"; color: "+INK}; display: grid; place-items: center; {num(12)}">{n}</span>'
def say(rows):
    return '<div style="display: flex; flex-direction: column; gap: 8px">'+''.join(f'<div style="display: flex; align-items: center; gap: 16px; background: {CARD}; border-radius: 24px; padding: 8px 16px 8px 8px; box-shadow: {LIFT}">{tile(n)}<span style="{T["lg"]}">{w}</span></div>' for n,w in rows)+'</div>'
def code(digits): return '<div style="display: flex; gap: 8px; justify-content: center">'+''.join(tile(d,72,40) for d in digits)+'</div>'
def words(ws,hidden=False,cols=2):
    bg=f'background-image: repeating-linear-gradient(135deg, {SUNK} 0 8px, {SUNK2} 8px 16px)' if hidden else f'background: {SUNK}'
    cells=''.join(f'<div style="display: flex; align-items: center; gap: 12px; {bg}; border-radius: 16px; padding: 8px 12px 8px 8px; min-height: 56px; box-sizing: border-box; {T["ui"]}; font-weight: 800; min-width: 0; overflow-wrap: anywhere">{chip(i+1)}<span style="visibility: {"hidden" if hidden else "visible"}">{w}</span></div>' for i,w in enumerate(ws))
    return f'<div style="display: grid; grid-template-columns: repeat({cols}, minmax(0, 1fr)); gap: 8px">{cells}</div>'
def words_card(ws,hidden=False,label="Ваші секретні слова"): return card(chead(label,iconbtn("eye"))+words(ws,hidden))
def opt(n,label,sel=False):
    bg,fg=(INK,INV) if sel else (SUNK,INK)
    return f'<span style="display: flex; align-items: center; gap: 12px; min-height: 56px; box-sizing: border-box; padding: 8px 12px 8px 8px; border-radius: 16px; background: {bg}; color: {fg}; {T["smb"]}; min-width: 0">{chip(n,sel)}<span style="min-width: 0; overflow-wrap: anywhere">{label}</span></span>'
def picker(i,clue,labels,sel):
    return f'<div style="display: flex; flex-direction: column; gap: 8px"><span style="{T["h2"]}">{i}. «{clue}»</span><div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">'+''.join(opt(n+1,l,sel==n+1) for n,l in enumerate(labels))+'</div></div>'
def field(label,ph,value='',n=None,err=False):
    lab=f'<span style="display: flex; align-items: center; gap: 8px; {T["ui"]}; font-weight: 800">{chip(n,bg=SUNK) if n else ""}{label}</span>'
    val=f'<span style="color: {INK}">{value}</span>' if value else f'<span style="color: {MUTE}">{ph}</span>'
    ring=BAD if err else (INK if value else LINE)
    return f'<div style="display: flex; flex-direction: column; gap: 8px">{lab}<div style="height: 56px; box-sizing: border-box; border-radius: 16px; background: {CARD}; box-shadow: inset 0 0 0 {2 if err else 1.5}px {ring}; padding: 0 16px; display: flex; align-items: center; {T["body"]}">{val}</div></div>'
def seg(a,b,on=0):
    def one(t,ic,o): return f'<span style="height: 40px; border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 8px; {T["smb"]}; {"background: #fff; color: "+INK+"; box-shadow: 0 2px 8px rgba(27,26,23,.12)" if o else "color: "+MUTE}">{svg(IC[ic],16)}{t}</span>'
    return f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 8px; border-radius: 16px; background: {SUNK}">{one(a,"mic",on==0)}{one(b,"keys",on==1)}</div>'
def av(name,c): return f'<span style="flex: none; width: 32px; height: 32px; border-radius: 50%; background: {c}; color: #fff; display: grid; place-items: center; {num(12)}">{name[0]}</span>'
def row(inner,first=False): return f'<div style="display: flex; align-items: center; gap: 12px; min-height: 48px; {"" if first else "border-top: 1px solid "+LINE}">{inner}</div>'
def player(name,c,tag='',sub_='',first=False):
    t=f'<span style="color: {MUTE}; font-weight: 500"> · {tag}</span>' if tag else ''
    s=f'<span style="display: block; {T["cap"]}; font-weight: 700; color: {MUTE}">{sub_}</span>' if sub_ else ''
    return row(f'{av(name,c)}<span style="min-width: 0; {T["smb"]}; overflow-wrap: break-word; hyphens: auto">{name}{t}{s}</span>',first)
def placeholder_player(): return row(f'<span style="flex: none; width: 32px; height: 32px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px {LINE}; display: grid; place-items: center; color: {MUTE}">+</span><span style="{T["smb"]}; color: {MUTE}">вільне місце</span>')
def teamhead(name,c): return f'<span style="display: flex; align-items: center; gap: 8px; height: 32px; font-family: {D}; font-size: 14px; font-weight: 700">{dot(c)}{name}</span>'
def teamcard(name,c,players): return card(teamhead(name,c)+''.join(players),gap=0)
def teams(a,b): return f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: stretch">{a}{b}</div>'
def summary(t,n=None):
    cnt=f'<span style="color: {MUTE}; font-weight: 500"> · {n}</span>' if n is not None else ''
    return f'<div style="height: 56px; box-sizing: border-box; border-radius: 16px; background: {CARD}; box-shadow: {LIFT}; padding: 0 16px; display: flex; align-items: center; justify-content: space-between; {T["ui"]}"><span>{t}{cnt}</span>{svg(IC["chev"],20,MUTE)}</div>'
def outcome(k,kc,head,lead,dark=False):
    bg,fg,sb=(INK,INV,INV2) if dark else (CARD,INK,MUTE)
    return f'<div style="background: {bg}; color: {fg}; border-radius: 24px; padding: 16px; display: flex; flex-direction: column; gap: 8px; box-shadow: {LIFT}"><span style="display: flex; align-items: center; gap: 8px; {T["smb"]}">{dot(kc)}{k}</span><span style="{T["h1"]}">{head}</span><span style="{T["sm"]}; color: {sb}">{lead}</span></div>'
def resrows(rows,bg=SUNK):
    return f'<div style="background: {bg}; border-radius: 24px; padding: 0 16px">'+''.join(f'<div style="display: grid; grid-template-columns: minmax(0, 1fr) 40px minmax(0, 1fr); gap: 12px; align-items: center; min-height: 64px; {"border-top: 1px solid "+LINE if i else ""}; {T["smb"]}"><span>«{c}»</span>{tile(n,40,20,8) if n!="?" else tile("?",40,20,8,SUNK2,MUTE)}<span>{w}</span></div>' for i,(c,n,w) in enumerate(rows))+'</div>'
def stat(label,val,note,nc):
    return card(f'<span style="{T["cap"]}; font-weight: 700; color: {MUTE}">{label}</span><span style="{num(20)}">{val}</span><span style="{T["smb"]}; font-weight: 800; color: {nc}">{note}</span>',gap=4)
def two(a,b,gap=12): return f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: {gap}px">{a}{b}</div>'
def timer(t,label): return f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 16px; border-radius: 16px; background: {SUNK}"><span style="{T["smb"]}">{label}</span><span style="{num(20)}">{t}</span></div>'
def banner(text,kind='info',action=None):
    bg,fg=(INK,INV) if kind=='info' else (BAD,'#fff')
    a=f'<span style="flex: none; {T["smb"]}; font-weight: 800; text-decoration: underline; text-underline-offset: 3px">{action}</span>' if action else ''
    return f'<div style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 16px; background: {bg}; color: {fg}; {T["smb"]}; box-shadow: {LIFT}"><span style="flex: 1; min-width: 0">{text}</span>{a}</div>'
def toast(text,kind='info'): return f'<div style="position: absolute; left: 16px; right: 16px; top: 16px; z-index: 2">{banner(text,kind)}</div>'
def sheet(*items):
    return f'<div style="position: absolute; inset: 0; background: {SCRIM}"></div><div style="position: absolute; left: 8px; right: 8px; bottom: 8px; background: {CARD}; border-radius: 24px; padding: 8px 16px 24px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 -8px 48px rgba(27,26,23,.3)"><span style="align-self: center; width: 40px; height: 4px; border-radius: 999px; background: {LINE}; margin-bottom: 4px"></span>'+''.join(items)+'</div>'
def rec(i,clue,done=True,first=False):
    return row(f'{chip(i,bg=SUNK)}<span style="flex: 1; {T["smb"]}; color: {INK if done else MUTE}">{clue}</span><span style="display: flex; color: {OK if done else MUTE}">{svg(IC["check"],20) if done else "…"}</span>',first)
def online(name,c,state,ok=True,first=False):
    col=OK if ok else BAD
    return row(f'{av(name,c)}<span style="flex: 1; min-width: 0; {T["smb"]}">{name}</span><span style="display: flex; align-items: center; gap: 8px; {T["cap"]}; color: {col}">{dot(col)}{state}</span>',first)
def notes(cols):
    return card(chead("Що ми знаємо про суперників")+'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">'+''.join(f'<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0">{chip(i+1,bg=SUNK)}'+''.join(f'<span style="{T["smb"]}; overflow-wrap: anywhere">{x}</span>' for x in col)+'</div>' for i,col in enumerate(cols))+'</div>')
