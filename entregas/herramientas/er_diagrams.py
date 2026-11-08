"""Genera los diagramas entidad-relación (SVG) de Culturismo Natural.

Fuente: docs/modelo-datos.md (sección 3) y apps/api/prisma/schema.prisma (Módulo A).
Notación pata de gallo. Uso: python -I er_diagrams.py <carpeta_salida>
"""
import sys
from pathlib import Path
from xml.sax.saxutils import escape

FONT = "Segoe UI, Arial, sans-serif"
MOD = {
    "A": ("#104E62", "#F0F7F9", "A · Acceso, suscripción y administración"),
    "B": ("#17627A", "#EAF4F7", "B · Perfil del cliente y entrenamiento"),
    "C": ("#C24E0F", "#FFF4EC", "C · Nutrición"),
    "D": ("#3A4552", "#F3F4F6", "D · Seguimiento y comunicación"),
}
REF_COLOR = "#848F9C"

# (columna, tipo, llave). "?" al final del tipo = admite nulo.
T = {
    "Lead": ("A", [("id", "uuid", "PK"), ("full_name", "text", ""), ("email", "text", ""), ("whatsapp", "text", ""),
                   ("goal", "text", ""), ("experience", "text", ""), ("availability", "text", ""),
                   ("injuries", "text?", ""), ("message", "text?", ""), ("status", "LeadStatus", ""),
                   ("invite_token", "text?", "UQ"), ("approved_at", "timestamptz?", ""),
                   ("redeemed_at", "timestamptz?", ""), ("created_at", "timestamptz", "")]),
    "Profile": ("A", [("id", "uuid", "PK"), ("clerk_user_id", "text", "UQ"), ("email", "text", "UQ"),
                      ("full_name", "text", ""), ("phone", "text?", ""), ("role", "Role", ""),
                      ("is_active", "boolean", ""), ("lead_id", "uuid?", "FK UQ"), ("created_at", "timestamptz", "")]),
    "ProfessionalProfile": ("A", [("profile_id", "uuid", "PK FK"), ("specialty", "text?", ""), ("bio", "text?", ""),
                                  ("license_number", "text?", "")]),
    "ProfessionalAssignment": ("A", [("id", "uuid", "PK"), ("client_id", "uuid", "FK"), ("professional_id", "uuid", "FK"),
                                     ("professional_role", "Role", ""), ("assigned_at", "timestamptz", ""),
                                     ("ended_at", "timestamptz?", "")]),
    "Plan": ("A", [("id", "uuid", "PK"), ("name", "text", "UQ"), ("description", "text?", ""),
                   ("price_cents", "integer", ""), ("currency", "text", ""), ("billing_interval", "text", ""),
                   ("stripe_price_id", "text", "UQ"), ("is_active", "boolean", "")]),
    "Subscription": ("A", [("id", "uuid", "PK"), ("client_id", "uuid", "FK"), ("plan_id", "uuid", "FK"),
                           ("stripe_customer_id", "text", ""), ("stripe_subscription_id", "text", "UQ"),
                           ("status", "SubscriptionStatus", ""), ("current_period_end", "timestamptz", ""),
                           ("cancel_at_period_end", "boolean", ""), ("created_at", "timestamptz", ""),
                           ("updated_at", "timestamptz", "")]),
    "StripeEvent": ("A", [("id", "text", "PK"), ("type", "text", ""), ("processed_at", "timestamptz", "")]),
    "ClientProfile": ("B", [("profile_id", "uuid", "PK FK"), ("height_cm", "numeric(5,1)?", ""),
                            ("weight_kg", "numeric(5,1)?", ""), ("goal", "text?", ""), ("experience_level", "text?", ""),
                            ("injuries", "text?", ""), ("availability", "text?", ""),
                            ("onboarding_completed", "boolean", ""), ("updated_at", "timestamptz", "")]),
    "Exercise": ("B", [("id", "uuid", "PK"), ("name", "text", "UQ"), ("muscle_group", "text?", ""),
                       ("equipment", "text?", "")]),
    "TrainingPlan": ("B", [("id", "uuid", "PK"), ("client_id", "uuid", "FK"), ("coach_id", "uuid", "FK"),
                           ("title", "text", ""), ("notes", "text?", ""), ("is_active", "boolean", ""),
                           ("created_at", "timestamptz", "")]),
    "TrainingDay": ("B", [("id", "uuid", "PK"), ("plan_id", "uuid", "FK"), ("position", "smallint", ""),
                          ("name", "text", ""), ("notes", "text?", "")]),
    "TrainingExercise": ("B", [("id", "uuid", "PK"), ("day_id", "uuid", "FK"), ("exercise_id", "uuid", "FK"),
                               ("position", "smallint", ""), ("sets", "smallint", ""), ("reps", "text", ""),
                               ("rir", "smallint?", ""), ("rest_seconds", "integer?", ""), ("tempo", "text?", ""),
                               ("notes", "text?", "")]),
    "WorkoutLog": ("B", [("id", "uuid", "PK"), ("client_id", "uuid", "FK"), ("training_day_id", "uuid?", "FK"),
                         ("performed_on", "date", ""), ("notes", "text?", ""), ("created_at", "timestamptz", "")]),
    "WorkoutLogSet": ("B", [("id", "uuid", "PK"), ("workout_log_id", "uuid", "FK"), ("exercise_id", "uuid", "FK"),
                            ("set_number", "smallint", ""), ("reps", "smallint", ""), ("weight_kg", "numeric(6,2)", ""),
                            ("notes", "text?", "")]),
    "MacroTarget": ("C", [("id", "uuid", "PK"), ("client_id", "uuid", "FK"), ("nutritionist_id", "uuid", "FK"),
                          ("calories", "integer", ""), ("protein_g", "numeric(6,1)", ""), ("carbs_g", "numeric(6,1)", ""),
                          ("fat_g", "numeric(6,1)", ""), ("is_active", "boolean", ""), ("created_at", "timestamptz", "")]),
    "Food": ("C", [("id", "uuid", "PK"), ("name", "text", "UQ"), ("serving_size", "numeric(7,2)", ""),
                   ("serving_unit", "text", ""), ("calories", "numeric(7,1)", ""), ("protein_g", "numeric(6,1)", ""),
                   ("carbs_g", "numeric(6,1)", ""), ("fat_g", "numeric(6,1)", "")]),
    "MealPlan": ("C", [("id", "uuid", "PK"), ("client_id", "uuid", "FK"), ("nutritionist_id", "uuid", "FK"),
                       ("title", "text", ""), ("notes", "text?", ""), ("is_active", "boolean", ""),
                       ("created_at", "timestamptz", "")]),
    "MealPlanDay": ("C", [("id", "uuid", "PK"), ("meal_plan_id", "uuid", "FK"), ("day_number", "smallint", ""),
                          ("name", "text?", "")]),
    "MealPlanMeal": ("C", [("id", "uuid", "PK"), ("day_id", "uuid", "FK"), ("meal_type", "MealType", ""),
                           ("position", "smallint", ""), ("notes", "text?", "")]),
    "MealPlanItem": ("C", [("id", "uuid", "PK"), ("meal_id", "uuid", "FK"), ("food_id", "uuid", "FK"),
                           ("quantity", "numeric(7,2)", ""), ("notes", "text?", "")]),
    "MealLog": ("C", [("id", "uuid", "PK"), ("client_id", "uuid", "FK"), ("logged_on", "date", ""),
                      ("meal_type", "MealType", ""), ("description", "text", ""), ("calories", "integer", ""),
                      ("protein_g", "numeric(6,1)", ""), ("carbs_g", "numeric(6,1)", ""), ("fat_g", "numeric(6,1)", ""),
                      ("created_at", "timestamptz", "")]),
    "WeeklyCheckIn": ("D", [("id", "uuid", "PK"), ("client_id", "uuid", "FK"), ("week_start", "date", ""),
                            ("weight_kg", "numeric(5,1)?", ""), ("waist_cm", "numeric(5,1)?", ""),
                            ("sleep_hours", "numeric(3,1)?", ""), ("avg_daily_steps", "integer?", ""),
                            ("adherence", "smallint?", ""), ("mood", "smallint?", ""), ("notes", "text?", ""),
                            ("status", "CheckInStatus", ""), ("submitted_at", "timestamptz", ""),
                            ("reviewed_at", "timestamptz?", "")]),
    "CheckInPhoto": ("D", [("id", "uuid", "PK"), ("check_in_id", "uuid", "FK"), ("storage_key", "text", ""),
                           ("angle", "text?", ""), ("created_at", "timestamptz", "")]),
    "CheckInComment": ("D", [("id", "uuid", "PK"), ("check_in_id", "uuid", "FK"), ("author_id", "uuid", "FK"),
                             ("body", "text", ""), ("created_at", "timestamptz", "")]),
    "Conversation": ("D", [("id", "uuid", "PK"), ("client_id", "uuid", "FK"), ("professional_id", "uuid", "FK"),
                           ("created_at", "timestamptz", "")]),
    "Message": ("D", [("id", "uuid", "PK"), ("conversation_id", "uuid", "FK"), ("sender_id", "uuid", "FK"),
                      ("body", "text", ""), ("sent_at", "timestamptz", ""), ("read_at", "timestamptz?", "")]),
    "Appointment": ("D", [("id", "uuid", "PK"), ("client_id", "uuid", "FK"), ("professional_id", "uuid", "FK"),
                          ("starts_at", "timestamptz", ""), ("duration_minutes", "smallint", ""),
                          ("type", "AppointmentType", ""), ("status", "AppointmentStatus", ""), ("notes", "text?", ""),
                          ("created_at", "timestamptz", "")]),
}

# (hija, columna FK, padre, cardinalidad del lado hijo). El lado padre es "one" salvo FK que admite nulo.
R = [
    ("Profile", "lead_id", "Lead", "zero_one"),
    ("ProfessionalProfile", "profile_id", "Profile", "zero_one"),
    ("ProfessionalAssignment", "client_id", "Profile", "zero_many"),
    ("ProfessionalAssignment", "professional_id", "Profile", "zero_many"),
    ("Subscription", "client_id", "Profile", "zero_many"),
    ("Subscription", "plan_id", "Plan", "zero_many"),
    ("ClientProfile", "profile_id", "Profile", "zero_one"),
    ("TrainingPlan", "client_id", "Profile", "zero_many"),
    ("TrainingPlan", "coach_id", "Profile", "zero_many"),
    ("TrainingDay", "plan_id", "TrainingPlan", "one_many"),
    ("TrainingExercise", "day_id", "TrainingDay", "one_many"),
    ("TrainingExercise", "exercise_id", "Exercise", "zero_many"),
    ("WorkoutLog", "client_id", "Profile", "zero_many"),
    ("WorkoutLog", "training_day_id", "TrainingDay", "zero_many"),
    ("WorkoutLogSet", "workout_log_id", "WorkoutLog", "one_many"),
    ("WorkoutLogSet", "exercise_id", "Exercise", "zero_many"),
    ("MacroTarget", "client_id", "Profile", "zero_many"),
    ("MacroTarget", "nutritionist_id", "Profile", "zero_many"),
    ("MealPlan", "client_id", "Profile", "zero_many"),
    ("MealPlan", "nutritionist_id", "Profile", "zero_many"),
    ("MealPlanDay", "meal_plan_id", "MealPlan", "one_many"),
    ("MealPlanMeal", "day_id", "MealPlanDay", "one_many"),
    ("MealPlanItem", "meal_id", "MealPlanMeal", "one_many"),
    ("MealPlanItem", "food_id", "Food", "zero_many"),
    ("MealLog", "client_id", "Profile", "zero_many"),
    ("WeeklyCheckIn", "client_id", "Profile", "zero_many"),
    ("CheckInPhoto", "check_in_id", "WeeklyCheckIn", "zero_many"),
    ("CheckInComment", "check_in_id", "WeeklyCheckIn", "zero_many"),
    ("CheckInComment", "author_id", "Profile", "zero_many"),
    ("Conversation", "client_id", "Profile", "zero_many"),
    ("Conversation", "professional_id", "Profile", "zero_many"),
    ("Message", "conversation_id", "Conversation", "zero_many"),
    ("Message", "sender_id", "Profile", "zero_many"),
    ("Appointment", "client_id", "Profile", "zero_many"),
    ("Appointment", "professional_id", "Profile", "zero_many"),
]

HEAD, ROW, PAD = 34, 22, 8
W = 300
LINE = "#616E7C"


def col_type(table, col):
    return next(t for c, t, _ in T[table][1] if c == col)


def parent_card(child, col):
    return "zero_one" if col_type(child, col).endswith("?") else "one"


class Box:
    def __init__(self, name, x, y, w=W, ref=False, compact=False, h=None):
        self.name, self.x, self.y, self.w, self.ref, self.compact = name, x, y, w, ref, compact
        rows = 0 if compact else len(T[name][1])
        self.h = h or (44 if compact else HEAD + rows * ROW + PAD)

    @property
    def r(self):
        return self.x + self.w

    @property
    def b(self):
        return self.y + self.h

    def row_y(self, col):
        idx = next(i for i, (c, _, _) in enumerate(T[self.name][1]) if c == col)
        return self.y + HEAD + idx * ROW + ROW / 2

    def row_y_i(self, i):
        return self.y + HEAD + i * ROW + ROW / 2


def text(x, y, s, size=12, weight="normal", fill="#27303B", anchor="start"):
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" dominant-baseline="central">{escape(s)}</text>')


def draw_box(b):
    mod = T[b.name][0]
    color = REF_COLOR if b.ref else MOD[mod][0]
    out = [f'<rect x="{b.x}" y="{b.y}" width="{b.w}" height="{b.h}" rx="8" fill="#FFFFFF" stroke="{color}" '
           f'stroke-width="1.5"{" stroke-dasharray=\"6 4\"" if b.ref else ""}/>']
    if b.compact:
        fill = MOD[mod][1] if not b.ref else "#FFFFFF"
        out[0] = (f'<rect x="{b.x}" y="{b.y}" width="{b.w}" height="{b.h}" rx="8" fill="{fill}" '
                  f'stroke="{color}" stroke-width="2"/>')
        out.append(text(b.x + b.w / 2, b.y + b.h / 2, b.name, 14, "bold", color, "middle"))
        return out
    out.append(f'<path d="M{b.x} {b.y + HEAD} V{b.y + 8} Q{b.x} {b.y} {b.x + 8} {b.y} H{b.r - 8} '
               f'Q{b.r} {b.y} {b.r} {b.y + 8} V{b.y + HEAD} Z" fill="{color}"/>')
    title = f"{b.name}  (Módulo A)" if b.ref else b.name
    out.append(text(b.x + 12, b.y + HEAD / 2, title, 14, "bold", "#FFFFFF"))
    for i, (c, t, k) in enumerate(T[b.name][1]):
        cy = b.row_y_i(i)
        if i:
            out.append(f'<line x1="{b.x + 1}" y1="{cy - ROW / 2}" x2="{b.r - 1}" y2="{cy - ROW / 2}" stroke="#F0F2F5"/>')
        kx = b.x + 10
        for key in k.split():
            fg, bg = {"PK": ("#9C4010", "#FFF4EC"), "FK": ("#104E62", "#DCEDF2"), "UQ": ("#3A4552", "#EEF0F3")}[key]
            out.append(f'<rect x="{kx}" y="{cy - 8}" width="24" height="16" rx="4" fill="{bg}"/>')
            out.append(text(kx + 12, cy, key, 9.5, "bold", fg, "middle"))
            kx += 27
        nx = b.x + 66
        out.append(text(nx, cy, c, 12.5, "bold" if "PK" in k else "normal"))
        out.append(text(b.r - 10, cy, t, 11.5, "normal", "#616E7C", "end"))
    return out


def symbol(x, y, d, kind):
    """Símbolo de cardinalidad en (x, y) sobre el borde; d = +1 si la línea sale hacia la derecha."""
    s = []
    line = lambda x1, y1, x2, y2: s.append(
        f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{LINE}" stroke-width="1.6"/>')
    circle = lambda cx: s.append(f'<circle cx="{cx:.1f}" cy="{y:.1f}" r="4" fill="#FFFFFF" stroke="{LINE}" stroke-width="1.6"/>')
    bar = lambda dist: line(x + d * dist, y - 6, x + d * dist, y + 6)
    if kind in ("zero_many", "one_many"):
        tip = x + d * 14
        line(tip, y, x, y - 7)
        line(tip, y, x, y + 7)
        if kind == "zero_many":
            circle(x + d * 20)
        else:
            bar(18)
    elif kind == "one":
        bar(8)
        bar(13)
    elif kind == "zero_one":
        bar(8)
        circle(x + d * 18)
    return s


def route(rels, boxes, mode):
    """Devuelve el SVG de las relaciones: líneas ortogonales y símbolos."""
    ends = {}  # (box, lado) -> lista de extremos
    plan = []
    for child, col, parent, ccard in rels:
        c, p = boxes[child], boxes[parent]
        if c.r <= p.x:
            cs, ps = "R", "L"
        elif p.r <= c.x:
            cs, ps = "L", "R"
        else:
            cs = ps = "R" if (mode == "overview" and c.x > boxes["Profile"].x) else "L"
        plan.append(dict(child=child, col=col, parent=parent, ccard=ccard, cs=cs, ps=ps))
    # Posiciones verticales de los extremos
    if mode == "detail":
        for e in plan:
            e["cy"] = boxes[e["child"]].row_y(e["col"])
        # Toda FK apunta a la llave primaria: las líneas llegan a la fila "id" del padre
        # y comparten el último tramo, como un tronco.
        for e in plan:
            e["py"] = boxes[e["parent"]].row_y_i(0)
    else:
        for e in plan:
            ends.setdefault((e["child"], e["cs"]), []).append((e, "c"))
            ends.setdefault((e["parent"], e["ps"]), []).append((e, "p"))
        for (bname, _), lst in ends.items():
            b = boxes[bname]
            other = lambda item: boxes[item[0]["parent"] if item[1] == "c" else item[0]["child"]].y
            lst.sort(key=other)
            n = len(lst)
            for i, (e, role) in enumerate(lst):
                e["cy" if role == "c" else "py"] = b.y + b.h / 2 + (i - (n - 1) / 2) * 12
        for e in plan:
            c, p = boxes[e["child"]], boxes[e["parent"]]
            if e["cs"] == e["ps"]:
                continue
            # Hijo muy alto (Profile -> Lead): sale a la altura del padre, línea recta.
            if c.h > 200 and c.y + 8 <= p.y + p.h / 2 <= c.b - 8:
                e["cy"] = e["py"] = p.y + p.h / 2
            # El padre "sigue" la altura del hijo si cabe en su borde: línea recta.
            elif p.y + 8 <= e["cy"] <= p.b - 8:
                e["py"] = e["cy"]
    # Carriles verticales por hueco: el más cercano al padre para el hijo más bajo, así no se cruzan.
    lanes = {}
    out = []
    drawn_parent_symbols = set()
    for e in sorted(plan, key=lambda e: (-e["py"], -e["cy"])):
        c, p = boxes[e["child"]], boxes[e["parent"]]
        cx = c.r if e["cs"] == "R" else c.x
        px = p.r if e["ps"] == "R" else p.x
        cy, py = e["cy"], e["py"]
        if abs(cy - py) < 0.5 and e["cs"] != e["ps"]:
            pts = [(cx, cy), (px, py)]
        else:
            if e["cs"] == e["ps"]:
                key = (e["ps"], px)
                k = lanes.get(key, 0) + 1
                lanes[key] = k
                lx = px + (14 + 14 * k) if e["ps"] == "R" else px - (14 + 14 * k)
            else:
                key = (e["ps"], px)
                k = lanes.get(key, 0) + 1
                lanes[key] = k
                lx = px + (14 + 14 * k) if e["ps"] == "R" else px - (14 + 14 * k)
            pts = [(cx, cy), (lx, cy), (lx, py), (px, py)]
        d = " ".join(("M" if i == 0 else "L") + f"{x:.1f} {y:.1f}" for i, (x, y) in enumerate(pts))
        out.append(f'<path d="{d}" fill="none" stroke="{LINE}" stroke-width="1.6"/>')
        out.append(("child", symbol(cx, cy, 1 if e["cs"] == "R" else -1, e["ccard"])))
        # Un solo símbolo por punto de llegada al padre (el tronco compartido).
        key = (e["parent"], e["ps"], round(py), parent_card(e["child"], e["col"]))
        if key not in drawn_parent_symbols:
            drawn_parent_symbols.add(key)
            out.append(("parent", symbol(px, py, 1 if e["ps"] == "R" else -1, key[3])))
    # Líneas primero y símbolos encima.
    lines = [o for o in out if isinstance(o, str)]
    marks = [s for o in out if isinstance(o, tuple) for s in o[1]]
    return lines + marks


def legend(x, y):
    out = [text(x, y, "Notación", 13, "bold", "#104E62")]
    items = [("one", "Uno y solo uno"), ("zero_one", "Cero o uno"), ("zero_many", "Cero o muchos"),
             ("one_many", "Uno o muchos")]
    cx = x
    for kind, label in items:
        out.append(f'<line x1="{cx}" y1="{y + 26}" x2="{cx + 40}" y2="{y + 26}" stroke="{LINE}" stroke-width="1.6"/>')
        out += symbol(cx + 40, y + 26, -1, kind)
        out.append(text(cx + 50, y + 26, label, 12))
        cx += 190
    keys = [("PK", "#9C4010", "#FFF4EC", "Llave primaria"), ("FK", "#104E62", "#DCEDF2", "Llave foránea"),
            ("UQ", "#3A4552", "#EEF0F3", "Valor único")]
    for key, fg, bg, label in keys:
        out.append(f'<rect x="{cx}" y="{y + 18}" width="24" height="16" rx="4" fill="{bg}"/>')
        out.append(text(cx + 12, y + 26, key, 9.5, "bold", fg, "middle"))
        out.append(text(cx + 32, y + 26, label, 12))
        cx += 150
    out.append(text(cx, y + 26, "tipo? = admite nulo", 12, "normal", "#616E7C"))
    return out


def svg(boxes, rels, title, subtitle, mode, bands=()):
    maxx = max(b.r for b in boxes.values()) + 90
    maxy = max(b.b for b in boxes.values()) + 40
    width = max(maxx, 1500)
    height = maxy + 120 + 90
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
             f'viewBox="0 0 {width} {height}"><rect width="100%" height="100%" fill="#FFFFFF"/>']
    shift = 90
    parts.append(text(40, 34, title, 24, "bold", "#104E62"))
    parts.append(text(40, 62, subtitle, 13, "normal", "#616E7C"))
    parts.append(f'<g transform="translate(0 {shift})">')
    for (x, y, w, h, mod) in bands:
        color, bg, label = MOD[mod]
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="{bg}" stroke="{color}" '
                     f'stroke-opacity="0.35"/>')
        parts.append(text(x + 14, y + 18, label, 13, "bold", color))
    parts += route(rels, boxes, mode)
    for b in boxes.values():
        parts += draw_box(b)
    parts.append("</g>")
    parts += legend(40, maxy + shift + 40)
    parts.append("</svg>")
    return "\n".join(parts)


def module(mod, layout, refs=("Profile",)):
    boxes = {}
    for name, (x, y) in layout.items():
        boxes[name] = Box(name, x, y, ref=(name in refs and T[name][0] != mod))
    rels = [r for r in R if r[0] in boxes and r[2] in boxes]
    return boxes, rels


LAYOUTS = {
    "A": {"Lead": (40, 40), "Profile": (450, 40), "ProfessionalProfile": (860, 20),
          "ProfessionalAssignment": (860, 200), "Subscription": (860, 430), "Plan": (1270, 430),
          "StripeEvent": (1270, 690)},
    "B": {"Profile": (40, 300), "ClientProfile": (450, 20), "TrainingPlan": (450, 330), "TrainingDay": (860, 330),
          "TrainingExercise": (1270, 270), "Exercise": (1680, 520), "WorkoutLog": (860, 640),
          "WorkoutLogSet": (1270, 640)},
    "C": {"Profile": (40, 260), "MacroTarget": (450, 20), "MealPlan": (450, 300), "MealLog": (450, 540),
          "MealPlanDay": (860, 300), "MealPlanMeal": (1270, 300), "MealPlanItem": (1680, 300), "Food": (2090, 300)},
    "D": {"Profile": (40, 380), "WeeklyCheckIn": (520, 20), "CheckInPhoto": (930, 20),
          "CheckInComment": (930, 400), "Conversation": (520, 560), "Message": (930, 640),
          "Appointment": (520, 800)},
}
TITLES = {
    "A": "Módulo A. Acceso, suscripción y administración (RF-01 a RF-10)",
    "B": "Módulo B. Perfil del cliente y entrenamiento (RF-11 a RF-16)",
    "C": "Módulo C. Nutrición (RF-17 a RF-22)",
    "D": "Módulo D. Seguimiento y comunicación (RF-23 a RF-28)",
}


def overview():
    row = lambda i: 60 + i * 80
    L1, L2, L3, P, R1, R2, R3, R4 = 680, 380, 80, 980, 1280, 1580, 1880, 2180
    place = {
        "Lead": (L1, 0), "ProfessionalProfile": (L1, 1), "ProfessionalAssignment": (L1, 2), "Subscription": (L1, 3),
        "StripeEvent": (L2, 0), "Plan": (L2, 3),
        "ClientProfile": (L1, 5), "TrainingPlan": (L1, 6), "WorkoutLog": (L1, 8),
        "TrainingDay": (L2, 7), "WorkoutLogSet": (L2, 8), "TrainingExercise": (L3, 7), "Exercise": (L3, 8),
        "MacroTarget": (R1, 0), "MealPlan": (R1, 1), "MealLog": (R1, 3), "MealPlanDay": (R2, 1),
        "MealPlanMeal": (R3, 1), "MealPlanItem": (R4, 1), "Food": (R4, 2),
        "WeeklyCheckIn": (R1, 5), "CheckInComment": (R1, 6), "CheckInPhoto": (R2, 5),
        "Conversation": (R1, 8), "Message": (R1, 9), "Appointment": (R1, 11),
    }
    boxes = {n: Box(n, x, row(r), w=220, compact=True) for n, (x, r) in place.items()}
    boxes["Profile"] = Box("Profile", P, row(0), w=220, compact=True, h=row(11) + 44 - row(0))
    bands = [
        (L2 - 20, row(0) - 34, (L1 + 220 + 20) - (L2 - 20), row(3) + 64 - (row(0) - 34), "A"),
        (L3 - 20, row(5) - 34, (L1 + 220 + 20) - (L3 - 20), row(8) + 64 - (row(5) - 34), "B"),
        (R1 - 20, row(0) - 34, (R4 + 220 + 50) - (R1 - 20), row(3) + 64 - (row(0) - 34), "C"),
        (R1 - 20, row(5) - 34, (R2 + 220 + 20) - (R1 - 20), row(11) + 64 - (row(5) - 34), "D"),
    ]
    return boxes, bands


def main(out_dir):
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for mod, layout in LAYOUTS.items():
        boxes, rels = module(mod, layout)
        sub = ("Profile aparece punteada: es la tabla central del Módulo A a la que apuntan las demás."
               if mod != "A" else "Profile es la tabla central: toda persona con cuenta tiene una fila aquí.")
        (out / f"bd-modulo-{mod.lower()}.svg").write_text(svg(boxes, rels, TITLES[mod], sub, "detail"), "utf-8")
    boxes, bands = overview()
    (out / "bd-general.svg").write_text(
        svg(boxes, R, "Modelo de datos de Culturismo Natural: vista general (27 tablas)",
            "Profile, al centro, es la persona (cliente, coach, nutricionista o administrador). Cada color es un módulo.",
            "overview", bands), "utf-8")
    print("listo:", sorted(p.name for p in out.glob("*.svg")))


if __name__ == "__main__":
    main(sys.argv[1])
