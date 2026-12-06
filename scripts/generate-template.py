"""Genera public/plantillas/plantilla-prendas.xlsx (uso: python3 scripts/generate-template.py)."""
from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

FUCSIA = "D60065"
INK = "211820"
SOFT = "806B76"
CANVAS = "FFF7FA"
PASTEL = "FFE3ED"

CATEGORIAS = ["Ropa", "Vestidos", "Blusas", "Pantalones", "Conjuntos", "Calzados", "Carteras", "Accesorios", "Ofertas"]

COLUMNS = [
    ("Nombre", 34, "Nombre de la prenda. Si una prenda tiene varios colores, repetí el mismo nombre en una fila por color."),
    ("Categoría", 16, "Elegí de la lista. Debe existir en el panel (Categorías)."),
    ("Precio", 14, "Precio de venta en Guaraníes, sin puntos. Ej.: 150000"),
    ("Precio anterior", 16, "Opcional. Para ofertas: el precio original (mayor al Precio). Se muestra tachado."),
    ("Color", 16, "Nombre del color. Ej.: Negro, Rosa palo, Azul marino."),
    ("Tallas y stock", 26, "Talla:cantidad separadas por coma. Ej.: S:2, M:3, L:1 · Calzados: 36:1, 37:2 · Talla única: Único:5"),
    ("Descripción", 40, "Opcional. Tela, calce, cuidados."),
    ("Marca", 14, "Opcional. Si no existe, se crea sola."),
    ("Nuevo", 9, "Sí / No (por defecto Sí). Aparece en Novedades."),
    ("Destacada", 11, "Sí / No (por defecto No). Aparece en «Nuestras favoritas»."),
    ("Publicar", 10, "Sí / No (por defecto No). Recomendado: No, agregar fotos y después publicar."),
    ("Código de color", 16, "Opcional. Código hex si el color no se reconoce. Ej.: #1B2A4A"),
]

thin = Side(style="thin", color="F3C6D7")
wb = Workbook()

# ── Hoja Prendas ─────────────────────────────────────────────
ws = wb.active
ws.title = "Prendas"
ws.sheet_properties.tabColor = FUCSIA
for i, (title, width, note) in enumerate(COLUMNS, start=1):
    c = ws.cell(row=1, column=i, value=title + (" *" if i in (1, 2, 3, 5, 6) else ""))
    c.font = Font(bold=True, color="FFFFFF", name="Calibri", size=11)
    c.fill = PatternFill("solid", fgColor=FUCSIA if i in (1, 2, 3, 5, 6) else INK)
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    c.comment = Comment(note, "El Bazar de Maleja")
    ws.column_dimensions[c.column_letter].width = width
ws.row_dimensions[1].height = 30
ws.freeze_panes = "B2"

ROWS = 500
for r in range(2, ROWS + 2):
    ws.cell(row=r, column=3).number_format = "#,##0"
    ws.cell(row=r, column=4).number_format = "#,##0"
    ws.cell(row=r, column=6).number_format = "@"  # texto: evita que "38:2" se convierta en hora
    ws.cell(row=r, column=12).number_format = "@"
    ws.cell(row=r, column=7).alignment = Alignment(wrap_text=True, vertical="top")

dv_cat = DataValidation(type="list", formula1='"' + ",".join(CATEGORIAS) + '"', allow_blank=True)
dv_cat.errorStyle = "warning"
dv_cat.error = "Esa categoría no está en la lista. Si la creaste en el panel, podés continuar."
dv_cat.errorTitle = "Categoría"
dv_cat.add(f"B2:B{ROWS + 1}")
dv_yes = DataValidation(type="list", formula1='"Sí,No"', allow_blank=True)
dv_yes.add(f"I2:K{ROWS + 1}")
dv_price = DataValidation(type="whole", operator="greaterThan", formula1="0", allow_blank=True)
dv_price.error = "Escribí el precio sólo con números, sin puntos ni «Gs.». Ej.: 150000"
dv_price.errorTitle = "Precio"
dv_price.add(f"C2:D{ROWS + 1}")
for dv in (dv_cat, dv_yes, dv_price):
    ws.add_data_validation(dv)

# ── Hoja Instrucciones ───────────────────────────────────────
ins = wb.create_sheet("Instrucciones")
ins.sheet_properties.tabColor = INK
ins.sheet_view.showGridLines = False
ins.column_dimensions["A"].width = 3
for col, w in zip("BCDEFGHI", (30, 13, 12, 15, 13, 22, 10, 10)):
    ins.column_dimensions[col].width = w

def line(row, text, *, size=11, bold=False, color=INK, italic=False):
    c = ins.cell(row=row, column=2, value=text)
    c.font = Font(size=size, bold=bold, color=color, italic=italic)
    return c

line(2, "EL BAZAR DE MALEJA", size=10, bold=True, color=FUCSIA)
line(3, "Carga masiva de prendas", size=20, bold=True)
line(4, "Completá la hoja «Prendas» y subila en el panel: Productos → Importar desde Excel.", color=SOFT)

steps = [
    "1. Una fila por cada COLOR de una prenda. Si una blusa viene en negro y en blanco, son 2 filas con el mismo Nombre.",
    "2. En «Tallas y stock» escribí talla:cantidad separadas por coma → S:2, M:3, L:1",
    "    · Calzados → 36:1, 37:2, 38:2     · Talla única → Único:5",
    "3. Precio en Guaraníes sin puntos → 150000 (en la tienda se verá Gs. 150.000).",
    "4. Para ofertas, poné el precio original en «Precio anterior» (tiene que ser mayor).",
    "5. Recomendado: dejá «Publicar» en No. Después, en el panel, agregá las fotos y publicá.",
    "6. Los colores comunes (Negro, Rosa palo, Azul marino…) se reconocen solos.",
    "    Si uno no se reconoce, poné su código en «Código de color» (ej.: #1B2A4A) o se verá gris.",
    "7. Columnas con * son obligatorias. Antes de importar vas a ver una vista previa con cualquier error.",
]
for i, s in enumerate(steps):
    line(6 + i, s)

line(16, "Ejemplo (no lo copies a la hoja Prendas, es sólo de guía):", bold=True)
ex_head = ["Nombre", "Categoría", "Precio", "Precio anterior", "Color", "Tallas y stock", "Nuevo", "Publicar"]
examples = [
    ["Blusa de lino manga globo", "Blusas", 120000, None, "Blanco", "S:2, M:3, L:1", "Sí", "No"],
    ["Blusa de lino manga globo", "Blusas", 120000, None, "Negro", "S:1, M:2", "Sí", "No"],
    ["Vestido midi satinado", "Vestidos", 250000, 320000, "Rosa palo", "M:2, L:1", "Sí", "No"],
    ["Sandalia trenzada", "Calzados", 180000, None, "Camel", "36:1, 37:2, 38:2, 39:1", "No", "No"],
    ["Cartera bandolera", "Carteras", 210000, None, "Negro", "Único:4", "Sí", "No"],
]
for j, h in enumerate(ex_head):
    c = ins.cell(row=17, column=2 + j, value=h)
    c.font = Font(bold=True, color="FFFFFF")
    c.fill = PatternFill("solid", fgColor=FUCSIA)
    c.alignment = Alignment(horizontal="center")
for i, row in enumerate(examples):
    for j, v in enumerate(row):
        c = ins.cell(row=18 + i, column=2 + j, value=v)
        c.fill = PatternFill("solid", fgColor=PASTEL if i % 2 == 0 else CANVAS)
        c.border = Border(bottom=thin)
        if j in (2, 3) and v:
            c.number_format = "#,##0"

line(25, "Colores que se reconocen automáticamente:", bold=True)
line(26, "Negro · Blanco · Blanco roto · Crudo · Crema · Beige · Nude · Camel · Arena · Caqui · Marrón · Chocolate · Gris · Plateado · Dorado", color=SOFT)
line(27, "Rosa · Rosa palo · Rosa viejo · Fucsia · Magenta · Rojo · Bordó · Vino · Coral · Salmón · Naranja · Terracota · Mostaza · Amarillo", color=SOFT)
line(28, "Verde · Verde oliva · Verde militar · Verde agua · Menta · Azul · Azul marino · Azul francia · Celeste · Turquesa · Jean · Lila · Lavanda · Violeta · Multicolor · Estampado", color=SOFT)

wb.active = 0
wb.save("public/plantillas/plantilla-prendas.xlsx")
print("ok")
