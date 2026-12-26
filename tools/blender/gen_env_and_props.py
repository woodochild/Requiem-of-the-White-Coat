"""Blender 4.0 generator for Ender Lilies-inspired Gothic Architecture,
Hero Interactive Props, and 8 Organ-Specific Setpieces.

Run with:
  blender --background --python tools/blender/gen_env_and_props.py
"""
import os
import sys
import math
import bpy
import bmesh
from mathutils import Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
sys.path.insert(0, SCRIPT_DIR)

from bmesh_utils import (
    reset_scene, make_mat, add_box, add_cyl, add_sphere, add_ico,
    add_torus, add_tube_along_points, add_lathe, add_blade, make_empty,
    create_mesh_obj, export_glb
)

OUT_ENV = os.path.join(REPO_ROOT, "models", "env")
OUT_PROPS = os.path.join(REPO_ROOT, "models", "props")
OUT_ORGANS = os.path.join(REPO_ROOT, "models", "organs")


def pointed_arch_points(half_span=4.0, height=5.4, steps=10):
    """Return 3D points (x, y=0, z) for left and right curves of a Gothic pointed ogive arch."""
    left_pts = []
    right_pts = []
    for i in range(steps + 1):
        t = i / steps
        ang = t * (math.pi * 0.5)
        x = -half_span * math.cos(ang)
        z = height * math.pow(math.sin(ang), 0.78)
        left_pts.append((x, 0.0, z))
    for i in range(steps + 1):
        t = i / steps
        ang = t * (math.pi * 0.5)
        x = half_span * math.cos(ang)
        z = height * math.pow(math.sin(ang), 0.78)
        right_pts.append((x, 0.0, z))
    return left_pts, right_pts


# =============================================================================
# 1. GOTHIC ARCHITECTURE KIT (models/env/)
# =============================================================================

def build_gothic_pillar():
    """Ribbed gothic cathedral column with plinth, carved capital, wall lantern sconce."""
    reset_scene()
    stone = make_mat("GothicStone", 0x3b4556, roughness=0.86, metallic=0.06)
    stone_dark = make_mat("GothicStoneDark", 0x242c3a, roughness=0.9, metallic=0.05)
    iron = make_mat("WroughtIron", 0x161c26, roughness=0.38, metallic=0.86)
    gold = make_mat("AntiqueGold", 0x9e8145, roughness=0.35, metallic=0.82)
    glow = make_mat("LanternGlow", 0xffe49e, roughness=0.2, emission_hex=0xfbbf24, emission_strength=3.6)

    # Stepped plinth base
    add_box("PlinthBase", (2.1, 2.1, 0.7), loc=(0, 0, 0.35), bevel=0.07, mat=stone_dark)
    add_box("PlinthMid", (1.75, 1.75, 0.55), loc=(0, 0, 0.95), bevel=0.06, mat=stone)
    add_box("PlinthTrim", (1.55, 1.55, 0.25), loc=(0, 0, 1.35), bevel=0.04, mat=stone_dark)

    # Core octagonal shaft (height ~16)
    add_cyl("MainShaft", 0.62, 0.58, 15.2, segs=8, loc=(0, 0, 9.0), mat=stone, smooth=False)

    # 4 clustered gothic ribs around shaft
    for ang_deg in (0, 90, 180, 270):
        a = math.radians(ang_deg)
        rx, ry = math.cos(a) * 0.58, math.sin(a) * 0.58
        add_cyl(f"Rib_{ang_deg}", 0.16, 0.14, 15.0, segs=8, loc=(rx, ry, 8.9), mat=stone_dark)

    # Horizontal stone bands
    for bz in (4.5, 9.5, 14.2):
        add_torus(f"Band_{bz}", 0.68, 0.09, major_segs=16, minor_segs=6, loc=(0, 0, bz), mat=stone_dark)

    # Flared gothic capital
    add_lathe("Capital", [
        (0.58, 16.4), (0.72, 16.8), (0.98, 17.35), (1.15, 17.6), (1.15, 17.95), (0.9, 18.0)
    ], segs=8, mat=stone, smooth=False)

    # Wrought-iron gothic wall sconce lantern facing camera (-Y)
    add_box("SconceMount", (0.28, 0.12, 0.72), loc=(0, -0.72, 4.4), bevel=0.02, mat=iron)
    add_tube_along_points("SconceArm", [
        (0, -0.75, 4.55), (0, -1.15, 4.72), (0, -1.42, 4.62)
    ], 0.045, segs=6, mat=iron)
    add_tube_along_points("SconceScroll", [
        (0, -0.75, 4.2), (0, -1.08, 4.35), (0, -1.25, 4.62)
    ], 0.03, segs=6, mat=iron)
    add_cyl("SconceCap", 0.24, 0.03, 0.22, segs=6, loc=(0, -1.42, 4.46), mat=iron, smooth=False)
    add_cyl("SconceGlass", 0.15, 0.12, 0.34, segs=6, loc=(0, -1.42, 4.22), mat=glow, smooth=False)
    add_cyl("SconceBot", 0.14, 0.06, 0.12, segs=6, loc=(0, -1.42, 4.0), mat=gold, smooth=False)

    export_glb(os.path.join(OUT_ENV, "gothic_pillar.glb"))


def build_gothic_arch():
    """True pointed gothic ogive arch spanning 8 units with stone tracery & keystone."""
    reset_scene()
    stone = make_mat("ArchStone", 0x354052, roughness=0.87, metallic=0.05)
    stone_hi = make_mat("ArchTrim", 0x4b586e, roughness=0.8, metallic=0.08)
    iron = make_mat("ArchIron", 0x181f2b, roughness=0.4, metallic=0.85)

    left_pts, right_pts = pointed_arch_points(half_span=4.0, height=5.5, steps=12)
    add_tube_along_points("OuterArchL", left_pts, 0.38, segs=8, mat=stone)
    add_tube_along_points("OuterArchR", right_pts, 0.38, segs=8, mat=stone)

    # Inner decorative molding rib
    in_l, in_r = pointed_arch_points(half_span=3.55, height=4.9, steps=10)
    add_tube_along_points("InnerRibL", in_l, 0.16, segs=6, mat=stone_hi)
    add_tube_along_points("InnerRibR", in_r, 0.16, segs=6, mat=stone_hi)

    # Keystone crest at apex
    add_box("Keystone", (0.52, 0.85, 0.78), loc=(0, 0, 5.55), bevel=0.06, mat=stone_hi)

    # Top spandrel gothic trefoil ring + iron lattice spears
    add_torus("ApexTrefoil", 0.65, 0.09, major_segs=18, minor_segs=6,
              loc=(0, 0, 4.25), rot=(math.pi / 2, 0, 0), mat=stone_hi)
    for sx in (-1.55, 1.55):
        add_torus(f"SideRing_{sx}", 0.42, 0.07, major_segs=14, minor_segs=6,
                  loc=(sx, 0, 3.15), rot=(math.pi / 2, 0, 0), mat=iron)
    # Stone spandrel lintel beam above the arch
    add_box("TopLintel", (8.0, 0.8, 0.55), loc=(0, 0, 5.95), bevel=0.05, mat=stone)

    export_glb(os.path.join(OUT_ENV, "gothic_arch.glb"))


def build_bridge_tile():
    """8-unit modular Gothic cathedral stone bridge deck with beveled flagstones,
    side cornice molding, and wrought-iron cemetery/cathedral balustrade along the back edge."""
    reset_scene()
    stone_top = make_mat("BridgeDeck", 0x353f50, roughness=0.86, metallic=0.06)
    stone_trim = make_mat("BridgeTrim", 0x252d3c, roughness=0.9, metallic=0.05)
    stone_moss = make_mat("BridgeMoss", 0x243b37, roughness=0.92, metallic=0.02)
    iron = make_mat("BridgeIron", 0x141a24, roughness=0.38, metallic=0.88)

    # Main heavy stone deck slab (top at Z=0!)
    add_box("DeckBody", (8.02, 4.8, 1.35), loc=(0, 0, -0.72), bevel=0.05, mat=stone_trim)
    # Front and back stone curb trim moldings
    for sy in (-2.38, 2.38):
        add_box(f"Curb_{sy}", (8.02, 0.28, 0.34), loc=(0, sy, -0.14), bevel=0.04, mat=stone_top)
        add_box(f"LowerMold_{sy}", (8.02, 0.36, 0.24), loc=(0, sy, -1.25), bevel=0.04, mat=stone_top)

    # Raised beveled flagstones on top surface (gives rich shadow-catching silhouette!)
    cols = 6
    rows = 3
    cw = 7.9 / cols
    ry = 4.2 / rows
    for r in range(rows):
        for c in range(cols):
            ox = ((r % 2) * 0.35 - 0.17)
            px = -3.95 + (c + 0.5) * cw + (ox if 0 < c < cols - 1 else 0)
            py = -2.1 + (r + 0.5) * ry
            h = 0.07 + ((c * 7 + r * 13) % 4) * 0.012
            m = stone_moss if (c + r * 3) % 7 == 0 else stone_top
            add_box(f"Slab_{r}_{c}", (cw - 0.09, ry - 0.1, h), loc=(px, py, -0.025 + h * 0.25),
                    bevel=0.025, mat=m)

    # Back-side (+Y in Blender = -Z in Three.js) wrought-iron gothic balustrade + stone piers
    for px in (-3.95, 3.95):
        add_box(f"Pier_{px}", (0.52, 0.52, 1.48), loc=(px, 2.2, 0.74), bevel=0.05, mat=stone_top)
        add_cyl(f"PierCap_{px}", 0.28, 0.04, 0.34, segs=4, loc=(px, 2.2, 1.65),
                rot=(0, 0, math.pi / 4), mat=stone_trim, smooth=False)
    # Iron rails
    add_box("TopRail", (7.6, 0.08, 0.08), loc=(0, 2.2, 1.18), bevel=0.01, mat=iron)
    add_box("BotRail", (7.6, 0.08, 0.08), loc=(0, 2.2, 0.22), bevel=0.01, mat=iron)
    for i in range(-6, 7):
        bx = i * 0.56
        add_cyl(f"Bar_{i}", 0.032, 0.032, 1.25, segs=6, loc=(bx, 2.2, 0.68), mat=iron)
        # Spearhead finial
        add_cyl(f"Fin_{i}", 0.065, 0.005, 0.22, segs=4, loc=(bx, 2.2, 1.38), mat=iron, smooth=False)

    # Under-bridge gothic corbel ribs on front face (-Y = facing camera)
    for cx in (-2.6, 0.0, 2.6):
        add_box(f"Corbel_{cx}", (0.45, 0.36, 0.95), loc=(cx, -2.42, -0.78),
                rot=(0.18, 0, 0), bevel=0.04, mat=stone_top)

    export_glb(os.path.join(OUT_ENV, "bridge_tile.glb"))


def build_platform_stone():
    """Ornate gothic floating stone platform (unit width 4.0, top at Z=0, scalable along X)."""
    reset_scene()
    stone = make_mat("PlatStone", 0x3a4659, roughness=0.85, metallic=0.06)
    stone_dk = make_mat("PlatDark", 0x222b3a, roughness=0.9, metallic=0.05)
    iron = make_mat("PlatIron", 0x171d28, roughness=0.4, metallic=0.85)
    glow = make_mat("PlatRune", 0x93c5fd, roughness=0.3, emission_hex=0x60a5fa, emission_strength=1.8)

    add_box("TopSlab", (4.0, 2.7, 0.32), loc=(0, 0, -0.16), bevel=0.05, mat=stone)
    add_box("UnderBevel", (3.65, 2.3, 0.28), loc=(0, 0, -0.44), bevel=0.05, mat=stone_dk)
    # Carved gothic corbel brackets underneath
    for bx in (-1.45, 0.0, 1.45):
        add_box(f"Bracket_{bx}", (0.34, 2.1, 0.58), loc=(bx, 0, -0.68), bevel=0.04, mat=stone_dk)
    # Subtle glowing rune trim along camera-facing edge (-Y)
    add_box("FrontEdge", (3.7, 0.08, 0.07), loc=(0, -1.36, -0.18), mat=iron)
    for rx in (-1.0, 0.0, 1.0):
        add_ico(f"RuneGem_{rx}", 0.08, subdiv=0, loc=(rx, -1.38, -0.18), mat=glow)

    export_glb(os.path.join(OUT_ENV, "platform_stone.glb"))


def build_rose_window():
    """Intricate Gothic cathedral stained-glass rose window (radius ~4.2) with stone tracery."""
    reset_scene()
    stone = make_mat("RoseStone", 0x202736, roughness=0.88, metallic=0.08)
    lead = make_mat("LeadFrame", 0x10141d, roughness=0.45, metallic=0.82)
    glass_outer = make_mat("StainedBlue", 0x7dd3fc, roughness=0.18,
                           emission_hex=0x38bdf8, emission_strength=1.55, alpha=0.85, double_sided=True)
    glass_inner = make_mat("StainedGold", 0xfef08a, roughness=0.18,
                           emission_hex=0xfde047, emission_strength=2.2, alpha=0.88, double_sided=True)

    # Outer carved stone ring (in XZ plane, facing -Y)
    add_torus("OuterStone", 4.15, 0.34, major_segs=32, minor_segs=8,
              rot=(math.pi / 2, 0, 0), mat=stone)
    add_torus("MidStone", 2.55, 0.16, major_segs=24, minor_segs=6,
              rot=(math.pi / 2, 0, 0), mat=stone)
    add_torus("InnerStone", 1.15, 0.12, major_segs=18, minor_segs=6,
              rot=(math.pi / 2, 0, 0), mat=lead)

    # 12 radial stone mullions + 12 gothic petal circles
    for i in range(12):
        ang = (i / 12) * math.tau
        mx = math.cos(ang) * 2.1
        mz = math.sin(ang) * 2.1
        add_cyl(f"Mullion_{i}", 0.075, 0.075, 4.0, segs=6,
                loc=(mx, 0, mz), rot=(0, math.pi / 2 - ang, 0), mat=stone)
        # Outer petal tracery ring
        px = math.cos(ang + math.pi / 12) * 3.3
        pz = math.sin(ang + math.pi / 12) * 3.3
        add_torus(f"Petal_{i}", 0.62, 0.08, major_segs=12, minor_segs=5,
                  loc=(px, 0, pz), rot=(math.pi / 2, 0, 0), mat=lead)

    # Stained glass translucent glowing discs
    add_cyl("GlassDiscOuter", 4.0, 4.0, 0.04, segs=24, loc=(0, 0.08, 0),
            rot=(math.pi / 2, 0, 0), mat=glass_outer, smooth=False)
    add_cyl("GlassDiscInner", 1.12, 1.12, 0.06, segs=16, loc=(0, 0.04, 0),
            rot=(math.pi / 2, 0, 0), mat=glass_inner, smooth=False)

    export_glb(os.path.join(OUT_ENV, "rose_window.glb"))


def build_fg_silhouette():
    """Dark Ender Lilies foreground framing silhouette: ruined gothic iron-vine arch pillar."""
    reset_scene()
    dark = make_mat("FgDark", 0x070a12, roughness=0.95, metallic=0.1)
    add_box("FgPillar", (0.95, 0.7, 19.0), loc=(0, 0, 9.5), bevel=0.06, mat=dark)
    add_box("FgCap", (1.45, 0.9, 0.55), loc=(0, 0, 11.2), bevel=0.05, mat=dark)
    # Sweeping gothic arch stub framing the upper screen corner
    pts = [(0.2, 0, 11.2), (1.1, 0, 13.4), (2.5, 0, 15.1), (4.2, 0, 16.0)]
    add_tube_along_points("FgArchArm", pts, [0.32, 0.28, 0.24, 0.16], segs=6, mat=dark)
    # Hanging gothic chain
    for i in range(6):
        add_torus(f"Chain_{i}", 0.14, 0.035, major_segs=10, minor_segs=5,
                  loc=(1.4, 0, 13.2 - i * 0.24),
                  rot=(math.pi / 2 if i % 2 == 0 else 0, 0, 0), mat=dark)
    export_glb(os.path.join(OUT_ENV, "fg_silhouette.glb"))


# =============================================================================
# 2. HERO INTERACTIVE PROPS (models/props/)
# =============================================================================

def build_apothecary_bench():
    """Ender Lilies-style sanctuary rest bench: carved dark oak, wrought-iron filigree,
    arched iron lamppost with suspended hexagonal glowing apothecary lantern + white lily blossom."""
    reset_scene()
    oak = make_mat("DarkOak", 0x3b2317, roughness=0.8, metallic=0.05)
    oak_trim = make_mat("DarkOakTrim", 0x543424, roughness=0.72, metallic=0.08)
    iron = make_mat("BenchIron", 0x161d29, roughness=0.35, metallic=0.88)
    brass = make_mat("BenchBrass", 0xc29b4a, roughness=0.3, metallic=0.88)
    glass_glow = make_mat("BenchLanternGlow", 0xfff3c4, roughness=0.15,
                          emission_hex=0xfbbf24, emission_strength=4.5)
    lily_white = make_mat("LilyPetal", 0xf8fafc, roughness=0.45,
                          emission_hex=0xe0f2fe, emission_strength=0.45)
    stem = make_mat("LilyStem", 0x1f4d3f, roughness=0.75)

    # Carved wooden seat slats (seat top at Z ~ 0.72)
    for sy in (-0.28, 0.0, 0.28):
        add_box(f"SeatSlat_{sy}", (2.9, 0.24, 0.09), loc=(0, sy, 0.68), bevel=0.025, mat=oak)
    # Backrest oak slats
    for bz in (1.05, 1.32):
        add_box(f"BackSlat_{bz}", (2.82, 0.08, 0.21), loc=(0, 0.42, bz), bevel=0.02, mat=oak_trim)
    # Gothic iron scrollwork sides & armrests
    for lx in (-1.38, 1.38):
        add_box(f"LegF_{lx}", (0.11, 0.11, 0.96), loc=(lx, -0.38, 0.48), bevel=0.015, mat=iron)
        add_box(f"LegB_{lx}", (0.11, 0.11, 1.56), loc=(lx, 0.42, 0.78), bevel=0.015, mat=iron)
        # Curved armrest
        add_tube_along_points(f"Arm_{lx}", [
            (lx, 0.42, 1.04), (lx, 0.0, 1.02), (lx, -0.44, 0.96), (lx, -0.52, 0.85)
        ], 0.055, segs=8, mat=iron)
        # Decorative iron scroll loop under armrest
        add_torus(f"Scroll_{lx}", 0.18, 0.032, major_segs=14, minor_segs=6,
                  loc=(lx, -0.1, 0.84), rot=(0, math.pi / 2, 0), mat=iron)

    # Gothic pointed crest finials along backrest top
    add_box("BackTopBar", (2.96, 0.1, 0.09), loc=(0, 0.42, 1.56), bevel=0.015, mat=iron)
    for fx in (-1.38, -0.68, 0.0, 0.68, 1.38):
        h = 0.38 if fx in (-1.38, 0.0, 1.38) else 0.24
        add_cyl(f"Finial_{fx}", 0.065, 0.008, h, segs=6, loc=(fx, 0.42, 1.58 + h * 0.5), mat=brass, smooth=False)

    # Tall curved gothic lamppost on right side (+X)
    add_lathe("LampBase", [
        (0.24, 0.0), (0.22, 0.12), (0.14, 0.28), (0.11, 0.65), (0.07, 1.4), (0.055, 2.8)
    ], segs=10, loc=(1.88, 0.22, 0.0), mat=iron)
    # Graceful shepherd's crook curving over the bench
    add_tube_along_points("LampCrook", [
        (1.88, 0.22, 2.78), (1.86, 0.22, 3.22), (1.68, 0.18, 3.45),
        (1.42, 0.14, 3.42), (1.32, 0.12, 3.22)
    ], [0.055, 0.05, 0.045, 0.04, 0.032], segs=8, mat=iron)
    # Decorative scroll under crook
    add_torus("CrookScroll", 0.16, 0.025, major_segs=14, minor_segs=6,
              loc=(1.68, 0.20, 3.12), rot=(math.pi / 2, 0, 0), mat=brass)

    # Suspended filigree hexagonal lantern
    lx, ly = 1.32, 0.12
    add_cyl("LanternRoof", 0.26, 0.03, 0.24, segs=6, loc=(lx, ly, 3.06), mat=iron, smooth=False)
    add_cyl("LanternCore", 0.16, 0.12, 0.36, segs=6, loc=(lx, ly, 2.78), mat=glass_glow, smooth=False)
    add_cyl("LanternBot", 0.17, 0.07, 0.12, segs=6, loc=(lx, ly, 2.55), mat=brass, smooth=False)
    for k in range(6):
        a = (k / 6) * math.tau
        add_cyl(f"LanternRib_{k}", 0.015, 0.015, 0.4, segs=5,
                loc=(lx + math.cos(a) * 0.18, ly + math.sin(a) * 0.18, 2.78), mat=iron)

    # Signature Ender Lilies cluster of pale white lilies growing beside the bench!
    for i, (fx, fy, fh, tilt) in enumerate([(-1.75, -0.1, 0.55, -0.2), (-1.55, -0.25, 0.42, 0.15), (1.72, -0.28, 0.48, 0.22)]):
        add_cyl(f"Stem_{i}", 0.022, 0.015, fh, segs=6, loc=(fx, fy, fh * 0.5), rot=(0, tilt, 0), mat=stem)
        # 5 petals forming a white lily bloom
        for p in range(5):
            pa = (p / 5) * math.tau
            add_sphere(f"Petal_{i}_{p}", 0.09, u_segs=8, v_segs=6,
                       loc=(fx + math.cos(pa) * 0.07, fy + math.sin(pa) * 0.07, fh + 0.04),
                       scale=(1.4, 0.55, 0.35), rot=(0.45, 0, pa), mat=lily_white)

    export_glb(os.path.join(OUT_PROPS, "apothecary_bench.glb"))


def build_shop_stall():
    """Gothic Apothecary Stall: carved oak counter, emerald velvet canopy,
    tiered shelf of glowing glass reagent vials, brass balance scale."""
    reset_scene()
    wood = make_mat("ShopWood", 0x3d2418, roughness=0.82, metallic=0.05)
    wood_dk = make_mat("ShopWoodDark", 0x26150e, roughness=0.88)
    cloth = make_mat("ShopCanopy", 0x0f5c57, roughness=0.78)
    gold = make_mat("ShopGold", 0xd4a94e, roughness=0.3, metallic=0.88)
    iron = make_mat("ShopIron", 0x18202c, roughness=0.4, metallic=0.84)

    # Carved counter body + overhanging tabletop
    add_box("CounterBody", (2.9, 1.05, 1.02), loc=(0, 0, 0.51), bevel=0.04, mat=wood_dk)
    add_box("CounterTop", (3.18, 1.24, 0.14), loc=(0, 0, 1.07), bevel=0.03, mat=wood)
    # Decorative carved gothic arches on front panel
    for ax in (-0.9, 0.0, 0.9):
        add_box(f"PanelFrame_{ax}", (0.72, 0.08, 0.72), loc=(ax, -0.52, 0.52), bevel=0.02, mat=wood)
        add_torus(f"PanelCrest_{ax}", 0.22, 0.035, major_segs=12, minor_segs=5,
                  loc=(ax, -0.56, 0.56), rot=(math.pi / 2, 0, 0), mat=gold)

    # 4 corner timber posts + back apothecary shelf
    for px in (-1.38, 1.38):
        for py in (-0.42, 0.42):
            add_box(f"Post_{px}_{py}", (0.14, 0.14, 2.75), loc=(px, py, 1.42), bevel=0.02, mat=wood_dk)
    add_box("BackShelf", (2.7, 0.34, 0.09), loc=(0, 0.36, 1.85), bevel=0.015, mat=wood)

    # Pitched gothic fabric canopy roof + hanging scalloped trim
    add_box("CanopyL", (3.4, 0.85, 0.12), loc=(0, -0.35, 2.86), rot=(0.28, 0, 0), bevel=0.03, mat=cloth)
    add_box("CanopyR", (3.4, 0.85, 0.12), loc=(0, 0.35, 2.86), rot=(-0.28, 0, 0), bevel=0.03, mat=cloth)
    add_box("CanopyRidge", (3.48, 0.2, 0.18), loc=(0, 0, 3.02), bevel=0.03, mat=gold)
    for vx in (-1.3, -0.78, -0.26, 0.26, 0.78, 1.3):
        add_cyl(f"Valance_{vx}", 0.24, 0.24, 0.06, segs=8, loc=(vx, -0.74, 2.68),
                rot=(math.pi / 2, 0, 0), mat=cloth)

    # Glowing apothecary glass vials on counter & shelf
    vial_cols = [
        (0x38bdf8, -0.95, -0.1, 1.14),
        (0xfbbf24, -0.62, -0.15, 1.14),
        (0xc084fc, -0.28, -0.08, 1.14),
        (0x34d399, 0.75, -0.15, 1.14),
        (0xfb7185, 1.05, -0.1, 1.14),
        (0x67e8f9, -0.8, 0.35, 1.90),
        (0xfde047, -0.3, 0.35, 1.90),
        (0xa855f7, 0.25, 0.35, 1.90),
        (0x2dd4bf, 0.8, 0.35, 1.90),
    ]
    for i, (col, vx, vy, vz) in enumerate(vial_cols):
        vm = make_mat(f"Vial_{i}", col, roughness=0.15, emission_hex=col, emission_strength=2.2, alpha=0.88)
        add_lathe(f"Bottle_{i}", [
            (0.08, 0.0), (0.12, 0.08), (0.12, 0.22), (0.05, 0.32), (0.06, 0.38)
        ], segs=10, loc=(vx, vy, vz), mat=vm)
        add_cyl(f"Cork_{i}", 0.05, 0.045, 0.07, segs=8, loc=(vx, vy, vz + 0.41), mat=gold)

    # Classical brass apothecary balance scale in center of counter
    add_cyl("ScaleBase", 0.16, 0.08, 0.08, segs=10, loc=(0.22, -0.12, 1.18), mat=gold)
    add_cyl("ScaleStem", 0.03, 0.02, 0.52, segs=8, loc=(0.22, -0.12, 1.44), mat=gold)
    add_box("ScaleBar", (0.58, 0.03, 0.03), loc=(0.22, -0.12, 1.68), mat=gold)
    for sx in (-0.26, 0.26):
        add_cyl(f"Pan_{sx}", 0.11, 0.07, 0.04, segs=10, loc=(0.22 + sx, -0.12, 1.44), mat=gold)
        add_cyl(f"Wire_{sx}", 0.008, 0.008, 0.24, segs=4, loc=(0.22 + sx, -0.12, 1.56), mat=iron)

    # Hanging pharmacy crest sign
    add_ico("CrestCrystal", 0.24, subdiv=0, loc=(0, 0, 3.4), mat=gold)
    export_glb(os.path.join(OUT_PROPS, "shop_stall.glb"))


def build_lymph_portal():
    """Regional Lymphatic Vessel & Node Sanctuary Portal with named animated parts:
    CoreCrystal, OrbitRing1, OrbitRing2, VesselArch."""
    reset_scene()
    stone = make_mat("LymphStone", 0x263142, roughness=0.84, metallic=0.12)
    stone_hi = make_mat("LymphStoneHi", 0x3b495e, roughness=0.76, metallic=0.18)
    vessel = make_mat("LymphVessel", 0x14b8a6, roughness=0.22, metallic=0.15,
                      emission_hex=0x0d9488, emission_strength=1.4, alpha=0.88)
    core_mat = make_mat("LymphCore", 0x5eead4, roughness=0.12, metallic=0.25,
                        emission_hex=0x2dd4bf, emission_strength=3.6)
    ring_mat = make_mat("LymphRing", 0x99f6e4, roughness=0.2, metallic=0.6,
                        emission_hex=0x2dd4bf, emission_strength=2.4)

    # Stepped octagonal runic stone altar pedestal
    add_cyl("Pedestal1", 1.85, 1.62, 0.26, segs=8, loc=(0, 0, 0.13), mat=stone, smooth=False)
    add_cyl("Pedestal2", 1.45, 1.32, 0.24, segs=8, loc=(0, 0, 0.36), mat=stone_hi, smooth=False)
    add_torus("PedestalRune", 1.36, 0.04, major_segs=24, minor_segs=6, loc=(0, 0, 0.49), mat=ring_mat)

    # Intertwined organic lymphatic vessel gothic arch (pointed arch!)
    vessel_grp = make_empty("VesselArch")
    lp, rp = pointed_arch_points(half_span=1.35, height=3.85, steps=12)
    lp_s = [(x, y, z + 0.42) for (x, y, z) in lp]
    rp_s = [(x, y, z + 0.42) for (x, y, z) in rp]
    add_tube_along_points("VesselL", lp_s, [0.22 - i * 0.008 for i in range(len(lp_s))], segs=10, mat=vessel, parent=vessel_grp)
    add_tube_along_points("VesselR", rp_s, [0.22 - i * 0.008 for i in range(len(rp_s))], segs=10, mat=vessel, parent=vessel_grp)

    # Secondary helical lymphatic capillaries spiraling around the main arch
    for side in (-1, 1):
        cap_pts = []
        for i in range(15):
            t = i / 14.0
            ang = t * math.pi * 0.5
            bx = side * 1.35 * math.cos(ang)
            bz = 0.42 + 3.85 * math.pow(math.sin(ang), 0.78)
            sw = t * math.tau * 2.0
            cap_pts.append((bx + math.cos(sw) * 0.24, math.sin(sw) * 0.24, bz))
        add_tube_along_points(f"Capillary_{side}", cap_pts, 0.055, segs=6, mat=ring_mat, parent=vessel_grp)

    # Lymphatic valve bulges
    for side in (-1, 1):
        for vz in (1.1, 2.2, 3.2):
            add_torus(f"Valve_{side}_{vz}", 0.24, 0.055, major_segs=12, minor_segs=6,
                      loc=(side * (1.35 - (vz - 0.5) * 0.2), 0, vz), mat=stone_hi, parent=vessel_grp)

    # Floating faceted lymph core crystal (animated in Three.js)
    add_ico("CoreCrystal", 0.56, subdiv=1, loc=(0, 0, 2.25), scale=(0.82, 0.82, 1.32), mat=core_mat, smooth=False)
    # Orbiting astrolabe rings (animated in Three.js)
    add_torus("OrbitRing1", 0.96, 0.048, major_segs=28, minor_segs=6, loc=(0, 0, 2.25), mat=ring_mat)
    add_torus("OrbitRing2", 1.24, 0.036, major_segs=28, minor_segs=6, loc=(0, 0, 2.25), rot=(0.6, 0.4, 0), mat=ring_mat)

    export_glb(os.path.join(OUT_PROPS, "lymph_portal.glb"))


def build_spirit_vial():
    """Sculpted gothic apothecary glass ampoule for antibiotic spirit pickups."""
    reset_scene()
    glass = make_mat("VialGlass", 0xe0f2fe, roughness=0.1, metallic=0.1,
                     emission_hex=0x7dd3fc, emission_strength=2.6, alpha=0.82)
    gold = make_mat("VialFiligree", 0xd4a94e, roughness=0.28, metallic=0.9)
    core = make_mat("VialEssence", 0xffffff, roughness=0.1,
                    emission_hex=0x7dd3fc, emission_strength=4.5)

    add_lathe("AmpouleBody", [
        (0.02, -0.52), (0.18, -0.44), (0.36, -0.18), (0.38, 0.08),
        (0.24, 0.28), (0.13, 0.42), (0.16, 0.52), (0.11, 0.54)
    ], segs=14, mat=glass)
    add_ico("InnerEssence", 0.22, subdiv=1, loc=(0, 0, -0.05), mat=core)
    add_torus("FiligreeBand1", 0.39, 0.035, major_segs=18, minor_segs=6, loc=(0, 0, 0.02), mat=gold)
    add_torus("FiligreeBand2", 0.16, 0.03, major_segs=14, minor_segs=6, loc=(0, 0, 0.46), mat=gold)
    add_cyl("Stopper", 0.09, 0.12, 0.18, segs=8, loc=(0, 0, 0.62), mat=gold, smooth=False)
    # Miniature gothic wing ornament on neck
    for sx in (-1, 1):
        add_blade(f"Wing_{sx}", length=0.45, width=0.14, thickness=0.03, tip_len=0.18,
                  loc=(sx * 0.15, 0, 0.42), rot=(0, sx * -1.1, 0), mat=gold)

    export_glb(os.path.join(OUT_PROPS, "spirit_vial.glb"))


def build_small_props():
    """Detailed dropped filigree lantern & glossy 3D medicinal capsule pill."""
    # 1) Dropped Lantern
    reset_scene()
    iron = make_mat("DLIron", 0x1a202c, roughness=0.35, metallic=0.88)
    brass = make_mat("DLBrass", 0xc29b4a, roughness=0.3, metallic=0.85)
    glow = make_mat("DLGlow", 0xfff3c4, roughness=0.15, emission_hex=0xfbbf24, emission_strength=4.2)
    add_cyl("Glass", 0.15, 0.12, 0.36, segs=6, loc=(0, 0, 0), mat=glow, smooth=False)
    add_cyl("TopCap", 0.22, 0.04, 0.18, segs=6, loc=(0, 0, 0.26), mat=iron, smooth=False)
    add_cyl("BotCap", 0.17, 0.12, 0.08, segs=6, loc=(0, 0, -0.21), mat=brass, smooth=False)
    add_torus("Handle", 0.12, 0.02, major_segs=14, minor_segs=5, loc=(0, 0, 0.38), rot=(math.pi / 2, 0, 0), mat=brass)
    for k in range(6):
        a = (k / 6) * math.tau
        add_cyl(f"Rib_{k}", 0.014, 0.014, 0.4, segs=5,
                loc=(math.cos(a) * 0.16, math.sin(a) * 0.16, 0), mat=iron)
    export_glb(os.path.join(OUT_PROPS, "dropped_lantern.glb"))

    # 2) Capsule Pill
    reset_scene()
    top_m = make_mat("PillRed", 0xfb7185, roughness=0.18, metallic=0.05, emission_hex=0xf43f5e, emission_strength=0.9)
    bot_m = make_mat("PillMint", 0xa7f3d0, roughness=0.18, metallic=0.05, emission_hex=0x34d399, emission_strength=0.9)
    add_cyl("TopC", 0.15, 0.15, 0.24, segs=14, loc=(0, 0, 0.12), mat=top_m)
    add_sphere("TopS", 0.15, u_segs=14, v_segs=10, loc=(0, 0, 0.24), mat=top_m)
    add_cyl("BotC", 0.15, 0.15, 0.24, segs=14, loc=(0, 0, -0.12), mat=bot_m)
    add_sphere("BotS", 0.15, u_segs=14, v_segs=10, loc=(0, 0, -0.24), mat=bot_m)
    export_glb(os.path.join(OUT_PROPS, "capsule_pill.glb"))


# =============================================================================
# 3. 8 ORGAN-SPECIFIC ARCHITECTURAL SETPIECES (models/organs/)
# Placed in mid-background (Z ~ -3.8 to -7.2) so every organ feels unmistakable!
# =============================================================================

def build_organ_setpieces():
    # 1. SKIN / APOTHECARY: Tall Gothic Apothecary Bookshelf & Hanging Censer
    reset_scene()
    wood = make_mat("OrgWood", 0x2b1d17, roughness=0.84)
    iron = make_mat("OrgIron", 0x19202e, roughness=0.38, metallic=0.85)
    glow_b = make_mat("OrgVialB", 0x38bdf8, roughness=0.15, emission_hex=0x38bdf8, emission_strength=2.2)
    glow_g = make_mat("OrgVialG", 0xfbbf24, roughness=0.15, emission_hex=0xfbbf24, emission_strength=2.2)
    add_box("Cabinet", (2.8, 0.7, 5.4), loc=(0, 0, 2.7), bevel=0.05, mat=wood)
    for sz in (1.2, 2.4, 3.6, 4.8):
        add_box(f"Shelf_{sz}", (2.6, 0.78, 0.12), loc=(0, -0.05, sz), mat=iron)
        for bx in (-0.9, -0.35, 0.25, 0.85):
            add_cyl(f"Jar_{sz}_{bx}", 0.13, 0.11, 0.42, segs=8, loc=(bx, -0.28, sz + 0.26),
                    mat=glow_b if (int(sz + bx * 3) % 2 == 0) else glow_g)
    export_glb(os.path.join(OUT_ORGANS, "organ_skin.glb"))

    # 2. URI / THROAT & BRONCHI: Cartilaginous Tracheal Gothic Arch Ribs & Bronze Chime
    reset_scene()
    cart = make_mat("TracheaBone", 0x4b6375, roughness=0.72, metallic=0.15)
    glow = make_mat("UriGlow", 0x67e8f9, roughness=0.2, emission_hex=0x22d3ee, emission_strength=2.0)
    for rz in (1.2, 2.8, 4.4, 6.0):
        add_torus(f"TrachRing_{rz}", 2.2, 0.22, major_segs=18, minor_segs=6,
                  arc=math.pi * 1.15, loc=(0, 0, rz), rot=(0.25, 0, -0.08), mat=cart)
    add_cyl("ChimeCore", 0.18, 0.35, 1.4, segs=8, loc=(0, -0.5, 4.5), mat=glow)
    export_glb(os.path.join(OUT_ORGANS, "organ_uri.glb"))

    # 3. LUNG / ALVEOLAR TOWER: Translucent Glowing Alveolar Cluster Spire
    reset_scene()
    stone = make_mat("LungStone", 0x1b3742, roughness=0.82)
    sac = make_mat("AlveoliSac", 0x2dd4bf, roughness=0.18, emission_hex=0x14b8a6,
                   emission_strength=1.8, alpha=0.72)
    add_cyl("LungTrunk", 0.45, 0.22, 6.5, segs=8, loc=(0, 0, 3.25), mat=stone)
    for i, (sx, sy, sz, sr) in enumerate([
        (-0.9, -0.2, 2.2, 0.85), (0.85, 0.1, 2.8, 0.95), (-0.65, -0.3, 4.2, 0.78),
        (0.75, -0.2, 4.9, 0.88), (0.0, -0.1, 6.1, 1.05), (-1.1, 0.2, 5.5, 0.65)
    ]):
        add_sphere(f"Sac_{i}", sr, u_segs=12, v_segs=8, loc=(sx, sy, sz), mat=sac)
    export_glb(os.path.join(OUT_ORGANS, "organ_lung.glb"))

    # 4. CNS / BLOOD-BRAIN BARRIER SPIRE: Hexagonal Crystalline Neural Monolith
    reset_scene()
    stone = make_mat("CnsStone", 0x262b52, roughness=0.7, metallic=0.25)
    crys = make_mat("BbbCrystal", 0xa5b4fc, roughness=0.15, metallic=0.3,
                    emission_hex=0x818cf8, emission_strength=2.6, alpha=0.85)
    add_cyl("SpireBase", 1.1, 0.55, 5.2, segs=6, loc=(0, 0, 2.6), mat=stone, smooth=False)
    for hz in (2.2, 4.2, 6.0):
        add_torus(f"HexHalo_{hz}", 1.5 - (hz * 0.1), 0.08, major_segs=6, minor_segs=6,
                  loc=(0, -0.2, hz), rot=(math.pi / 2, 0, 0), mat=crys)
    add_ico("NeuralCore", 0.75, subdiv=1, loc=(0, 0, 6.4), scale=(0.7, 0.7, 1.5), mat=crys, smooth=False)
    export_glb(os.path.join(OUT_ORGANS, "organ_cns.glb"))

    # 5. HEART / BLOODSTREAM CORRIDOR: Crimson-Veined Gothic Valve Arch & Censer
    reset_scene()
    stone = make_mat("HeartStone", 0x3b1826, roughness=0.8, metallic=0.15)
    vein = make_mat("HeartVein", 0xf43f5e, roughness=0.22, emission_hex=0xe11d48, emission_strength=2.5)
    gold = make_mat("HeartGold", 0xb8893d, roughness=0.32, metallic=0.85)
    lp, rp = pointed_arch_points(half_span=2.1, height=5.8, steps=10)
    add_tube_along_points("ValveL", lp, 0.34, segs=8, mat=stone)
    add_tube_along_points("ValveR", rp, 0.34, segs=8, mat=stone)
    add_tube_along_points("VeinL", [(x * 0.85, -0.22, z * 0.92) for x, y, z in lp], 0.11, segs=6, mat=vein)
    add_tube_along_points("VeinR", [(x * 0.85, -0.22, z * 0.92) for x, y, z in rp], 0.11, segs=6, mat=vein)
    add_ico("HeartCore", 0.65, subdiv=1, loc=(0, -0.1, 3.2), scale=(0.9, 0.7, 1.25), mat=vein)
    add_torus("HeartCenserRing", 0.95, 0.06, major_segs=18, minor_segs=6, loc=(0, -0.1, 3.2),
              rot=(math.pi / 2, 0, 0), mat=gold)
    export_glb(os.path.join(OUT_ORGANS, "organ_heart.glb"))

    # 6. GI / ABDOMINAL CRYPT: Wrought-Iron Crypt Portcullis & Glowing Mycelium Stalks
    reset_scene()
    iron = make_mat("GiIron", 0x1a1526, roughness=0.42, metallic=0.85)
    spore = make_mat("GiSpore", 0xc084fc, roughness=0.22, emission_hex=0xa855f7, emission_strength=2.6)
    for gx in (-1.6, -0.8, 0.0, 0.8, 1.6):
        add_cyl(f"GrateBar_{gx}", 0.07, 0.07, 6.2, segs=6, loc=(gx, 0, 3.1), mat=iron)
    for gz in (1.5, 3.5, 5.5):
        add_box(f"GrateCross_{gz}", (3.6, 0.16, 0.14), loc=(0, 0, gz), mat=iron)
    for i, (mx, mh) in enumerate([(-1.2, 2.2), (0.4, 2.8), (1.3, 1.8)]):
        add_tube_along_points(f"Stalk_{i}", [(mx, -0.3, 0), (mx + 0.15, -0.45, mh * 0.55), (mx - 0.05, -0.5, mh)],
                              [0.12, 0.08, 0.05], segs=6, mat=iron)
        add_sphere(f"Cap_{i}", 0.36, u_segs=10, v_segs=7, loc=(mx - 0.05, -0.5, mh + 0.1),
                   scale=(1.2, 1.2, 0.6), mat=spore)
    export_glb(os.path.join(OUT_ORGANS, "organ_gi.glb"))

    # 7. RENAL / FILTRATION AQUEDUCT: Gothic Stone Sluice & Golden Nephron Crystals
    reset_scene()
    stone = make_mat("RenalStone", 0x1c3a47, roughness=0.78, metallic=0.12)
    water = make_mat("RenalStream", 0x38bdf8, roughness=0.1, emission_hex=0x0ea5e9,
                     emission_strength=1.8, alpha=0.68)
    gold = make_mat("RenalCrystal", 0xfbbf24, roughness=0.18, metallic=0.45,
                    emission_hex=0xf59e0b, emission_strength=2.6)
    add_box("AqueductL", (0.75, 0.9, 6.5), loc=(-1.35, 0, 3.25), bevel=0.06, mat=stone)
    add_box("AqueductR", (0.75, 0.9, 6.5), loc=(1.35, 0, 3.25), bevel=0.06, mat=stone)
    add_box("Basin", (3.6, 1.4, 0.6), loc=(0, -0.2, 0.3), bevel=0.06, mat=stone)
    add_box("WaterFall", (1.85, 0.25, 6.2), loc=(0, -0.15, 3.4), mat=water)
    for cx, cz in ((-0.7, 1.2), (0.0, 1.7), (0.75, 1.3)):
        add_ico(f"Nephron_{cx}", 0.38, subdiv=0, loc=(cx, -0.55, cz), scale=(0.65, 0.65, 1.8), mat=gold)
    export_glb(os.path.join(OUT_ORGANS, "organ_renal.glb"))

    # 8. ICU / TERMINAL ABYSS: Shattered Gothic IV-Stand Monolith & Hanging Chains
    reset_scene()
    iron = make_mat("IcuIron", 0x18131a, roughness=0.38, metallic=0.88)
    blight = make_mat("IcuBlight", 0xfb7185, roughness=0.18, emission_hex=0xe11d48, emission_strength=3.0)
    add_cyl("IvPole", 0.14, 0.08, 7.2, segs=8, loc=(0, 0, 3.6), rot=(0, 0.08, 0), mat=iron)
    add_box("IvCross", (2.6, 0.16, 0.16), loc=(0.2, 0, 6.6), rot=(0, -0.12, 0), mat=iron)
    # Suspended glowing crimson blight flasks
    for side in (-1.0, 1.0):
        add_cyl(f"Bag_{side}", 0.28, 0.22, 0.72, segs=8, loc=(0.2 + side, 0, 5.75), mat=blight)
        for c in range(7):
            add_torus(f"Chain_{side}_{c}", 0.14, 0.035, major_segs=10, minor_segs=5,
                      loc=(0.2 + side, 0, 5.2 - c * 0.26),
                      rot=(math.pi / 2 if c % 2 == 0 else 0, 0, 0), mat=iron)
    # Jagged gothic spire shards at base
    for i, (sx, sh, tilt) in enumerate([(-1.2, 2.4, -0.28), (1.1, 2.8, 0.25), (0.1, 1.9, -0.1)]):
        add_cyl(f"Shard_{i}", 0.34, 0.04, sh, segs=5, loc=(sx, -0.25, sh * 0.5), rot=(0, tilt, 0), mat=iron, smooth=False)
    export_glb(os.path.join(OUT_ORGANS, "organ_icu.glb"))


if __name__ == "__main__":
    print("=== Generating Gothic Environment ===")
    build_gothic_pillar()
    build_gothic_arch()
    build_bridge_tile()
    build_platform_stone()
    build_rose_window()
    build_fg_silhouette()
    print("=== Generating Hero Interactive Props ===")
    build_apothecary_bench()
    build_shop_stall()
    build_lymph_portal()
    build_spirit_vial()
    build_small_props()
    print("=== Generating 8 Organ Setpieces ===")
    build_organ_setpieces()
    print("=== DONE: Environment, Props & Organs ===")
