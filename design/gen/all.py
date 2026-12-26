from kit2 import *
W=['гойдалка','рюкзак','равлик','мотор'];F=['чайник','олівець','тінь','зефір']
FOE=["пляж, сонце","сіль","айсберг, зима","ще не було"]
S={}
G=lambda st=None,me=0,s0=(1,0),s1=(0,1),r="Раунд 2 з 8",skip=None: top(hud(r,me,s0,s1),st,skip)
QR=f'<div style="flex: none; width: 112px; height: 112px; border-radius: 16px; background: #fff; box-shadow: inset 0 0 0 1.5px {LINE}; display: grid; place-items: center"><svg width="96" height="96" viewBox="0 0 21 21" role="img" aria-label="QR-код" shape-rendering="crispEdges"><g fill="{INK}"><path d="M0 0h7v7H0zM14 0h7v7h-7zM0 14h7v7H0z"></path><path fill="#fff" d="M1 1h5v5H1zM15 1h5v5h-5zM1 15h5v5H1z"></path><path d="M2 2h3v3H2zM16 2h3v3h-3zM2 16h3v3H2zM9 1h1v2H9zM11 3h2v1h-2zM8 5h2v2H8zM9 9h3v1H9zM13 8h1v3h-1zM15 9h3v1h-3zM19 11h1v2h-1zM8 12h2v2H8zM11 12h1v4h-1zM14 13h3v1h-3zM17 15h2v2h-2zM13 17h2v3h-2zM9 17h1v3H9zM16 19h4v1h-4zM0 9h2v1H0zM3 10h3v1H3zM5 12h1v1H5z"></path></g></svg></div>'
INVITE=card(f'<div style="display: flex; gap: 16px; align-items: center">{QR}<div style="min-width: 0; display: flex; flex-direction: column; gap: 4px"><span style="{T["cap"]}; color: {MUTE}">Код гри</span><span style="{num(32)}; font-weight: 800">476533</span><span style="{T["sm"]}; color: {MUTE}">Наведіть камеру на QR або введіть код на сайті</span></div></div>'+btn("Надіслати запрошення","outline","share"))
MODE=card(chead("Як граємо")+seg("Наживо","У телефоні")+p("Загадувач каже підказки вголос, суперники записують їх у телефон. Рахунок гра веде сама.",MUTE,"sm"))
# --- вхід і лобі
S['P01-Home']=('Головна',f'''{title("Радіотиша",display=True)}{wave()}
{p("Гра для компанії від 4 людей. Дві команди, у кожного свій телефон. Передай код своїм так, щоб чужі не зрозуміли.")}
{card(chead("Нова гра")+p("Створи гру й покажи друзям QR-код. Реєстрація не потрібна.",MUTE,"sm")+btn("Створити гру"))}
{card(field("Маєш код гри?","6 цифр")+btn("Зайти","outline"))}
{actions(btn("Як грати","link"),p("Імена й ігри видаляються за добу після останнього ходу.",MUTE,"sm","; text-align: center"))}''')
S['P02-Join']=('Вхід у гру',f'''{brand()}{title("Заходь у гру",lead="Тебе покликали в Радіотишу. Напиши ім'я, яке знають друзі.")}
{card(field("Як тебе звати?","Ім'я","Оленка")+btn("Приєднатися")+p("Хто заходить першим, той адмін: ділить команди й починає гру.",MUTE,"sm"))}
{summary("Я вже в грі, але мене викинуло")}
{actions(btn("Як грати","outline"),btn("На головну: інша гра","link"))}''')
S['P03-Tutorial']=('Правила, крок 2',f'''{sub("Як грати · 2 з 5")}
<div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px">{''.join(f'<span style="height: 4px; border-radius: 999px; background: {HOT if i<2 else LINE}"></span>' for i in range(5))}</div>
{title("Один загадує код",lead="Код — це три номери слів. Його бачить тільки той, хто зараз загадує.")}
{code([2,4,1])}
{p("До кожного номера — підказка, у тому самому порядку:")}
{resrows([("халат",2,"лікар"),("пекарня",4,"хліб"),("пляж",1,"море")])}
{actions(btn("Далі"),btn("Назад","outline"))}''')
S['P04-Lobby']=('Лобі адміна',f'''{brand("Ти адмін")}{title("Збираємо команди")}
{INVITE}
{teams(teamcard("Маяк",T0,[player("Оленка",T0,"ти"),player("Соломія",T0)]),teamcard("Хвиля",T1,[player("Юрко",T1),player("Максиміліан-Юрій",T1,"",'читає правила')]))}
{MODE}
{actions(btn("Почати гру"))}''')
S['P25-Lobby-Player']=('Лобі гравця',f'''{brand()}{title("Ти в грі",lead="Чекаємо, поки Оленка почне гру. Тримай телефон під рукою.")}
{teams(teamcard("Маяк",T0,[player("Оленка",T0,"адмін"),player("Соломія",T0,"ти")]),teamcard("Хвиля",T1,[player("Юрко",T1),player("Зоя",T1)]))}
{card(chead("Як граємо",f'<span style="display: flex; align-items: center; gap: 8px; {T["smb"]}">{svg(IC["mic"],16)}Наживо</span>')+p("Підказки вголос, суперники записують їх у телефон.",MUTE,"sm"))}
{btn("Перейти в Хвилю","outline")}
{actions(btn("Надіслати запрошення","outline","share"),btn("Вийти з гри","link"))}''')
S['P26-Lobby-Short']=('Лобі: замало гравців',f'''{brand("Ти адмін")}{title("Збираємо команди")}
{INVITE}
{teams(teamcard("Маяк",T0,[player("Оленка",T0,"ти"),player("Соломія",T0),player("Юрко",T0)]),teamcard("Хвиля",T1,[player("Зоя",T1),placeholder_player()]))}
{btn("Перемішати","outline")}
{actions(f'<span style="display: flex; align-items: center; justify-content: center; gap: 8px; {T["smb"]}; color: {BAD}">{dot(BAD)}У Хвилі має бути щонайменше двоє</span>',btn("Почати гру","disabled"))}''')
S['P27-Words-Swap']=('Початок: ваші слова',f'''{G(None,0,(0,0),(0,0),"Раунд 1 з 8")}
{title("Ваші слова на всю гру","Гра почалась",lead="Запам'ятайте їх. Незнайоме слово можна замінити, поки не почались підказки.")}
{card(words(W)+btn("Замінити одне слово","outline")+p("Один раз на команду. Бачить уся ваша команда.",MUTE,"sm"))}
{actions(btn("Зрозуміло, граємо"))}''')
# --- крок 1
S['P05-Live-Giver']=('Наживо: твій хід',f'''{G(0)}
{title("Дай три підказки вголос","Твій хід")}
{say([(2,"рюкзак"),(4,"мотор"),(1,"гойдалка")])}
{card(chead("Хвиля записує",count("2 з 3"))+'<div>'+rec(1,"похід",first=True)+rec(2,"двигун")+rec(3,"слухають",False)+'</div>',gap=4)}
{actions(btn("Передати хід іншому","link"))}''')
S['P06-Live-Mate']=('Наживо: напарник слухає',f'''{G(0)}
{title("Загадує Соломія","Слухай",T0,"Хвиля записує її підказки. Щойно запише, вибереш код тут.")}
{card(chead("Почуті підказки",count("1 з 3"))+'<div>'+rec(1,"похід",first=True)+rec(2,"слухаємо",False)+rec(3,"слухаємо",False)+'</div>',gap=4)}
{words_card(W)}
{actions(status("Відповідаєш після суперників"))}''')
S['P07-Live-Foe']=('Наживо: суперники записують',f'''{G(0,1)}
{title("Запишіть, що каже Соломія","Ваш хід",T1,"По черзі, як чуєте. Пише будь-хто з команди, інші бачать одразу.")}
{field("Перша підказка","Що вона сказала?","похід",1)}
{field("Друга підказка","Що вона сказала?","двигун",2)}
{field("Третя підказка","Слухаємо…","",3)}
{actions(btn("Записали, перехоплюємо"))}''')
S['P09-Phone-Giver']=('Телефон: пишеш підказки',f'''{G(0,0,(0,0))}
{title("Загадай код напарнику","Твій хід",lead="Код 3‑1‑4 бачиш тільки ти. По одній підказці до кожного слова.")}
{field("холодильник","Твоя підказка","морозко",3)}
{field("гойдалка","Твоя підказка","світло вночі",1)}
{field("кавун","Твоя підказка","",4)}
{actions(btn("Надіслати підказки"))}''')
S['P18-Phone-WaitClues']=('Телефон: чекаєш підказок',f'''{G(0,0,(0,0))}
{title("Хвиля пише підказки","Чекай",MUTE,"Пише Юрко. Щойно надішле, ви першими спробуєте перехопити.")}
{timer("0:48","Юрко думає")}
{notes([["пляж, сонце"],["сіль"],["айсберг","зима"],[]])}
{actions(btn("Ваші секретні слова","outline"))}''')
# --- кроки 2–4
S['P08-Live-Waiting']=('Загадувач чекає',f'''{G(1)}
{title("Хвиля перехоплює твій код","Чекай",MUTE,"Потім код вгадує Оленка, і гра порахує результат сама.")}
{resrows([("похід",2,"рюкзак"),("двигун",4,"мотор"),("парк",1,"гойдалка")])}
{actions(status("Нічого натискати не треба"))}''')
S['P22-Phone-WaitFoe']=('Чекаєш перехоплення',f'''{G(1)}
{title("Хвиля перехоплює ваш код","Чекай",MUTE,"Поки суперники радяться, подумай, що відповіси.")}
{timer("1:12","Хвиля радиться")}
{card(chead("Підказки Соломії")+resrows([("морозко","?","…"),("світло вночі","?","…"),("смугастий","?","…")],SUNK))}
{actions(btn("Ваші секретні слова","outline"))}''')
S['P10-Phone-Intercept']=('Перехоплення',f'''{G(1,1)}
{title("Перехопіть код","Твій хід",T1,"Біля номерів — старі підказки суперників.")}
{picker(1,"морозко",FOE,3)}
{picker(2,"світло вночі",FOE,0)}
{actions(btn("Вибрано 1 з 3","disabled"))}''')
S['P21-Phone-Propose']=('Підтвердження команди',f'''{G(1,1)}
{title("Юрко пропонує перехопити","Порадьтеся",T1)}
{code([3,1,4])}
{resrows([("морозко",3,"айсберг, зима"),("світло вночі",1,"пляж, сонце"),("смугастий",4,"ще не було")])}
{p("Відповідь піде, коли хтось іще з команди погодиться.",MUTE,"sm")}
{actions(btn("Погоджуюсь, надіслати"),btn("Запропонувати інший код","outline"))}''')
S['P20-Phone-Own']=('Відгадка',f'''{G(2)}
{title("Відгадай код Соломії","Твій хід",T0)}
{picker(1,"морозко",W,4)}
{picker(2,"світло вночі",W,1)}
{picker(3,"смугастий",W,None)}
{actions(btn("Вибери ще одне слово","disabled"))}''')
S['P11-Phone-Result']=('Підсумок раунду',f'''{G(3,0,(0,0),(1,1))}
{outcome("Хвиля перехоплює",T1,"Суперники перехопили ваш код","Код був 3‑1‑4. Ще одне перехоплення — і Хвиля виграє.")}
{resrows([("морозко",3,"холодильник"),("світло вночі",1,"гойдалка"),("смугастий",4,"кавун")])}
{two(stat("Ваша відповідь","3‑1‑4","правильно",OK),stat("Хвиля сказала","3‑1‑4","перехоплено",BAD))}
{actions(btn("Далі: загадує Юрко"))}''')
# --- кінець
S['P12-Over']=('Перемога',f'''{G(None,0,(2,0),(0,1),"Гру завершено")}
{outcome("Кінець гри",T0,"Ви перемогли!","Маяк двічі перехопив код Хвилі.",True)}
{card(chead("Слова суперників")+words(F))}
{card(chead("Ваші слова")+words(W))}
{actions(btn("Грати ще раз"),btn("Огляд гри","link"))}''')
S['P28-Over-Tie']=('Нічия',f'''{G(None,0,(1,1),(1,1),"Раунд 8 з 8")}
{outcome("Кінець гри",MUTE,"Нічия","8 раундів, рахунок рівний.",True)}
{two(stat("Маяк","0 очок","+1 перехоп., −1 збій",MUTE),stat("Хвиля","0 очок","+1 перехоп., −1 збій",MUTE))}
{card(chead("Слова суперників")+words(F))}
{actions(btn("Грати ще раз"),btn("Огляд гри","link"))}''')
S['P29-Over-Ended']=('Завершено адміном',f'''{G(None,0,(1,0),(0,1),"Гру завершено")}
{outcome("Кінець гри",MUTE,"Гру завершила Оленка","Переможця немає. Ось слова обох команд.")}
{card(chead("Слова суперників")+words(F))}
{card(chead("Ваші слова")+words(W))}
{actions(btn("Грати ще раз"),btn("Огляд гри","link"))}''')
def rr(r,clues,res,c,first=False):
    return f'<div style="display: flex; flex-direction: column; gap: 8px; padding: 12px 0; {"" if first else "border-top: 1px solid "+LINE}"><div style="display: flex; justify-content: space-between"><span style="{T["cap"]}; color: {MUTE}">Раунд {r}</span><span style="{T["cap"]}; color: {c}">{res}</span></div><div style="display: flex; flex-wrap: wrap; gap: 8px 12px">'+''.join(f'<span style="display: flex; align-items: center; gap: 8px; {T["smb"]}">{chip(n,True)}{w}</span>' for n,w in clues)+'</div></div>'
S['P30-Review']=('Огляд гри',f'''{sub("Гра 476533")}{title("Огляд гри")}
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 8px; border-radius: 16px; background: {SUNK}"><span style="height: 40px; border-radius: 8px; background: #fff; display: flex; align-items: center; justify-content: center; gap: 8px; {T["smb"]}">{dot(T0)}Маяк</span><span style="height: 40px; display: flex; align-items: center; justify-content: center; gap: 8px; {T["smb"]}; color: {MUTE}">{dot(T1)}Хвиля</span></div>
{card(words(W))}
{card('<div>'+rr(1,[(3,"морозко"),(1,"світло вночі"),(4,"смугастий")],"відгадали",OK,True)+rr(2,[(2,"похід"),(4,"двигун"),(1,"парк")],"перехопили",BAD)+rr(3,[(1,"дитинство"),(3,"повільно"),(2,"плечі")],"збій",BAD)+'</div>',pad=16,gap=0)}
{actions(btn("Поділитися підсумком","outline","share"))}''')
# --- запити, збої, керування
WAIT=lambda: title("Загадують суперники","Чекай",MUTE,"Загадує Юрко. Скоро почуєш підказки.")
S['P13-Request']=('Запит на вхід',f'''{G(0)}{WAIT()}{words_card(W)}
{sheet(f'<h2 style="margin: 0; {T["h2"]}">Зоя хоче до вашої команди</h2>',f'<div style="display: flex; align-items: center; gap: 12px"><span style="{T["sm"]}; color: {MUTE}">Номер запиту</span><span style="{num(32)}; font-weight: 800">20</span></div>',p("Спитай уголос, чи в людини на екрані цей номер. Хто зайде, побачить ваші слова.",MUTE,"sm"),two(btn("Пустити"),btn("Відмовити","outline").replace("height: 48px","height: 56px"),8))}''')
S['P14-Late']=('Гра вже йде',f'''{brand()}{title("Гра вже йде. Хто ти?",lead="Щоб повернутися, потрібен дозвіл твоєї команди.")}
{card('<div>'+''.join(row(f'{av(n,c)}<span style="flex: 1; {T["smb"]}">{n}</span>{svg(IC["arrow"],20,MUTE)}',i==0) for i,(n,c) in enumerate([("Оленка",T0),("Соломія",T0),("Юрко",T1),("Максиміліан-Юрій",T1)]))+'</div>',gap=0)}
{card(field("Ще не в грі?","Ім'я","Зоя")+btn("Попроситися в гру"))}''')
S['P15-Waiting']=('Чекаємо дозволу',f'''{brand()}{title("Чекаємо на дозвіл",lead="Хтось із твоєї команди має натиснути «Пустити» для імені Зоя. Скажи їм номер:")}
{card(f'<span style="{num(64)}; font-weight: 800; text-align: center; padding: 16px 0">20</span>')}
{actions(btn("Скасувати","outline"),btn("На головну: інша гра","link"))}''')
S['P16-Gone']=('Гри немає',f'''{brand("")}{title("Гри 999999 вже немає",lead="Перевір код або створи нову. Ігри видаляються за добу після останнього ходу.")}
{card(chead("Нова гра")+p("Створи гру й покажи друзям QR-код.",MUTE,"sm")+btn("Створити гру"))}
{actions(btn("На головну","link"))}''')
S['P19-Offline-Giver']=('Загадувач зник',f'''{G(0)}
{title("Соломія не на зв'язку","Хід застряг",BAD,"Вона мала загадувати код. Схоже, телефон заблоковано.")}
{card(chead("Ваша команда")+'<div>'+online("Оленка",T0,"тут",True,True)+online("Соломія",T0,"3 хв тому",False)+'</div>',gap=4)}
{p("Соломія загадуватиме, коли повернеться.",MUTE,"sm")}
{actions(btn("Загадаю я замість Соломії"),btn("Почекати ще","link"))}''')
S['P31-Admin-Gone']=('Адмін зник',f'''{G(0)}
{banner("Оленка, адмін, не на зв'язку 3 хв. Без адміна не змінити команди й не завершити гру.","info","Стати адміном")}
{WAIT()}{words_card(W)}''')
S['P32-Reconnect']=('Немає зв\'язку',f'''<div style="opacity: .4; display: flex; flex-direction: column; gap: 16px">{G(0)}{WAIT()}{words_card(W)}</div>
{toast("Немає зв'язку. Перепідключаємось… Слова й хід збережено.")}''')
S['P33-Error']=('Помилка',f'''{brand()}{title("Заходь у гру",lead="Тебе покликали в Радіотишу. Напиши ім'я, яке знають друзі.")}
{card(field("Як тебе звати?","Ім'я","Юрко",err=True)+p("Таке ім'я вже є. Якщо це ти, вибери себе нижче. Якщо ні, додай літеру прізвища.",BAD,"sm")+btn("Приєднатися"))}
{summary("Я вже в грі, але мене викинуло")}''')
S['P17-Admin']=('Керування грою',f'''{G(0)}{WAIT()}{words_card(W)}
{sheet(f'<h2 style="margin: 0; {T["h2"]}">Керування грою</h2>',btn("Передати хід іншому","outline"),btn("Змінити команди","outline"),btn("Завершити й відкрити слова","danger"),btn("Натисни ще раз: рахунок зникне","confirm"),btn("Скинути все: усі заходять заново","link"))}''')
out=OUT+''
for k,(t,b) in S.items(): open(f'{out}/{k}.dc.html','w').write(page(t,b))
print(len(S))
