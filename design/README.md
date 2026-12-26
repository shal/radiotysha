# Дизайн «Теплий папір»

Макет усіх екранів гри: 31 екран (P01–P33), флоу (F00) і дизайн-система (P00).

- `screens/` — сторінки макета, по одній на екран.
- `gen/` — Python-генератори цих сторінок.

Згенерувати заново:

```sh
python3 design/gen/all.py      # екрани P01–P33
python3 design/gen/comps2.py   # P00, система
python3 design/gen/flow.py     # F00, флоу
```

`kit.py`, `screens.py`, `screens2.py`, `comps.py` і `DirA`–`DirC` — ранні варіанти, лишені для історії.
