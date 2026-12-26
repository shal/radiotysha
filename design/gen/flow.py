from kit2 import *
_p=p
def p(t,c=MUTE,size=16,m=None): return _p(t,c,{16:'body',15:'body',14:'sm'}.get(size,'body'))
def h1(t,size=28): return f'<h1 style="margin: 0; {T["display"]}; font-size: 40px">{t}</h1>'

def chip(code,name,tone=CARD):
    return f'<div style="display: flex; flex-direction: column; gap: 4px; padding: 12px; border-radius: 16px; background: {tone}; box-shadow: {LIFT if tone==CARD else "none"}; min-width: 0"><span style="font-family: {D}; font-size: 12px; font-weight: 700; color: {HOT}">{code}</span><span style="font-size: 14px; font-weight: 800; line-height: 1.25">{name}</span></div>'
arrow=f'<span style="flex: none; align-self: center; color: {MUTE}">{svg(IC["arrow"],20)}</span>'
def seq(items,n=6):
    cols=' '.join(['minmax(0, 1fr)']*n)
    cols=' 20px '.join(['minmax(0, 1fr)']*n)
    cells=arrow.join(items)
    return f'<div style="display: grid; grid-template-columns: {cols}; gap: 4px; align-items: stretch">{cells}</div>'
def sec(t,inner,sub=''):
    s=p(sub,MUTE,15) if sub else ''
    return f'<div style="display: flex; flex-direction: column; gap: 16px"><div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: {MUTE}">{t}</span>{s}</div>{inner}</div>'
def cell(*lines):
    return f'<div style="display: flex; flex-direction: column; gap: 8px; padding: 16px; border-radius: 16px; background: {CARD}; box-shadow: {LIFT}; min-width: 0">'+''.join(lines)+'</div>'
def ln(code,text,mode=''):
    m=f'<span style="font-size: 12px; font-weight: 800; color: {MUTE}; text-transform: uppercase; letter-spacing: .06em">{mode}</span>' if mode else ''
    return f'<div style="display: flex; flex-direction: column; gap: 2px">{m}<span style="font-size: 14px; font-weight: 700; line-height: 1.3"><span style="font-family: {D}; font-size: 12px; color: {HOT}; margin-right: 4px">{code}</span>{text}</span></div>'
head=lambda t,sub: f'<div style="display: flex; flex-direction: column; gap: 4px; padding: 0 4px"><span style="font-size: 16px; font-weight: 800">{t}</span><span style="font-size: 12px; color: {MUTE}; font-weight: 500">{sub}</span></div>'
lane=lambda t,c: f'<div style="display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 800">{dot(c)}{t}</div>'
grid5=lambda items: '<div style="display: grid; grid-template-columns: 160px repeat(4, minmax(0, 1fr)); gap: 12px; align-items: stretch">'+''.join(items)+'</div>'
round_=grid5([
 '<span></span>',head("1 · Підказки","загадувач дає 3"),head("2 · Перехоплення","з 2-го раунду"),head("3 · Відгадка","своя команда"),head("4 · Підсумок","гра рахує сама"),
 lane("Загадувач",HOT),
 cell(ln("P05","Каже вголос, бачить, що записали","Наживо"),ln("P09","Пише 3 підказки","Телефон")),
 cell(ln("P08","Чекає, бачить свої підказки")),cell(ln("P08","Чекає")),cell(ln("P11","Підсумок, «Далі»")),
 lane("Його команда",T0),
 cell(ln("P06","Слухає, бачить запис","Наживо"),ln("P18","Чекає підказок","Телефон")),
 cell(ln("P22","Чекає, думає над відповіддю")),cell(ln("P20","Вибирає код"),ln("P21","Інший гравець підтверджує")),cell(ln("P11","Підсумок")),
 lane("Суперники",T1),
 cell(ln("P07","Записують почуте","Наживо"),ln("P18","Чекають підказок","Телефон")),
 cell(ln("P10","Вибирають код"),ln("P21","Інший гравець підтверджує")),cell(ln("P22","Чекають")),cell(ln("P11","Підсумок")),
])
entry=seq([chip("P01","Головна"),chip("P04","Лобі адміна"),chip("P27","Слова, заміна одного"),chip("P05 · P09","Раунд 1–8"),chip("P12 · P28 · P29","Кінець гри"),chip("P30","Огляд гри")])
join=seq([chip("P02","Вхід за посиланням"),chip("P25","Лобі гравця"),chip("P26","Замало гравців: «Почати» неактивна")])
late=seq([chip("P14","Гра вже йде: хто ти?"),chip("P15","Номер запиту"),chip("P13","Команда пускає"),chip("P05 · P09","У грі з наступного кроку")])
def row(a,b,c,same=False):
    st=f'color: {MUTE}' if same else f'color: {INK}'
    return f'<div style="display: grid; grid-template-columns: 220px repeat(2, minmax(0, 1fr)); gap: 16px; padding: 12px 0; border-top: 1px solid {LINE}; font-size: 16px; line-height: 1.35"><span style="font-weight: 800">{a}</span><span style="{st}; font-weight: 500">{b}</span><span style="{st}; font-weight: 500">{c}</span></div>'
diff=card(f'<div style="display: grid; grid-template-columns: 220px repeat(2, minmax(0, 1fr)); gap: 16px; font-size: 12px; font-weight: 800; color: {MUTE}"><span></span><span>НАЖИВО</span><span>У ТЕЛЕФОНІ</span></div>'
 +row("Хто вводить підказки","Суперники, на слух","Загадувач, сам пише")
 +row("Де звучать підказки","Уголос","Лише на екрані")
 +row("Перехоплення й відгадка","У телефоні, з підтвердженням","Так само",True)
 +row("Рахунок","Гра рахує сама","Так само",True)
 +row("Раундів","До 2 перехоплень або 2 збоїв, максимум 8","Так само",True)
 +row("Нотатки про суперників","Збираються самі","Так само",True)
 +row("Папірець","Не потрібен","Не потрібен",True),gap=0)
special='<div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px">'+''.join([chip("P19","Загадувач зник: «Загадаю я»"),chip("P31","Адмін зник: «Стати адміном»"),chip("P32","Немає зв'язку: усе збережено"),chip("P33","Помилка: текст і що робити"),chip("P17","Меню керування адміна")])+'</div>'
def dec(n,t,sub): return f'<div style="display: flex; gap: 12px; padding: 12px 0; border-bottom: 1px solid {LINE}"><span style="flex: none; width: 28px; height: 28px; border-radius: 8px; background: {INK}; color: {INV}; display: grid; place-items: center; font-family: {D}; font-size: 12px; font-weight: 700">{n}</span><div style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span style="font-weight: 800">{t}</span><span style="font-size: 14px; color: {MUTE}; line-height: 1.4">{sub}</span></div></div>'
decisions=card(
 dec(1,"Один раунд для обох режимів","Відрізняється тільки крок 1: хто вводить підказки. Решта однакова, тому і код, і тести спільні.")
 +dec(2,"Суперники записують підказки в «Наживо»","Отримують нотатки без папірця й одразу перехоплюють. Загадувач бачить запис і виправляє вголос.")
 +dec(3,"Відповідь команди підтверджує другий гравець","Захист від випадкового дотику. Якщо в команді лише один, хто відповідає, підтвердження немає.")
 +dec(4,"Максимум 8 раундів в обох режимах","Потім очки: перехоплення мінус збої. Рівно — нічия.")
 +dec(5,"Застряглий хід видно всім","Через 60 с без зв'язку команда бачить «не на зв'язку» і може загадати замість.")
 +dec(6,"Таймер показує, але не обмежує","Видно, хто тягне. Жорсткого ліміту немає, бо це гра для своїх.")
 +dec(7,"Одна заміна слова на команду","Тільки до перших підказок, щоб не перекроювати гру."),gap=0)
questions=card(
 dec("?","Один телефон на команду","Корисно, коли телефони не в усіх. Великий окремий режим, пропоную після запуску.")
 +dec("?","Пуш «твій хід»","Працює, якщо додати гру на домашній екран. Окрема робота, після редизайну.")
 +dec("?","Набори слів","Легкі, складні, свої. Після запуску.",),gap=0)
body=f'''<div style="display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 2px solid {INK}; padding-bottom: 16px">
<div style="display: flex; flex-direction: column; gap: 8px">{h1("Флоу Радіотиші",40)}<span style="font-size: 16px; color: {MUTE}">Хто що бачить на кожному кроці. Коди P01–P33 — артборди на сторінці «Теплий папір».</span></div>{wave(160)}</div>
{sec("Раунд: хто що бачить",round_,"Обидва режими йдуть одними кроками. Різниця тільки в першому: хто вводить підказки.")}
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px; align-items: start">
<div style="display: flex; flex-direction: column; gap: 32px">{sec("Шлях адміна",entry)}{sec("Шлях гравця за посиланням",join)}{sec("Вхід у гру, що вже йде",late)}{sec("Коли щось пішло не так",special)}</div>
<div style="display: flex; flex-direction: column; gap: 32px">{sec("Наживо проти телефону",diff)}</div></div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px; align-items: start">{sec("Рішення",decisions)}{sec("Відкладено",questions)}</div>'''
open(OUT+'/F00-Flow.dc.html','w').write(page('Флоу',body,w=1720,h=1900,pad='48px',gap=40))
print('ok')
