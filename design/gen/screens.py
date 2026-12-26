from kit import *
W=['гойдалка','рюкзак','равлик','мотор']
S={}
small_brand=f'<div style="display: flex; align-items: center; justify-content: space-between"><span style="font-family: {D}; font-size: 17px; font-weight: 800">Радіотиша</span><span style="font-size: 13px; font-weight: 800; color: {MUTE}">Гра 476533</span></div>'
S['P01-Home']=('Головна',f'''<div style="margin-top: 24px">{h1("Радіотиша",44)}</div>{wave()}
{p("Гра для компанії від 4 людей. Дві команди, у кожного свій телефон. Передай код своїм так, щоб чужі не зрозуміли.",MUTE,16)}
{card(h2("Нова гра")+p("Створи гру й покажи друзям QR-код. Реєстрація не потрібна.")+btn("Створити гру"))}
{card(field("Маєш код гри?","6 цифр")+btn("Зайти","primary",h=48))}
{bottom(btn("Як грати","outline",h=48),p("Без реєстрації. Імена й ігри видаляються за добу після останнього ходу.",MUTE,13,"0; text-align: center"))}''')
S['P02-Join']=('Вхід у гру',f'''{small_brand}
<div style="margin-top: 24px; display: flex; flex-direction: column; gap: 8px">{h1("Заходь у гру")}{p("Тебе покликали в Радіотишу. Напиши ім'я, яке знають друзі.",MUTE,16)}</div>
{card(field("Як тебе звати?","Ім'я","Оленка")+btn("Приєднатися")+p("Хто заходить першим, той адмін: ділить команди й починає гру.",MUTE,14))}
{summary("Я вже в грі, але мене викинуло")}
{bottom(btn("Як грати","outline",h=48),btn("На головну: інша гра","link"))}''')
S['P03-Tutorial']=('Правила, крок 2',f'''<div style="display: flex; align-items: center; justify-content: space-between; font-weight: 800"><span>Як грати · 2 з 5</span><span style="color: {MUTE}; text-decoration: underline; font-weight: 600; font-size: 15px">Закрити</span></div>
<div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px">{''.join(f'<span style="height: 4px; border-radius: 999px; background: {HOT if i<2 else LINE}"></span>' for i in range(5))}</div>
{card(h1("Один загадує код",26)+p("Код — це три номери слів. Його бачить тільки той, хто зараз загадує.",INK,16)+code([2,4,1])+p("До кожного номера — підказка, у тому самому порядку:",INK,16)+resrows([("халат",2,"лікар"),("пекарня",4,"хліб"),("пляж",1,"море")]),gap=16)}
{bottom(btn("Далі"),btn("Назад","outline",h=48))}''')
S['P04-Lobby']=('Лобі',f'''{h1("Збираємо команди")}
{card(f'<div style="display: flex; gap: 16px; align-items: center"><div style="flex: none; width: 112px; height: 112px; border-radius: 16px; background: #fff; box-shadow: inset 0 0 0 1.5px {LINE}; display: grid; place-items: center"><svg width="96" height="96" viewBox="0 0 21 21" role="img" aria-label="QR-код" shape-rendering="crispEdges"><g fill="{INK}"><path d="M0 0h7v7H0zM14 0h7v7h-7zM0 14h7v7H0z"></path><path fill="#fff" d="M1 1h5v5H1zM15 1h5v5h-5zM1 15h5v5H1z"></path><path d="M2 2h3v3H2zM16 2h3v3h-3zM2 16h3v3H2zM9 1h1v2H9zM11 3h2v1h-2zM8 5h2v2H8zM9 9h3v1H9zM13 8h1v3h-1zM15 9h3v1h-3zM19 11h1v2h-1zM8 12h2v2H8zM11 12h1v4h-1zM14 13h3v1h-3zM17 15h2v2h-2zM13 17h2v3h-2zM9 17h1v3H9zM16 19h4v1h-4zM0 9h2v1H0zM3 10h3v1H3zM5 12h1v1H5z"></path></g></svg></div><div style="min-width: 0; display: flex; flex-direction: column; gap: 8px"><span style="font-size: 13px; font-weight: 700; color: {MUTE}">Код гри</span><span style="font-family: {D}; font-size: 32px; font-weight: 800; line-height: 1; letter-spacing: .02em">476533</span><span style="font-size: 13px; color: {MUTE}; line-height: 1.35">Наведіть камеру на QR або введіть код на сайті</span></div></div>',pad=16)}
{btn("Надіслати запрошення","outline","share",48)}
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: stretch">{teamcard("Маяк",T0,[player("Оленка",T0,"ти · адмін"),player("Соломія",T0)])}{teamcard("Хвиля",T1,[player("Юрко",T1),player("Максиміліан-Юрій",T1,"",'читає правила')])}</div>
{card(h2("Як граємо")+seg("Наживо","У телефоні")+p("Загадувач каже підказки вголос, суперники записують їх у телефон. Рахунок гра веде сама."),pad=16)}
{bottom(btn("Почати гру"))}''')
def rec(i,clue,done=True):
    return f'<div style="display: flex; align-items: center; gap: 12px; padding: 12px 0; border-top: 1px solid {LINE}"><span style="width: 28px; height: 28px; border-radius: 8px; background: {SUNK}; display: grid; place-items: center; font-family: {D}; font-size: 13px; font-weight: 700">{i}</span><span style="flex: 1; font-weight: 800; color: {INK if done else MUTE}">{clue}</span><span style="color: {OK if done else MUTE}">{svg(IC["check"],18) if done else "…"}</span></div>'
S['P05-Live-Giver']=('Наживо: твій хід',f'''{hud("Раунд 2 з 8",0,(1,0),(0,1))}
<div style="display: flex; flex-direction: column; gap: 8px; margin-top: 8px">{badge("Твій хід")}{h1("Дай три підказки вголос",32)}</div>
{say([(2,"рюкзак"),(4,"мотор"),(1,"гойдалка")])}
{card(f'<div style="display: flex; align-items: center; justify-content: space-between"><span style="font-weight: 800">Хвиля записує</span><span style="font-size: 13px; font-weight: 800; color: {MUTE}">2 з 3</span></div>'+rec(1,"похід")+rec(2,"двигун")+rec(3,"чекаємо",False),gap=0)}
{p("Кажи повільно й по черзі. Якщо записали не те, повтори вголос.",MUTE,14)}
{bottom(btn("Передати хід іншому","link"))}''')
S['P06-Live-Mate']=('Наживо: напарник слухає',f'''{hud("Раунд 2 з 8",0,(1,0),(0,1))}
{outline(badge("Слухай",T0,INK)+h2("Загадує Соломія з твоєї команди",22)+p("Хвиля записує її підказки. Щойно запише, вибереш код тут, у телефоні.",MUTE,15))}
{words_card(W)}
{card(f'<div style="display: flex; align-items: center; justify-content: space-between"><span style="font-weight: 800">Почуті підказки</span><span style="font-size: 13px; font-weight: 800; color: {MUTE}">1 з 3</span></div>'+rec(1,"похід")+rec(2,"чекаємо",False)+rec(3,"чекаємо",False),gap=0)}''')
S['P07-Live-Foe']=('Наживо: суперники записують',f'''{hud("Раунд 2 з 8",1,(1,0),(0,1))}
<div style="display: flex; flex-direction: column; gap: 8px">{badge("Ваш хід",T1,INK)}{h1("Запишіть, що каже Соломія",26)}{p("По черзі, як чуєте. Пише будь-хто з команди, інші бачать одразу.",MUTE,15)}</div>
{field("Перша підказка","Що вона сказала?","похід",1)}
{field("Друга підказка","Що вона сказала?","двигун",2)}
{field("Третя підказка","Слухаємо…","",3)}
{bottom(btn("Записали, перехоплюємо"))}''')
S['P08-Live-Waiting']=('Наживо: загадувач чекає',f'''{hud("Раунд 2 з 8",0,(1,0),(0,1))}
{steps(1)}
{outline(badge("Чекай",MUTE,MUTE)+h2("Хвиля перехоплює твій код",22)+p("Підказки записано. Потім код вгадує Оленка, і гра порахує результат сама.",MUTE,15))}
{resrows([("похід",2,"рюкзак"),("двигун",4,"мотор"),("парк",1,"гойдалка")])}
{bottom(p("Нічого натискати не треба",MUTE,14,"0; text-align: center"))}''')
S['P09-Phone-Giver']=('У телефоні: пишеш підказки',f'''{hud("Раунд 2 з 8",0,(0,0),(0,1))}
{steps(0)}
<div style="display: flex; flex-direction: column; gap: 8px">{badge("Твій хід")}{h1("Загадай код напарнику",28)}{p("Код 3‑1‑4 бачиш тільки ти. По одній підказці до кожного слова.",MUTE,15)}</div>
{field("холодильник","Твоя підказка","морозко",3)}
{field("гойдалка","Твоя підказка","світло вночі",1)}
{field("кавун","Твоя підказка","",4)}
{bottom(btn("Надіслати підказки"))}''')
S['P10-Phone-Intercept']=('У телефоні: перехоплення',f'''{hud("Раунд 2 з 8",1,(0,0),(0,1))}
{steps(1)}
<div style="display: flex; flex-direction: column; gap: 8px">{badge("Твій хід",T1,INK)}{h1("Перехопіть код",28)}{p("Біля номерів — старі підказки суперників. До якого пасує нова?",MUTE,15)}</div>
{picker(1,"морозко",["пляж, сонце","сіль","айсберг, зима","ще не було"],3)}
{picker(2,"світло вночі",["пляж, сонце","сіль","айсберг, зима","ще не було"],0)}
{bottom(btn("Вибрано 1 з 3","disabled"))}''')
S['P11-Phone-Result']=('У телефоні: підсумок',f'''{hud("Раунд 2 з 8",0,(0,0),(1,1))}
{steps(3)}
{plaque("Хвиля перехоплює",T1,"Суперники перехопили ваш код","Маяк: код був 3‑1‑4. Ще одне перехоплення — і Хвиля виграє.")}
{resrows([("морозко",3,"холодильник"),("світло вночі",1,"гойдалка"),("смугастий",4,"кавун")])}
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">{card(f'<span style="font-size: 13px; color: {MUTE}; font-weight: 700">Ваша відповідь</span><span style="font-family: {D}; font-size: 19px; font-weight: 700">3‑1‑4</span><span style="color: {OK}; font-weight: 800; font-size: 14px">правильно</span>',gap=4)}{card(f'<span style="font-size: 13px; color: {MUTE}; font-weight: 700">Хвиля сказала</span><span style="font-family: {D}; font-size: 19px; font-weight: 700">3‑1‑4</span><span style="color: {BAD}; font-weight: 800; font-size: 14px">перехоплено</span>',gap=4)}</div>
{bottom(btn("Далі: загадує Юрко (Хвиля)"))}''')
S['P12-Over']=('Кінець гри',f'''{hud("Гру завершено",0,(2,0),(0,1))}
{plaque("Кінець гри",T0,"Ви перемогли!","Перемогла команда Маяк: два перехоплення.",True,True)}
{card(h2("Слова суперників")+words(['чайник','олівець','тінь','зефір']))}
{card(h2("Ваші слова")+words(W),bg=SUNK,shadow=False)}
{bottom(btn("Грати ще раз із новими словами"),btn("Змінити команди","outline",h=48))}''')
S['P13-Request']=('Запит на вхід',f'''{hud("Раунд 2 з 8",0,(1,0),(0,1))}
{outline(badge("Чекай",MUTE,MUTE)+h2("Загадують суперники: Юрко",22)+p("Скоро почуєш їхні підказки.",MUTE,15))}
{words_card(W)}
<div style="position: absolute; inset: 0; background: rgba(27,26,23,.28)"></div>
<div style="position: absolute; left: 8px; right: 8px; bottom: 8px; background: {CARD}; border-radius: 24px; padding: 16px 16px 24px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 -6px 50px rgba(27,26,23,.3)">
<span style="align-self: center; width: 40px; height: 4px; border-radius: 999px; background: {LINE}"></span>
{h2("Зоя хоче до вашої команди",21)}
<div style="display: flex; align-items: baseline; gap: 12px"><span style="font-size: 15px; color: {MUTE}; font-weight: 700">Номер запиту</span><span style="font-family: {D}; font-size: 34px; font-weight: 800">20</span></div>
{p("Спитай уголос, чи в людини на екрані цей номер. Хто зайде, побачить ваші слова.",MUTE,15)}
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">{btn("Пустити")}{btn("Відмовити","outline")}</div></div>''')
S['P14-Late']=('Гра вже йде',f'''{small_brand}
<div style="margin-top: 16px">{h1("Гра вже йде. Хто ти?",28)}</div>
{card(p("Щоб повернутися, потрібен дозвіл твоєї команди.",MUTE,15)+''.join(f'<span style="display: flex; align-items: center; gap: 8px; min-height: 56px; padding: 0 12px; border-radius: 16px; box-shadow: inset 0 0 0 1.5px {LINE}; font-weight: 800">{av(n,c)}{n}</span>' for n,c in [("Оленка",T0),("Соломія",T0),("Юрко",T1),("Максиміліан-Юрій",T1)]),gap=8)}
{card(field("Ще не в грі? Напиши ім'я","Ім'я","Зоя")+btn("Попроситися в гру",h=48))}''')
S['P15-Waiting']=('Чекаємо на дозвіл',f'''{small_brand}
<div style="flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px">
{card(h1("Чекаємо на дозвіл",26)+p("Хтось із твоєї команди має натиснути «Пустити» для імені Зоя. Скажи їм номер:",MUTE,16)+f'<span style="font-family: {D}; font-size: 72px; line-height: 1; font-weight: 800; text-align: center; padding: 12px 0">20</span>'+btn("Скасувати","outline",h=48),gap=12)}</div>
<div style="padding-bottom: 28px">{btn("На головну: інша гра","link")}</div>''')
S['P16-Gone']=('Гри вже немає',f'''<div style="margin-top: 24px">{h1("Радіотиша",44)}</div>{wave()}
{card(h1("Гри 999999 вже немає",24)+p("Перевір код або створи нову. Ігри видаляються за добу після останнього ходу.",MUTE,15))}
{card(h2("Нова гра")+p("Створи гру й покажи друзям QR-код.")+btn("Створити гру"))}
{bottom(btn("На головну: інша гра","link"))}''')
S['P17-Admin']=('Керування грою',f'''{hud("Раунд 2 з 8",0,(1,0),(0,1))}
{words_card(W)}
<div style="position: absolute; inset: 0; background: rgba(27,26,23,.28)"></div>
<div style="position: absolute; left: 8px; right: 8px; bottom: 8px; background: {CARD}; border-radius: 24px; padding: 16px 16px 24px; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 -6px 50px rgba(27,26,23,.3)">
<span style="align-self: center; width: 40px; height: 4px; border-radius: 999px; background: {LINE}"></span>
{h2("Керування грою",21)}
{btn("Передати хід іншому","outline",h=48)}{btn("Змінити команди","outline",h=48)}{btn("Завершити й відкрити слова","danger",h=48)}{btn("Почати заново з новими словами","danger",h=48)}{btn("Натисни ще раз: рахунок зникне","confirm",h=48)}{btn("Скинути все: усі заходять заново","link")}</div>''')
import os
out=OUT+''
for k,(t,b) in S.items():
    open(f'{out}/{k}.dc.html','w').write(page(t,b))
print(len(S))
