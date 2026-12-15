"""Social images for the name tracing worksheet maker (/name-tracing-worksheet/).

Draws two sample sheets with the real tool (public/js/name-tracing.js) and builds:
  public/og/name-tracing-worksheet.png    1200 x 630
  public/pins/name-tracing-worksheet.png  1000 x 1500
Run: python3 scripts/render_name_tracing.py
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from render import ROOT, FONTS, page_html, chrome_path

SLUG = 'name-tracing-worksheet'
JS = ''.join(open(os.path.join(ROOT, 'public/js', f)).read() for f in ('name-tracing-font.js', 'name-tracing.js'))
TOOL = '''<div id="nt"><form id="nt-form"><input name="name" value="{name}"><select name="case"><option value="title"></option></select>
<select name="style"><option value="{style}"></option></select><select name="size"><option value="{size}"></option></select>
<select name="paper"><option value="letter"></option></select><select name="trace"><option value="dots"></option></select>
<input type="checkbox" name="fade" checked><input type="checkbox" name="picture" checked><textarea name="list"></textarea></form><div id="nt-sheet"></div></div>'''

def sheet(pg, name, style, size):
    pg.set_content('<html><body>' + TOOL.format(name=name, style=style, size=size) + '</body></html>')
    pg.add_script_tag(content=JS)
    return pg.inner_html('#nt-sheet')

def main():
    os.makedirs(os.path.join(ROOT, 'public/og'), exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome_path())
        pg = b.new_page()
        a = sheet(pg, 'Ava', 'print', 'medium').replace('<svg ', '<svg style="width:100%;height:100%;display:block" ', 1)
        c = sheet(pg, 'Sophia', 'cursive', 'medium').replace('<svg ', '<svg style="width:100%;height:100%;display:block" ', 1)
        card = 'position:absolute;width:330px;height:427px;background:#fff;border-radius:10px;box-shadow:0 14px 34px rgba(80,40,10,.22);overflow:hidden;'
        logo = open(os.path.join(ROOT, 'public/favicon.svg')).read()
        og = f'''<style>{FONTS} .t{{font-family:Fredoka,Arial,sans-serif}} .c{{background:#fff;border:2px solid #f0d9c4;border-radius:999px;padding:8px 18px;font-size:22px;color:#5a4a3f}} .c b{{color:#c2541b}}</style>
          <div style="position:relative;width:1200px;height:630px;overflow:hidden;background:#fff3e6;font-family:Nunito,Arial,sans-serif;color:#2b2420">
            <div style="position:absolute;width:560px;height:560px;border-radius:50%;background:#ffe1c7;left:-120px;top:-60px"></div>
            <div style="{card}left:60px;top:120px;transform:rotate(-7deg)">{c}</div>
            <div style="{card}left:200px;top:95px;transform:rotate(4deg)">{a}</div>
            <div style="position:absolute;left:600px;top:0;bottom:0;width:540px;display:flex;flex-direction:column;justify-content:center;gap:22px">
              <div class="t" style="font-size:34px;display:flex;align-items:center">{logo.replace('<svg ', '<svg width="44" height="44" style="margin-right:14px" ', 1)}Printable<span style="color:#c2541b">Sprout</span></div>
              <div class="t" style="font-size:58px;line-height:1.08">Name Tracing Worksheet Maker</div>
              <div style="display:flex;gap:10px;flex-wrap:wrap"><div class="c"><b>Type</b> any name</div><div class="c"><b>Print</b> or cursive</div><div class="c"><b>Free</b> class sets</div></div>
            </div></div>'''
        pg.set_viewport_size({'width': 1200, 'height': 630})
        pg.set_content(page_html(og, ''))
        pg.wait_for_timeout(150)
        pg.screenshot(path=os.path.join(ROOT, 'public/og', SLUG + '.png'))

        pcard = 'position:absolute;left:180px;top:390px;width:640px;height:828px;background:#fff;border-radius:14px;box-shadow:0 18px 44px rgba(80,40,10,.25);overflow:hidden;transform:rotate(-2deg);'
        pin = f'''<style>{FONTS} .t{{font-family:Fredoka,Arial,sans-serif}} .c{{background:#fff;color:#c2541b;border-radius:999px;padding:12px 26px;font-size:30px}}</style>
          <div style="position:relative;width:1000px;height:1500px;overflow:hidden;background:#fff3e6;font-family:Nunito,Arial,sans-serif;color:#2b2420">
            <div style="position:absolute;width:820px;height:820px;border-radius:50%;background:#ffe1c7;left:420px;top:-300px"></div>
            <div style="position:absolute;width:520px;height:520px;border-radius:50%;background:#e6f4ea;left:-240px;top:760px"></div>
            <div class="t" style="position:absolute;top:44px;left:0;width:1000px;display:flex;justify-content:center;align-items:center;font-size:44px">{logo.replace('<svg ', '<svg width="54" height="54" style="margin-right:12px" ', 1)}Printable<span style="color:#c2541b">Sprout</span></div>
            <div style="position:absolute;top:130px;left:50px;width:900px;height:250px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px;text-align:center">
              <div class="t" style="font-size:76px;line-height:1.06">Name Tracing Worksheets</div>
              <div style="font-size:34px;color:#5a4a3f">Type your child's name, print in seconds</div>
            </div>
            <div style="{pcard}">{a}</div>
            <div class="t" style="position:absolute;right:70px;top:360px;background:#c2541b;color:#fff;font-size:44px;border-radius:999px;padding:14px 34px;transform:rotate(7deg);box-shadow:0 8px 20px rgba(80,40,10,.25)">FREE</div>
            <div style="position:absolute;left:0;top:1280px;width:1000px;height:220px;background:#c2541b"></div>
            <div class="t" style="position:absolute;left:0;top:1306px;width:1000px;display:flex;justify-content:center;gap:16px"><div class="c">Any name</div><div class="c">Print or cursive</div><div class="c">Class sets</div></div>
            <div class="t" style="position:absolute;left:0;top:1405px;width:1000px;text-align:center;color:#fff;font-size:44px">printablesprout.com</div>
          </div>'''
        pg.set_viewport_size({'width': 1000, 'height': 1500})
        pg.set_content(page_html(pin, ''))
        pg.wait_for_timeout(150)
        pg.screenshot(path=os.path.join(ROOT, 'public/pins', SLUG + '.png'))
        b.close()
    print('rendered', SLUG)

if __name__ == '__main__':
    main()
