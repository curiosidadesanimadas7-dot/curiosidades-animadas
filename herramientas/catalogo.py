# Regenera modelos/CATALOGO.md (índice) y modelos/catalogo/<tema>.md:  python herramientas/catalogo.py skill-videos/modelos
import os, sys, json, textwrap, collections
import os, sys, textwrap
M = sys.argv[1]
D = {
 "food-kit": "Comida y bebida: fruta, hamburguesas, pizza, latas, tartas, utensilios de cocina.",
 "furniture-kit": "Muebles de casa: cocina (nevera, microondas, fregadero), salón, baño, dormitorio, lámparas, tele.",
 "mini-shop": "Supermercado y tienda: estanterías, cajas registradoras, carritos, neveras, maniquíes, fruta expuesta.",
 "mini-arcade": "Recreativas (vídeos de VIDEOJUEGOS): máquinas arcade, pinball, gancho de peluches, air hockey, máquina de baile.",
 "platformer-kit": "Mundo de videojuego de plataformas (VIDEOJUEGOS): bloques, monedas, banderas, plataformas, trampas.",
 "mini-dungeon": "Mazmorra de videojuego (VIDEOJUEGOS, fantasía): muros, cofres, enemigos, antorchas.",
 "racing-kit": "Circuito de carreras: tramos de pista, gradas, banderas, boxes, coches de carreras.",
 "car-kit": "Coches y vehículos de calle: turismo, taxi, policía, ambulancia, bomberos, camiones, tractores.",
 "train-kit": "Trenes y vías: locomotoras, vagones, estaciones, raíles.",
 "watercraft-kit": "Barcos: lanchas, veleros, remolcadores, buques de carga, contenedores, boyas.",
 "city-kit-commercial": "Ciudad: edificios de tiendas y oficinas.",
 "city-kit-suburban": "Barrio residencial: casas con jardín, vallas, árboles.",
 "city-kit-industrial": "Zona industrial: naves, chimeneas, depósitos, almacenes.",
 "city-kit-roads": "Carreteras: tramos, cruces, puentes, señales, semáforos.",
 "retro-urban-kit": "Ciudad retro de estilo pixelado: edificios, calles, muros.",
 "factory-kit": "Fábrica: cintas transportadoras, máquinas, robots industriales, cajas.",
 "nature-kit": "Naturaleza: árboles, cactus, rocas, flores, setas, troncos, tiendas de campaña, hogueras.",
 "mini-forest": "Bosque pequeño: árboles, arbustos, rocas, setas.",
 "survival-kit": "Supervivencia y acampada: tiendas, hogueras, herramientas, bidones, cajas.",
 "cube-pets": "ANIMALES (estilo cubo, muy reconocibles): perro, gato, león, tigre, elefante, jirafa, mono, oso panda, oso polar, pingüino, vaca, cerdo, conejo, zorro, pez, cangrejo, abeja, loro…",
 "pirate-kit": "Piratas y HISTORIA en el mar: barcos, cañones, cofres del tesoro, barriles, palmeras, banderas, fuerte.",
 "castle-kit": "Castillos y HISTORIA medieval: torres, murallas, puentes levadizos, catapultas, trebuchets, arietes.",
 "fantasy-town-kit": "Pueblo antiguo o medieval: casas de madera y piedra, molinos, pozos, tejados, puestos de mercado.",
 "graveyard-kit": "MIEDO y misterio: tumbas, criptas, ataúdes, calabazas, velas, fantasma, esqueleto, vampiro, zombi.",
 "holiday-kit": "Navidad e invierno: cabañas de madera con nieve, regalos, bastones de caramelo, árbol, muñeco de jengibre.",
 "space-kit": "ESPACIO: cohetes, rover, astronautas, alien, cráteres, antenas, bases y hangares, meteoritos.",
 "space-station-kit": "Interior de nave o estación espacial: pasillos, puertas, consolas, cápsulas.",
 "coaster-kit": "Montaña rusa y feria: tramos de vía, vagones, atracciones.",
 "nasa": "NAVES Y SONDAS REALES de la NASA (dominio público): Voyager, Hubble, James Webb, Estación Espacial, Saturn V, transbordador, Apolo, rovers de Marte (Perseverance, Ingenuity, Viking), Cassini, Juno, Parker, asteroide Bennu, trajes de astronauta. Úsalos cuando se hable de ESA nave concreta.",
 "kaykit-restaurante": "Restaurante y cocina (KayKit): comida, platos, ollas, sartenes, utensilios, mesas de restaurante.",
 "kaykit-ciudad": "Ciudad (KayKit): edificios, carreteras, coches, árboles, farolas, de colores vivos.",
 "kaykit-muebles": "Muebles de casa (KayKit): sofás, camas, mesas, estanterías, lámparas, plantas.",
 "kaykit-halloween": "Halloween y miedo (KayKit): calabazas, tumbas, velas, calderos, fantasmas, árboles muertos.",
 "kaykit-base-espacial": "Base en otro planeta (KayKit): módulos, cúpulas, paneles solares, antenas, rovers.",
 "kaykit-mazmorra": "Mazmorra y fantasía (KayKit): muros, puertas, cofres, barriles, antorchas, armas medievales.",
 "brick-kit": "Piezas tipo bloques de construcción de juguete, de colores (sin marca).",
 "modular-cave-kit": "Cuevas: paredes de roca, túneles, cristales.",
 "minigolf-kit": "Minigolf: hoyos, obstáculos, bolas, palos.",
 "mini-skate": "Skate park: rampas, barandillas, monopatines.",
 "toy-car-kit": "Coches y pistas de juguete.",
 "tower-defense-kit": "Juego de estrategia de torres (VIDEOJUEGOS): torres, enemigos, caminos, armas de torre.",
 "building-kit": "Piezas para levantar edificios: paredes, ventanas, tejados, escaleras.",
 "modular-buildings": "Fachadas modulares de edificios de ciudad.",
 "marble-kit": "Circuito de canicas: rampas, tubos, embudos, canicas.",
 "mini-arena": "Arena de combate pequeña (VIDEOJUEGOS): suelos, muros, obstáculos.",
 "modular-space-kit": "Interior de nave espacial modular: pasillos, salas, puertas.",
 "hexagon-kit": "Casillas hexagonales de juego de mesa o estrategia (VIDEOJUEGOS): terrenos, casas, árboles.",
}
import json, collections
if "objetos" in packs:
    packs.remove("objetos")
    cat = json.load(open(os.path.join(M, "objetos", "_categorias.json"), encoding="utf-8"))
    grupos = collections.defaultdict(list)
    for n, cs in sorted(cat.items()):
        prio = ["electronics", "tools", "food", "dishes", "office", "appliances", "lighting", "instrument", "books", "containers", "furniture", "seating", "table", "shelves", "decorative", "industrial", "props"]
        c = next((x for x in prio if x in cs), cs[0] if cs else "props")
        grupos[c].append(n)
    total += len(cat)
    txt = [f"## objetos ({len(cat)})\n\nObjetos REALES de Poly Haven (CC0): tienen su textura de foto, así que se reconocen al momento (una\nbombilla, un mando, un microscopio, una lupa, un reloj, una cámara…). Medidas reales en metros: usa `alto`\no `ancho` igualmente. Para lo cotidiano, mira aquí PRIMERO.\n"]
    for c in sorted(grupos, key=lambda x: ES.get(x, x)):
        txt.append(f"**{ES.get(c, c)}:** " + " ".join(grupos[c]) + "\n")
    out.append("\n".join(txt))
for p in packs:
    n = sorted(f[:-4] for f in os.listdir(os.path.join(M, p)) if f.endswith('.glb'))
    total += len(n)
    out.append(f"## {p} ({len(n)})\n\n{D.get(p, '')}\n\n" + "\n".join(textwrap.wrap(" ".join(n), 100)) + "\n")
open(os.path.join(M, "CATALOGO.md"), "w", encoding="utf-8", newline="\n").write("\n".join(out))
print(len(packs), "packs", total, "modelos")


TEMAS = {
 "espacio": ("Espacio", "cohetes, naves y sondas REALES de la NASA, astronautas, rover, bases en otros planetas, interior de naves",
             ["nasa", "space-kit", "space-station-kit", "modular-space-kit", "kaykit-base-espacial"], []),
 "comida": ("Comida y cocina", "fruta, platos, hamburguesas, pizza, latas, ingredientes, utensilios, restaurante",
            ["food-kit", "kaykit-restaurante"], ["food", "dishes"]),
 "casa": ("Casa y muebles", "salón, cocina, baño, dormitorio, electrodomésticos, lámparas, decoración, libros",
          ["furniture-kit", "kaykit-muebles"], ["furniture", "seating", "table", "shelves", "lighting", "appliances", "decorative", "vases", "wall decoration", "bed", "books"]),
 "tecnologia": ("Tecnología, ciencia y herramientas", "portátil, consola, mando, cámara, reloj, bombilla, microscopio, química, herramientas, fábrica, objetos varios",
                ["factory-kit"], ["electronics", "tools", "office", "instrument", "containers", "industrial", "props", "rigged", "ships"]),
 "ciudad": ("Ciudad, tiendas y transporte", "edificios, calles, carreteras, tiendas y súper, coches, trenes, barcos, carreras",
            ["city-kit-commercial", "city-kit-suburban", "city-kit-industrial", "city-kit-roads", "retro-urban-kit", "modular-buildings",
             "building-kit", "kaykit-ciudad", "mini-shop", "car-kit", "train-kit", "watercraft-kit", "racing-kit", "toy-car-kit"], []),
 "naturaleza": ("Naturaleza y animales", "árboles, cactus, rocas, cuevas, acampada, ANIMALES",
                ["nature-kit", "mini-forest", "survival-kit", "modular-cave-kit", "cube-pets"], []),
 "historia": ("Historia, miedo y fantasía", "castillos y asedio, piratas, pueblo antiguo, cementerio, monstruos, Halloween, mazmorras",
              ["castle-kit", "pirate-kit", "fantasy-town-kit", "graveyard-kit", "kaykit-halloween", "kaykit-mazmorra", "mini-dungeon"], []),
 "juegos": ("Videojuegos, juguetes y ocio", "recreativas, plataformas, torres, arenas, casillas, bloques de juguete, canicas, minigolf, skate, feria, Navidad",
            ["mini-arcade", "platformer-kit", "tower-defense-kit", "mini-arena", "hexagon-kit", "brick-kit", "marble-kit", "minigolf-kit",
             "mini-skate", "coaster-kit", "holiday-kit"], []),
}
ES = {"props": "objetos varios", "electronics": "electrónica", "tools": "herramientas", "containers": "recipientes", "food": "comida",
      "dishes": "vajilla", "office": "oficina", "decorative": "decoración", "appliances": "electrodomésticos", "lighting": "luces y lámparas",
      "instrument": "instrumentos", "books": "libros", "furniture": "muebles", "seating": "asientos", "table": "mesas", "shelves": "estanterías",
      "industrial": "industrial", "vases": "jarrones", "wall decoration": "cuadros", "ships": "barcos", "bed": "camas", "rigged": "otros"}
PRIO = ["electronics", "tools", "food", "dishes", "office", "appliances", "lighting", "instrument", "books", "containers", "furniture",
        "seating", "table", "shelves", "bed", "vases", "wall decoration", "decorative", "industrial", "ships", "rigged", "props"]

packs = sorted(p for p in os.listdir(M) if os.path.isdir(os.path.join(M, p)) and p not in ("catalogo",))
asignados = {p for t in TEMAS.values() for p in t[2]} | {"objetos"}
sueltos = [p for p in packs if p not in asignados]
assert not sueltos, f"packs sin tema: {sueltos}"
cat = json.load(open(os.path.join(M, "objetos", "_categorias.json"), encoding="utf-8"))
obj_tema = collections.defaultdict(lambda: collections.defaultdict(list))
for n, cs in sorted(cat.items()):
    c = next((x for x in PRIO if x in cs), "props")
    t = next(k for k, v in TEMAS.items() if c in v[3])
    obj_tema[t][c].append(n)

os.makedirs(os.path.join(M, "catalogo"), exist_ok=True)
total, filas = 0, []
for clave, (titulo, que, lista, _) in TEMAS.items():
    txt = [f"# {titulo}\n\nCárgalos con `await mundo.modelo(\"<carpeta>/<nombre>\", {{ pos, alto|ancho, giro }})`.\n"]
    n_tema = 0
    if obj_tema[clave]:
        n = sum(len(v) for v in obj_tema[clave].values()); n_tema += n
        txt.append(f"## objetos ({n}) — objetos REALES con textura de foto (Poly Haven)\n")
        for c in sorted(obj_tema[clave], key=lambda x: ES.get(x, x)):
            txt.append(f"**{ES.get(c, c)}:** " + " ".join(obj_tema[clave][c]) + "\n")
    for p in lista:
        nombres = sorted(f[:-4] for f in os.listdir(os.path.join(M, p)) if f.endswith(".glb"))
        n_tema += len(nombres)
        txt.append(f"## {p} ({len(nombres)})\n\n{D.get(p, '')}\n\n" + "\n".join(textwrap.wrap(" ".join(nombres), 100)) + "\n")
    open(os.path.join(M, "catalogo", clave + ".md"), "w", encoding="utf-8", newline="\n").write("\n".join(txt))
    total += n_tema
    filas.append(f"| `catalogo/{clave}.md` | **{titulo}** ({n_tema}) | {que} |")

indice = f"""# Catálogo de modelos 3D — ÍNDICE

{total} modelos gratuitos con permiso de uso comercial (Kenney, KayKit y Poly Haven: CC0; NASA: dominio
público, sin usar sus logotipos). Se cargan con `await mundo.modelo("<carpeta>/<nombre>", {{ pos, alto, giro }})`
y salen con la misma luz y tinta que el resto del mundo.

## Cómo buscar (para gastar poco)

1. **Lee SOLO el archivo del tema del vídeo** (tabla de abajo). NO leas todos.
2. **¿Buscas una cosa concreta de otro tema?** No abras más archivos: búscala por su nombre en inglés con
   Grep en `modelos/catalogo/` (por ejemplo `apple`, `rocket`, `lion`, `laptop`, `castle`). Devuelve la línea
   y el archivo; el nombre del modelo es la palabra que encuentres y la carpeta, el `## …` de esa sección.
3. Si no existe, se hace con formas simples o con una pegatina 2D.

| Archivo | Tema | Qué hay |
|---|---|---|
""" + "\n".join(filas) + """

## Reglas

- **Solo lo que pinta algo en lo que se cuenta.** Si el vídeo va de comida, comida; de un animal, el animal;
  de una nave concreta, la nave REAL de `nasa/`. Nada de meter cosas porque estén aquí.
- Si hay un modelo que sirve, se usa SIEMPRE en vez de cajas y cilindros: se reconoce en 1 segundo.
- `alto` (o `ancho`) en metros. Referencias: personaje ≈ 1,1 m · mesa 0,75 · silla 0,9 · manzana 0,08 ·
  coche 1,5 · árbol 4-6. `color` tiñe el modelo entero (el protagonista, de color chillón).
- Apoyar encima: `pos: [x, mesa.userData.tope, z]`. Inclinar o tumbar: `inclina: [gradosX, gradosZ]`.
"""
open(os.path.join(M, "CATALOGO.md"), "w", encoding="utf-8", newline="\n").write(indice)
print(total, "modelos;", len(TEMAS), "temas")
for f in sorted(os.listdir(os.path.join(M, "catalogo"))): print(f, os.path.getsize(os.path.join(M, "catalogo", f)))
print("indice", len(indice.encode()))
