# Catálogo de modelos 3D — ÍNDICE

5023 modelos gratuitos con permiso de uso comercial (Kenney, KayKit y Poly Haven: CC0; NASA: dominio
público, sin usar sus logotipos). Se cargan con `await mundo.modelo("<carpeta>/<nombre>", { pos, alto, giro })`
y salen con la misma luz y tinta que el resto del mundo.

## Cómo buscar (para gastar poco)

1. **Lee SOLO el archivo del tema del vídeo** (tabla de abajo). NO leas todos.
2. **¿Buscas una cosa concreta de otro tema?** No abras más archivos: búscala por su nombre en inglés con
   Grep en `modelos/catalogo/` (por ejemplo `apple`, `rocket`, `lion`, `laptop`, `castle`). Devuelve la línea
   y el archivo; el nombre del modelo es la palabra que encuentres y la carpeta, el `## …` de esa sección.
3. Si no existe, se hace con formas simples o con una pegatina 2D.

| Archivo | Tema | Qué hay |
|---|---|---|
| `catalogo/espacio.md` | **Espacio** (380) | cohetes, naves y sondas REALES de la NASA, astronautas, rover, bases en otros planetas, interior de naves |
| `catalogo/comida.md` | **Comida y cocina** (366) | fruta, platos, hamburguesas, pizza, latas, ingredientes, utensilios, restaurante |
| `catalogo/casa.md` | **Casa y muebles** (339) | salón, cocina, baño, dormitorio, electrodomésticos, lámparas, decoración, libros |
| `catalogo/tecnologia.md` | **Tecnología, ciencia y herramientas** (343) | portátil, consola, mando, cámara, reloj, bombilla, microscopio, química, herramientas, fábrica, objetos varios |
| `catalogo/ciudad.md` | **Ciudad, tiendas y transporte** (1063) | edificios, calles, carreteras, tiendas y súper, coches, trenes, barcos, carreras |
| `catalogo/naturaleza.md` | **Naturaleza y animales** (495) | árboles, cactus, rocas, cuevas, acampada, ANIMALES |
| `catalogo/historia.md` | **Historia, miedo y fantasía** (702) | castillos y asedio, piratas, pueblo antiguo, cementerio, monstruos, Halloween, mazmorras |
| `catalogo/juegos.md` | **Videojuegos, juguetes y ocio** (1335) | recreativas, plataformas, torres, arenas, casillas, bloques de juguete, canicas, minigolf, skate, feria, Navidad |

## Reglas

- **Solo lo que pinta algo en lo que se cuenta.** Si el vídeo va de comida, comida; de un animal, el animal;
  de una nave concreta, la nave REAL de `nasa/`. Nada de meter cosas porque estén aquí.
- Si hay un modelo que sirve, se usa SIEMPRE en vez de cajas y cilindros: se reconoce en 1 segundo.
- `alto` (o `ancho`) en metros. Referencias: personaje ≈ 1,1 m · mesa 0,75 · silla 0,9 · manzana 0,08 ·
  coche 1,5 · árbol 4-6. `color` tiñe el modelo entero (el protagonista, de color chillón).
- Apoyar encima: `pos: [x, mesa.userData.tope, z]`. Inclinar o tumbar: `inclina: [gradosX, gradosZ]`.
