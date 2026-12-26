from kit import *
W=['гойдалка','рюкзак','равлик','мотор']
S={}
def online(name,c,state,ok=True):
    col=OK if ok else BAD
    return f'<div style="display: flex; align-items: center; gap: 8px; padding: 8px 0; border-top: 1px solid {LINE}">{av(name,c)}<span style="flex: 1; min-width: 0; font-size: 15px; font-weight: 800">{name}</span><span style="display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; color: {col}">{dot(col)}{state}</span></div>'
def timer(t,label):
    return f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; border-radius: 16px; background: {SUNK}"><span style="font-size: 15px; font-weight: 700">{label}</span><span style="font-family: {D}; font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums">{t}</span></div>'
def banner(text,kind='info',action=None):
    bg,fg=(INK,INV) if kind=='info' else (BAD,'#fff')
    a=f'<span style="flex: none; font-weight: 800; text-decoration: underline; text-underline-offset: 3px">{action}</span>' if action else ''
    return f'<div style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 16px; background: {bg}; color: {fg}; font-size: 15px; font-weight: 700; line-height: 1.35; box-shadow: {LIFT}"><span style="flex: 1; min-width: 0">{text}</span>{a}</div>'
def stake(text): return f'<div style="display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; color: {MUTE}">{text}</div>'
def clue_hist(rows):
    return card(h2("Що ми знаємо про суперників")+'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">'+''.join(f'<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0"><span style="width: 28px; height: 28px; border-radius: 8px; background: {SUNK}; display: grid; place-items: center; font-family: {D}; font-size: 13px; font-weight: 700">{i+1}</span>'+''.join(f'<span style="font-size: 13px; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere">{x}</span>' for x in col)+'</div>' for i,col in enumerate(rows))+'</div>')
S['P18-Phone-WaitClues']=('Телефон: суперники пишуть',f'''{hud("Раунд 2 з 8",0,(0,0),(0,1))}
{steps(0)}
{outline(badge("Чекай",MUTE,MUTE)+h2("Хвиля пише підказки",22)+p("Пише Юрко. Щойно він надішле, ви першими спробуєте перехопити код.",MUTE,15))}
{timer("0:48","Юрко думає")}
{clue_hist([["пляж, сонце"],["сіль"],["айсберг","зима"],[]])}
{bottom(btn("Ваші секретні слова","outline",h=48))}''')
S['P19-Offline-Giver']=('Загадувач зник',f'''{hud("Раунд 2 з 8",0,(0,0),(0,1))}
{steps(0)}
{outline(badge("Хід застряг",BAD,INK)+h2("Соломія не на зв'язку",22)+p("Вона мала загадувати код вашій команді. Схоже, телефон заблоковано або закрита вкладка.",MUTE,15))}
{card(h2("Ваша команда")+online("Оленка",T0,"тут")+online("Соломія",T0,"3 хв тому",False),gap=4)}
{p("Код отримає наступний у команді. Соломія загадуватиме, коли повернеться.",MUTE,14)}
{bottom(btn("Загадаю я замість Соломії"),btn("Почекати ще","link"))}''')
S['P20-Phone-Own']=('Телефон: відгадуєш свій код',f'''{hud("Раунд 2 з 8",0,(0,0),(0,1))}
{steps(2)}
<div style="display: flex; flex-direction: column; gap: 8px">{badge("Твій хід",T0,INK)}{h1("Відгадай код Соломії",28)}{p("Хвиля вже спробувала перехопити. Тепер ваша черга.",MUTE,15)}</div>
{picker(1,"морозко",W,4)}
{picker(2,"світло вночі",W,1)}
{picker(3,"смугастий",W,None)}
{bottom(btn("Вибери ще 1 слово","disabled"))}''')
S['P21-Phone-Propose']=('Телефон: підтвердження команди',f'''{hud("Раунд 2 з 8",1,(0,0),(0,1))}
{steps(1)}
<div style="display: flex; flex-direction: column; gap: 8px">{badge("Порадьтеся",T1,INK)}{h1("Юрко пропонує перехопити",26)}</div>
{code([3,1,4])}
{resrows([("морозко",3,"айсберг, зима"),("світло вночі",1,"пляж, сонце"),("смугастий",4,"ще не було")])}
{p("Відповідь піде, коли хтось іще з команди погодиться. Можна запропонувати свою.",MUTE,15)}
{bottom(btn("Погоджуюсь, надіслати"),btn("Запропонувати інший код","outline",h=48))}''')
S['P22-Phone-WaitFoe']=('Телефон: суперники перехоплюють',f'''{hud("Раунд 2 з 8",0,(0,0),(0,1))}
{steps(1)}
{outline(badge("Чекай",MUTE,MUTE)+h2("Хвиля перехоплює ваш код",22)+p("Соломія надіслала підказки. Поки суперники радяться, подумай, що відповіси.",MUTE,15))}
{timer("1:12","Хвиля радиться")}
{card(h2("Підказки Соломії")+resrows([("морозко","?","…"),("світло вночі","?","…"),("смугастий","?","…")]),gap=12)}
{bottom(btn("Ваші секретні слова","outline",h=48))}''')
S['P25-Lobby-Player']=('Лобі гравця',f'''{h1("Ти в грі",30)}
{p("Чекаємо, поки Оленка почне гру. Тримай телефон під рукою.",MUTE,16)}
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: stretch">{teamcard("Маяк",T0,[player("Оленка",T0,"адмін"),player("Соломія",T0,"ти")])}{teamcard("Хвиля",T1,[player("Юрко",T1),player("Зоя",T1)])}</div>
{card(f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px"><span style="font-weight: 800">Режим</span><span style="display: flex; align-items: center; gap: 8px; font-weight: 700">{svg(IC["mic"],18)}Наживо</span></div>'+p("Підказки вголос, суперники записують їх у телефон."),gap=8)}
{btn("Перейти в Хвилю","outline",h=48)}
{bottom(btn("Надіслати запрошення","outline","share",48),btn("Вийти з гри","link"))}''')
S['P26-Lobby-Short']=('Лобі: замало гравців',f'''{h1("Збираємо команди")}
{card(f'<div style="display: flex; align-items: center; justify-content: space-between"><span style="font-size: 13px; font-weight: 700; color: {MUTE}">Код гри</span><span style="font-family: {D}; font-size: 24px; font-weight: 800">476533</span></div>'+btn("Надіслати запрошення","outline","share",48),gap=12)}
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: stretch">{teamcard("Маяк",T0,[player("Оленка",T0,"ти · адмін"),player("Соломія",T0),player("Юрко",T0)])}{teamcard("Хвиля",T1,[player("Зоя",T1),f'<div style="display: flex; align-items: center; gap: 8px; padding: 8px 0; border-top: 1px solid {LINE}"><span style="width: 32px; height: 32px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px {LINE}; display: grid; place-items: center; color: {MUTE}">+</span><span style="font-size: 15px; font-weight: 700; color: {MUTE}">вільне місце</span></div>'])}</div>
{btn("Перемішати","outline",h=48)}
{bottom(stake(dot(BAD)+"У Хвилі має бути ще хоча б один гравець"),btn("Почати гру","disabled"))}''')
S['P27-Words-Swap']=('Початок: ваші слова',f'''{hud("Раунд 1 з 8",0,(0,0),(0,0))}
<div style="display: flex; flex-direction: column; gap: 8px; margin-top: 8px">{badge("Гра почалась")}{h1("Ваші слова на всю гру",28)}{p("Запам'ятайте їх. Якщо якесь слово незнайоме, замініть його, поки не почались підказки.",MUTE,15)}</div>
{card(words(W)+btn("Замінити одне слово","outline",h=48),gap=12)}
{p("Можна один раз на команду. Бачить уся ваша команда.",MUTE,14)}
{bottom(btn("Зрозуміло, граємо"))}''')
S['P28-Over-Tie']=('Кінець: нічия',f'''{hud("Раунд 8 з 8",0,(1,1),(1,1))}
{plaque("Кінець гри",MUTE,"Нічия","8 раундів, і рахунок рівний: по одному перехопленню й одному збою.",True,True)}
{card(f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">'+''.join(f'<div style="display: flex; flex-direction: column; gap: 4px"><span class="t" style="display: flex; align-items: center; gap: 8px; font-weight: 800">{dot(c)}{n}</span><span style="font-family: {D}; font-size: 32px; font-weight: 800">0</span><span style="font-size: 13px; color: {MUTE}; font-weight: 700">1 перехоплення − 1 збій</span></div>' for n,c in [("Маяк",T0),("Хвиля",T1)])+'</div>')}
{btn("Відкрити слова обох команд","outline",h=48)}
{bottom(btn("Грати ще раз із новими словами"),btn("Огляд гри","link"))}''')
S['P29-Over-Ended']=('Кінець: гру завершено',f'''{hud("Гру завершено",0,(1,0),(0,1))}
{plaque("Кінець гри",MUTE,"Гру завершила Оленка","Переможця немає. Ось слова обох команд.")}
{card(badge("Маяк",T0,INK)+words(W),gap=12)}
{card(badge("Хвиля",T1,INK)+words(['чайник','олівець','тінь','зефір']),gap=12)}
{bottom(btn("Грати ще раз із новими словами"),btn("Огляд гри","link"))}''')
def rev_row(r,c,clues,ok):
    return f'<div style="display: flex; flex-direction: column; gap: 4px; padding: 12px 0; border-top: 1px solid {LINE}"><div style="display: flex; align-items: center; justify-content: space-between"><span style="font-size: 13px; font-weight: 800; color: {MUTE}">Раунд {r}</span><span style="font-size: 13px; font-weight: 800; color: {OK if ok=="ok" else BAD}">{"відгадали" if ok=="ok" else ok}</span></div><div style="display: flex; flex-wrap: wrap; gap: 8px; font-size: 15px; font-weight: 700">'+''.join(f'<span style="display: flex; align-items: center; gap: 4px"><span style="width: 24px; height: 24px; border-radius: 8px; background: {HOT}; color: #fff; display: grid; place-items: center; font-family: {D}; font-size: 12px">{n}</span>{w}</span>' for n,w in clues)+'</div></div>'
S['P30-Review']=('Огляд гри',f'''<div style="display: flex; align-items: center; justify-content: space-between">{h1("Огляд гри",28)}<span style="font-size: 15px; font-weight: 700; color: {MUTE}; text-decoration: underline">Назад</span></div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 4px; border-radius: 16px; background: {SUNK}"><span style="height: 40px; border-radius: 12px; background: #fff; display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 800">{dot(T0)}Маяк</span><span style="height: 40px; display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 700; color: {MUTE}">{dot(T1)}Хвиля</span></div>
{card(words(W),pad=8,gap=8)}
{card(rev_row(1,0,[(3,"морозко"),(1,"світло вночі"),(4,"смугастий")],"ok")+rev_row(2,0,[(2,"похід"),(4,"двигун"),(1,"парк")],"перехопили")+rev_row(3,0,[(1,"дитинство"),(3,"повільно"),(2,"плечі")],"збій"),gap=0)}
{bottom(btn("Поділитися підсумком","outline","share",48))}''')
S['P31-Admin-Gone']=('Адмін зник',f'''{hud("Раунд 3 з 8",0,(1,0),(0,1))}
{banner("Оленка, адмін гри, не на зв'язку 3 хв. Без адміна не можна змінити команди чи завершити гру.","info","Стати адміном")}
{outline(badge("Чекай",MUTE,MUTE)+h2("Загадують суперники: Юрко",22)+p("Скоро почуєш їхні підказки.",MUTE,15))}
{words_card(W)}''')
S['P32-Reconnect']=('Немає зв\'язку',f'''<div style="opacity: .45; display: flex; flex-direction: column; gap: 12px">{hud("Раунд 3 з 8",0,(1,0),(0,1))}
{outline(badge("Чекай",MUTE,MUTE)+h2("Загадують суперники: Юрко",22)+p("Скоро почуєш їхні підказки.",MUTE,15))}
{words_card(W)}</div>
<div style="position: absolute; left: 16px; right: 16px; top: 16px">{banner("Немає зв'язку. Перепідключаємось… Твої слова й хід нікуди не зникнуть.","info")}</div>''')
S['P33-Error']=('Помилка',f'''<div style="position: absolute; left: 16px; right: 16px; top: 16px; z-index: 1">{banner("Таке ім'я вже є. Якщо це ти, вибери себе в списку. Якщо ні, додай літеру прізвища.","bad")}</div>
<div style="margin-top: 112px; display: flex; flex-direction: column; gap: 8px">{h1("Заходь у гру")}</div>
{card(f'<div style="display: flex; flex-direction: column; gap: 8px"><span style="font-weight: 800">Як тебе звати?</span><div style="height: 56px; border-radius: 16px; background: {CARD}; box-shadow: inset 0 0 0 2px {BAD}; padding: 0 16px; display: flex; align-items: center; font-size: 17px">Юрко</div></div>'+btn("Приєднатися"))}
{summary("Я вже в грі, але мене викинуло")}''')
out=OUT+''
for k,(t,b) in S.items(): open(f'{out}/{k}.dc.html','w').write(page(t,b))
print(len(S))
