"""Convert draw.io (mxGraph) P&ID stencil XML files into OpenPID's SVG symbol module (src/engine/symbols/drawio-stencils.js).

Source stencils: draw.io / diagrams.net P&ID set, Copyright JGraph Ltd, Apache License 2.0
(complete set mirrored at https://github.com/igniterealtime/DrawIO, classes/draw/stencils/pid/*.xml).
Each <shape> becomes an SVG body scaled to its own w/h; <connections> become connection ports.

Usage:
    python3 -I tools/drawio_to_svg.py <folder-with-xml-files> src/engine/symbols/drawio-stencils.js
"""
import sys, json, re, xml.etree.ElementTree as ET

SRC, OUT = sys.argv[1], sys.argv[2]
import os
FILES = [(f[:-4], f[:-4]) for f in sorted(os.listdir(SRC)) if f.endswith('.xml')]

def num(v): return float(v)

def fmt(v):
    s = ('%.2f' % v).rstrip('0').rstrip('.')
    return s if s != '-0' else '0'

def shape_to_svg(sh):
    w, h = num(sh.get('w')), num(sh.get('h'))
    pending = []          # list of svg element strings waiting for a paint op
    out = []
    fillmode = 'paper'    # paper | ink | none
    dashed = False
    fontsize = 11
    def paint(kind):
        nonlocal pending
        fill = 'none'
        if kind in ('fillstroke', 'fill'):
            fill = {'paper': 'style="fill:var(--paper,#fff)"', 'ink': 'fill="currentColor"', 'none': 'fill="none"'}[fillmode]
        else:
            fill = 'fill="none"'
        stroke = '' if kind != 'fill' else ' stroke="none"'
        dash = ' stroke-dasharray="4 3"' if dashed else ''
        for el in pending:
            out.append(el.replace('__F__', fill + stroke + dash))
        pending = []
    def walk(node):
        nonlocal fillmode, dashed, fontsize
        for c in node:
            t = c.tag
            if t == 'path':
                d = []
                for op in c:
                    a = op.attrib
                    if op.tag == 'move': d.append('M%s %s' % (fmt(num(a.get('x', 0))), fmt(num(a.get('y', 0)))))
                    elif op.tag == 'line': d.append('L%s %s' % (fmt(num(a.get('x', 0))), fmt(num(a.get('y', 0)))))
                    elif op.tag == 'quad': d.append('Q%s %s %s %s' % tuple(fmt(num(a.get(k, 0))) for k in ('x1', 'y1', 'x2', 'y2')))
                    elif op.tag == 'curve': d.append('C%s %s %s %s %s %s' % tuple(fmt(num(a.get(k, 0))) for k in ('x1', 'y1', 'x2', 'y2', 'x3', 'y3')))
                    elif op.tag == 'arc': d.append('A%s %s %s %s %s %s %s' % (fmt(num(a.get('rx', 0))), fmt(num(a.get('ry', 0))), fmt(num(a.get('x-axis-rotation', 0))), a.get('large-arc-flag', '0'), a.get('sweep-flag', '0'), fmt(num(a.get('x', 0))), fmt(num(a.get('y', 0)))))
                    elif op.tag == 'close': d.append('Z')
                if d: pending.append('<path d="%s" __F__/>' % ' '.join(d))
            elif t == 'rect':
                a = c.attrib; pending.append('<rect x="%s" y="%s" width="%s" height="%s" __F__/>' % tuple(fmt(num(a.get(k, 0))) for k in ('x', 'y', 'w', 'h')))
            elif t == 'roundrect':
                a = c.attrib; pending.append('<rect x="%s" y="%s" width="%s" height="%s" rx="4" __F__/>' % tuple(fmt(num(a.get(k, 0))) for k in ('x', 'y', 'w', 'h')))
            elif t == 'ellipse':
                a = c.attrib; x, y, ew, eh = (num(a.get(k, 0)) for k in ('x', 'y', 'w', 'h'))
                pending.append('<ellipse cx="%s" cy="%s" rx="%s" ry="%s" __F__/>' % (fmt(x + ew / 2), fmt(y + eh / 2), fmt(ew / 2), fmt(eh / 2)))
            elif t in ('fillstroke', 'fill', 'stroke'): paint(t)
            elif t == 'fillcolor':
                col = (c.get('color') or '').lower()
                fillmode = 'none' if col == 'none' else 'ink' if col in ('#000000', '#000', 'black', 'stroke') else 'paper'
            elif t == 'dashed': dashed = c.get('dashed') == '1'
            elif t == 'fontsize': fontsize = num(c.get('size', 11))
            elif t == 'text':
                a = c.attrib; s = re.sub(r'[^A-Za-z0-9 /\-]', '', a.get('str', ''))
                anchor = {'left': 'start', 'right': 'end'}.get(a.get('align'), 'middle')
                y = num(a.get('y', 0)); va = a.get('valign')
                y = y if va == 'bottom' else y + fontsize * 0.8 if va == 'top' else y + fontsize * 0.35
                out.append('<text x="%s" y="%s" font-size="%s" text-anchor="%s" fill="currentColor" stroke="none" font-family="IBM Plex Sans,Arial,sans-serif" font-weight="600">%s</text>' % (fmt(num(a.get('x', 0))), fmt(y), fmt(fontsize), anchor, s))
            elif t in ('save', 'restore', 'linejoin', 'linecap', 'miterlimit', 'strokewidth', 'fontcolor', 'strokecolor', 'alpha', 'fontstyle', 'fontfamily'):
                pass
    bg, fg = sh.find('background'), sh.find('foreground')
    if bg is not None: walk(bg)
    if fg is not None: walk(fg)
    if pending: paint('stroke')
    ports = [[c.get('name') or '', round(num(c.get('x')), 4), round(num(c.get('y')), 4)] for c in sh.iter('constraint')]
    pad = 2
    vb = '%s %s %s %s' % (fmt(-pad), fmt(-pad), fmt(w + 2 * pad), fmt(h + 2 * pad))
    return {'vb': vb, 'w': w, 'h': h, 'body': ''.join(out), 'ports': ports}

res = {}
for f, cat in FILES:
    root = ET.parse('%s/%s.xml' % (SRC, f)).getroot()
    for sh in root.findall('shape'):
        name = sh.get('name')
        key = 'dio_' + re.sub(r'[^a-z0-9]+', '_', (f + ' ' + name).lower()).strip('_')
        s = shape_to_svg(sh)
        s.update({'name': name, 'cat': cat, 'file': 'classes/draw/stencils/pid/%s.xml' % f})
        res[key] = s
js = ('/* draw.io P&ID stencils converted to SVG for OpenPID.\n'
      '   Original stencils: draw.io / diagrams.net (JGraph Ltd), Apache License 2.0, https://github.com/jgraph/drawio\n'
      '   Retrieved from the mirror https://github.com/igniterealtime/DrawIO (classes/draw/stencils/pid/*.xml, Apache License 2.0) cited in the project reference document.\n'
      '   Modification: converted from mxGraph stencil XML to SVG path data; connection constraints kept as connection ports. */\n'
      'export const DRAWIO_STENCILS = ' + json.dumps(res, separators=(',', ':')) + ';\n')
open(OUT, 'w').write(js)
print(len(res), 'shapes', len(js), 'bytes')
