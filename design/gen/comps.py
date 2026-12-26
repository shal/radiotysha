from kit import *
def sec(t,inner): return f'<div style="display: flex; flex-direction: column; gap: 12px"><span style="font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: {MUTE}">{t}</span>{inner}</div>'
def sw(name,hexv,fg=INK):
    return f'<div style="display: flex; flex-direction: column; gap: 8px"><span style="height: 64px; border-radius: 16px; background: {hexv}; box-shadow: inset 0 0 0 1px rgba(27,26,23,.08)"></span><span style="font-size: 13px; font-weight: 800">{name}</span><span style="font-size: 12px; color: {MUTE}">{hexv}</span></div>'
def ruler(r,label,size=64):
    return f'<div style="display: flex; flex-direction: column; gap: 8px; align-items: flex-start"><span style="width: {size}px; height: {size}px; border-radius: {r}; background: {CARD}; box-shadow: inset 0 0 0 1.5px {INK}"></span><span style="font-size: 13px; font-weight: 800; line-height: 1.3">{label}</span></div>'
def space(n): return f'<div style="display: flex; align-items: center; gap: 12px"><span style="width: {n}px; height: 16px; background: {HOT}; border-radius: 999px"></span><span style="font-size: 13px; font-weight: 700">{n}</span></div>'
radii=f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px">{ruler("24px","24 картки, панелі")}{ruler("16px","16 кнопки, поля, плитки")}{ruler("8px","8 дрібне до 40 px")}{ruler("999px","коло: рахунок, аватар")}</div>'
nest=f'<div style="background: {CARD}; border-radius: 24px; padding: 8px; box-shadow: {LIFT}; display: flex; align-items: center; gap: 16px">{tile(3)}<span style="font-size: 14px; font-weight: 700; line-height: 1.35">24 мінус відступ 8 = 16. Вкладений радіус завжди менший на відступ.</span></div>'
spacing='<div style="display: flex; flex-direction: column; gap: 8px">'+''.join(space(n) for n in (4,8,12,16,24,32))+'</div>'
rules=f'<div style="display: flex; flex-direction: column; gap: 8px">{p("Сітка 4 px. Поля екрана 16, між картками 12, усередині картки 16, між плитками 8.",INK,14)}{p("Висота: головна кнопка й поле 56, друга кнопка 48, дрібне 40 і 28.",INK,14)}</div>'
colors=f'<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px">{sw("Папір",BG)}{sw("Картка",CARD)}{sw("Заглиблення",SUNK)}{sw("Чорнило",INK)}{sw("Тихий текст",MUTE)}{sw("Лінія",LINE)}{sw("Акцент коду",HOT)}{sw("Маяк",T0)}{sw("Хвиля",T1)}{sw("Так",OK)}{sw("Збій",BAD)}{sw("Світлий текст",INV)}</div>'
typ=f'''<div style="display: flex; flex-direction: column; gap: 16px">
<div><span style="font-size: 12px; color: {MUTE}">Unbounded 800 · 44 / 32 / 26</span>{h1("Радіотиша",44)}</div>
{h1("Дай три підказки вголос",30)}
<div><span style="font-size: 12px; color: {MUTE}">Unbounded 700 · цифри коду</span><div style="display: flex; gap: 12px; margin-top: 8px">{tile(3)}{tile(1)}{tile(4)}</div></div>
<div><span style="font-size: 12px; color: {MUTE}">Manrope 800 · 19 заголовок картки</span>{h2("Ваші секретні слова")}</div>
<div><span style="font-size: 12px; color: {MUTE}">Manrope 500 · 15–17 текст</span>{p("По одній підказці на слово, згори вниз. Саме слово й номер не кажи.",INK,16)}</div>
<div><span style="font-size: 12px; color: {MUTE}">Manrope 800 · 13 мітка</span>{badge("Твій хід")}</div></div>'''
buttons='<div style="display: flex; flex-direction: column; gap: 8px">'+btn("Головна дія")+btn("Друга дія","outline",h=48)+btn("Небезпечна дія","danger",h=48)+btn("Натисни ще раз: точно?","confirm",h=48)+btn("Вибрано 2 з 3","disabled")+btn("Надіслати запрошення","outline","share",48)+btn("Посилання","link")+'</div>'
huds=f'<div style="display: flex; flex-direction: column; gap: 12px">{hud("Раунд 2 з 8",0,(1,0),(0,1))}{hud("Раунд 3",1,(0,1),(1,0))}<span style="font-size: 13px; color: {MUTE}">● перехоплення · ✕ збої · темна пігулка — ваша команда</span>{steps(1)}{steps(0,1)}</div>'
badges=f'<div style="display: flex; flex-wrap: wrap; gap: 16px">{badge("Твій хід")}{badge("Слухай і відгадуй",T0,INK)}{badge("Слухай і перехоплюй",T1,INK)}{badge("Чекай",MUTE,MUTE)}{badge("Збій",BAD,INK)}{badge("Код відгадано",OK,INK)}</div>'
secret=f'<div style="display: flex; flex-direction: column; gap: 12px">{code([3,1,4])}{say([(3,"холодильник")])}{words(["гойдалка","рюкзак","равлик","мотор"])}{words(["гойдалка","рюкзак","равлик","мотор"],True)}</div>'
inputs=f'<div style="display: flex; flex-direction: column; gap: 12px">{picker(1,"морозко",["пляж, сонце","сіль","айсберг, зима","ще не було"],3)}{field("Як тебе звати?","Ім\'я")}{field("холодильник","Твоя підказка","морозко",3)}{seg("Наживо","У телефоні")}</div>'
groups=f'<div style="display: flex; flex-direction: column; gap: 12px"><div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: stretch">{teamcard("Маяк",T0,[player("Оленка",T0,"ти · адмін"),player("Соломія",T0,"","не на зв\'язку")])}{teamcard("Хвиля",T1,[player("Юрко",T1),player("Максиміліан-Юрій",T1)])}</div>{plaque("Хвиля перехоплює",T1,"Суперники перехопили ваш код","Маяк: код був 3‑1‑4")}{plaque("Кінець гри",T0,"Ви перемогли!","Два перехоплення в Маяка.",True)}{summary("Ваші старі підказки",6)}{resrows([("морозко",3,"холодильник"),("світло вночі",1,"гойдалка")])}</div>'
body=f'''<div style="display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 2px solid {INK}; padding-bottom: 16px">
<div>{h1("Радіотиша · Теплий папір",40)}<span style="display: block; margin-top: 8px; font-size: 16px; color: {MUTE}">Кольори, шрифти й компоненти. Папір — фон, біле — картки, помаранчеве — тільки цифри коду, чорне — головна дія.</span></div>{wave(160)}</div>
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px; align-items: start">
<div style="display: flex; flex-direction: column; gap: 32px">{sec("Кольори",colors)}{sec("Радіуси",radii+nest)}{sec("Відступи",spacing+rules)}</div>
<div style="display: flex; flex-direction: column; gap: 32px">{sec("Кнопки",buttons)}{sec("Рахунок і кроки",huds)}{sec("Мітки",badges)}</div>
<div style="display: flex; flex-direction: column; gap: 32px">{sec("Секрети: код і слова",secret)}{sec("Вибір і поля",inputs)}</div>
<div style="display: flex; flex-direction: column; gap: 32px">{sec("Команди, плашки, історія",groups)}{sec("Шрифти",typ)}</div></div>'''
open(OUT+'/P00-Components.dc.html','w').write(page('Компоненти',body,w=1720,h=1560,pad='48px',extra='; gap: 32px'))
print('ok')
