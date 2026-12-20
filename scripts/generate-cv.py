# /// script
# dependencies = ["reportlab==5.1.3"]
# ///
"""Run uv run scripts/generate-cv.py after installing the site's Node packages."""

import json
from pathlib import Path
import subprocess

import reportlab
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase.pdfmetrics import registerFont, stringWidth
from reportlab.pdfgen.canvas import Canvas

registerFont(TTFont("VeraBold", str(Path(reportlab.__file__).parent / "fonts/VeraBd.ttf")))
ROOT = Path(__file__).resolve().parents[1]
NAME = "Steven Patiño Urquijo"
SITE = "stevenpatino.dev"
WIDTH, HEIGHT = A4
LEFT, RIGHT = 42, WIDTH - 42
INK, BODY, MUTED, TEAL, RULE = map(
    HexColor, ["#12263A", "#263D51", "#496074", "#006C67", "#C6D6DB"]
)


def load_content():
    # Compile the two data modules in memory with the project's own TypeScript.
    script = """
    const ts = require('typescript');
    const fs = require('node:fs');
    function read(file) {
      const source = fs.readFileSync(file, 'utf8');
      const { outputText } = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
      });
      const exports = {};
      new Function('exports', outputText)(exports);
      return exports;
    }
    process.stdout.write(JSON.stringify({
      ...read('lib/content.ts'), ...read('lib/translations.ts')
    }));
    """
    return json.loads(subprocess.check_output(["node", "-e", script], cwd=ROOT))


def generate(data, lang):
    t = data["translations"][lang]
    facts = t["about"]["facts"]
    contact = data["contact"]
    es = lang == "es"
    path = ROOT / "public" / f"steven-patino-{lang}.pdf"
    pdf = Canvas(str(path), pagesize=A4, invariant=1, lang=lang)
    pdf.setTitle(f"{NAME} | {t['hero']['role']}")
    pdf.setAuthor(NAME)

    def line(y, color=RULE, thickness=0.6, x=LEFT):
        pdf.setStrokeColor(color)
        pdf.setLineWidth(thickness)
        pdf.line(x, HEIGHT - y, RIGHT, HEIGHT - y)

    def label(value, y, size=10, color=BODY, bold=False, x=LEFT, right=False, url=None):
        value = value.replace("−", "-").replace("–", "-")
        font = "VeraBold" if bold and size >= 11 else "Helvetica-Bold" if bold else "Helvetica"
        width = stringWidth(value, font, size)
        if right:
            x = RIGHT - width
        if x < LEFT or x + width > RIGHT + 0.01:
            raise ValueError(f"Line too wide: {value}")
        pdf.setFont(font, size)
        pdf.setFillColor(color)
        pdf.drawString(x, HEIGHT - y, value)
        if url:
            pdf.linkURL(url, (x, HEIGHT - y - 3, x + width, HEIGHT - y + size))
        return x if right else x + width

    def paragraph(value, y):
        for row in simpleSplit(value, "Helvetica", 10.5, RIGHT - LEFT):
            label(row, y, 10.5)
            y += 14
        return y

    def section(title, y):
        end = label(title.upper(), y, 11, TEAL, True)
        line(y - 4, x=end + 12)
        return y + 25

    def footer(page, end):
        if end > HEIGHT - 58:
            raise ValueError(f"Content reaches footer on page {page}: {end}")
        line(HEIGHT - 49)
        label(NAME, HEIGHT - 31, 9, MUTED, True)
        label(SITE, HEIGHT - 31, 9, TEAL, x=LEFT + 122, url="https://" + SITE)
        label(f"{page} / 2", HEIGHT - 31, 9, MUTED, True, right=True)
        pdf.showPage()

    line(31, TEAL, 2)
    label(NAME, 68, 25, INK, True)
    label(facts["basedValue"], 66, 10, MUTED, right=True)
    label(t["hero"]["role"], 90, 12, TEAL, True)
    x = LEFT
    for title, url in [
        (contact["email"], "mailto:" + contact["email"]),
        (contact["phoneDisplay"], contact["phoneHref"]),
        ("LinkedIn", contact["linkedin"]),
        ("GitHub", contact["github"]),
        ("WhatsApp", contact["whatsapp"]),
    ]:
        x = label(title, 114, 10, TEAL, x=x, url=url) + 23
    y = paragraph(t["hero"]["lead"], 139)
    y = section(t["experience"]["title"], y + 15)
    for job in data["jobs"]:
        end = label(job["company"], y, 11.5, INK, True)
        end = label(job["role"], y, 10.5, BODY, True, x=end + 10)
        details = job["place"][lang] + "   /   " + job["period"][lang]
        if label(details, y, 9.5, MUTED, right=True) < end + 6:
            raise ValueError(details)
        y = paragraph(job["summary"][lang], y + 17)
        if job["links"]:
            x = LEFT
            for link in job["links"]:
                x = label(link["name"], y, 9.5, TEAL, x=x, url=link["url"]) + 18
            y += 13
        y += 26
    footer(1, y - 26)

    line(31, TEAL, 2)
    y = section(t["work"]["title"], 60)
    for project in data["projects"]:
        end = label(project["name"], y, 11.5, INK, True, url=project["url"])
        detail = project.get("role", project["sector"])[lang]
        if project.get("status") == "beta":
            detail += "  /  " + t["work"]["beta"]
        end = label(detail, y, 9.5, MUTED, x=end + 10)
        if label(project["domain"], y, 9.5, TEAL, right=True, url=project["url"]) < end + 6:
            raise ValueError(detail)
        y = paragraph(project["summary"][lang], y + 16)
        label("  ·  ".join(project["stack"]), y, 9.5, MUTED, True)
        y += 26

    y = section(t["stack"]["title"], y + 6)
    categories = (["Móvil", "Web", "Backend", "Datos", "Infraestructura"] if es else
                  ["Mobile", "Web", "Backend", "Data", "Infrastructure"])
    for category, group in zip(categories, data["stackLines"], strict=True):
        label(category, y, 10.5, INK, True)
        label(", ".join(group["items"]), y, 10.5, x=LEFT + 100)
        y += 17

    y = section("Educación e idiomas" if es else "Education and languages", y + 15)
    label(facts["studiedValue"], y, 10.5, INK, True)
    label(facts["languagesValue"], y, 10.5, BODY, right=True)
    footer(2, y)
    pdf.save()


if __name__ == "__main__":
    content = load_content()
    for language in ("es", "en"):
        generate(content, language)
