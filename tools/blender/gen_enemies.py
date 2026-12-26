"""Blender 4.0 generator for all 23 Pathogens (14 Mobs + 9 Bosses)
in Ender Lilies dark-blight gothic biological horror aesthetic.

Convention:
  Base sits at Z=0, faces +X (Right), camera is -Y.
  Total height matches roughly meta.h (~1.6-2.0m for mobs, ~3.0-3.5m for bosses).
"""
import os
import sys
import math
import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
sys.path.insert(0, SCRIPT_DIR)

from bmesh_utils import (
    reset_scene, make_mat, add_box, add_cyl, add_sphere, add_ico,
    add_torus, add_tube_along_points, add_lathe, add_blade, make_empty, export_glb
)

OUT_ENEMIES = os.path.join(REPO_ROOT, "models", "enemies")


def add_eyes(x, z, spread, mat, r=0.075, parent=None):
    for sy in (-spread, spread):
        add_sphere(f"Eye_{sy}", r, u_segs=8, v_segs=6, loc=(x, sy, z), mat=mat, parent=parent)


# =============================================================================
# 14 MOBS
# =============================================================================

def build_mobs():
    # 1. strep: 肺炎鏈球菌 (G+ Twin-cocci armored blighted knight-orbs with short dagger)
    reset_scene()
    body = make_mat("StrepBody", 0x3b2f1c, roughness=0.55, metallic=0.35)
    armor = make_mat("StrepArmor", 0x1e293b, roughness=0.38, metallic=0.82)
    glow = make_mat("StrepGlow", 0xfde047, roughness=0.2, emission_hex=0xfacc15, emission_strength=3.0)
    add_sphere("Coccus1", 0.56, loc=(-0.22, 0, 0.72), mat=body)
    add_sphere("Coccus2", 0.58, loc=(0.32, 0, 0.92), mat=body)
    add_torus("HelmBand", 0.59, 0.08, major_segs=16, minor_segs=6, loc=(0.32, 0, 1.05), mat=armor)
    add_blade("Horn", 0.55, 0.16, 0.05, 0.2, loc=(0.32, 0, 1.48), rot=(0, 0.25, 0), mat=armor)
    add_blade("Dagger", 1.05, 0.18, 0.05, 0.3, loc=(0.65, -0.35, 0.8), rot=(0, 1.35, 0), mat=glow)
    add_eyes(0.86, 0.98, 0.16, glow)
    export_glb(os.path.join(OUT_ENEMIES, "strep.glb"))

    # 2. pyogenes: 化膿性鏈球菌 (G+ Blazing crimson flame-chain wraith)
    reset_scene()
    char = make_mat("PyoChar", 0x2b1316, roughness=0.7)
    flame = make_mat("PyoFlame", 0xfb923c, roughness=0.2, emission_hex=0xf97316, emission_strength=3.6)
    core = make_mat("PyoCore", 0xfef08a, roughness=0.1, emission_hex=0xfde047, emission_strength=4.2)
    for i, (x, z, r) in enumerate([(-0.42, 0.45, 0.36), (-0.05, 0.85, 0.42), (0.32, 1.25, 0.46)]):
        add_sphere(f"ChainOrb_{i}", r, loc=(x, 0, z), mat=char)
        add_torus(f"FlameRing_{i}", r * 1.1, 0.06, major_segs=14, minor_segs=5, loc=(x, 0, z), rot=(0.5, 0.3, 0), mat=flame)
    for k in range(4):
        add_cyl(f"FlameSpire_{k}", 0.14, 0.01, 0.65, segs=6, loc=(0.15 + (k - 1.5) * 0.2, (k % 2 - 0.5) * 0.2, 1.75), mat=flame)
    add_eyes(0.75, 1.32, 0.14, core)
    export_glb(os.path.join(OUT_ENEMIES, "pyogenes.glb"))

    # 3. haemo: 流感嗜血桿菌 (G- Chitinous winged respiratory moth-wasp)
    reset_scene()
    chitin = make_mat("HaeChit", 0x1e3547, roughness=0.45, metallic=0.45)
    wing = make_mat("HaeWing", 0x38bdf8, roughness=0.2, emission_hex=0x0ea5e9, emission_strength=2.2, alpha=0.72, double_sided=True)
    eye = make_mat("HaeEye", 0x7dd3fc, roughness=0.1, emission_hex=0x38bdf8, emission_strength=3.8)
    add_sphere("Thorax", 0.42, loc=(0.1, 0, 0.95), scale=(1.45, 0.85, 0.85), mat=chitin)
    add_cyl("Stinger", 0.16, 0.015, 0.72, segs=8, loc=(-0.62, 0, 0.75), rot=(0, -1.9, 0), mat=chitin)
    for sy in (-1, 1):
        wp = make_empty(f"WingPivot_{sy}", (0.05, sy * 0.28, 1.12))
        add_blade(f"Wing_{sy}", 1.25, 0.52, 0.03, 0.35, loc=(0, 0, 0), rot=(sy * 0.65, -0.5, 0), mat=wing, parent=wp)
    add_eyes(0.66, 1.04, 0.14, eye)
    export_glb(os.path.join(OUT_ENEMIES, "haemo.glb"))

    # 4. ecoli: 大腸桿菌 (G- Armored rod-beast with sweeping flagella)
    reset_scene()
    rod = make_mat("EcoliRod", 0x451a23, roughness=0.5, metallic=0.25)
    rib = make_mat("EcoliRib", 0xf87171, roughness=0.25, emission_hex=0xef4444, emission_strength=2.6)
    add_cyl("RodBody", 0.42, 0.40, 1.25, segs=12, loc=(0.05, 0, 0.62), rot=(0, math.pi / 2, 0), mat=rod)
    add_sphere("RodHead", 0.42, loc=(0.68, 0, 0.62), mat=rod)
    add_sphere("RodTail", 0.40, loc=(-0.58, 0, 0.62), mat=rod)
    for rx in (-0.3, 0.05, 0.4):
        add_torus(f"ArmorRib_{rx}", 0.44, 0.055, major_segs=14, minor_segs=5, loc=(rx, 0, 0.62), rot=(0, math.pi / 2, 0), mat=rib)
    for sy, dz in ((-0.2, 0.15), (0, -0.1), (0.2, 0.18)):
        add_tube_along_points(f"Flag_{sy}", [
            (-0.75, sy, 0.62), (-1.2, sy * 1.4, 0.62 + dz), (-1.65, sy * 0.8, 0.62 - dz)
        ], [0.05, 0.035, 0.015], segs=5, mat=rib)
    add_eyes(1.06, 0.72, 0.15, rib)
    export_glb(os.path.join(OUT_ENEMIES, "ecoli.glb"))

    # 5. myco: 肺炎黴漿菌 (Wall-less translucent spectral jellyfish phantom)
    reset_scene()
    bell = make_mat("MycoBell", 0x7dd3fc, roughness=0.15, emission_hex=0x38bdf8, emission_strength=2.2, alpha=0.68, double_sided=True)
    core = make_mat("MycoCore", 0xe0f2fe, roughness=0.1, emission_hex=0x7dd3fc, emission_strength=3.8)
    add_lathe("JellyBell", [(0.75, 0.85), (0.68, 1.25), (0.45, 1.58), (0.12, 1.72)], segs=14, mat=bell, cap_bottom=False)
    add_ico("Nucleus", 0.34, subdiv=1, loc=(0, 0, 1.18), mat=core)
    for k in range(5):
        a = (k / 5) * math.tau
        tx, ty = math.cos(a) * 0.42, math.sin(a) * 0.42
        add_tube_along_points(f"Tent_{k}", [(tx, ty, 0.92), (tx * 0.8, ty * 0.8, 0.48), (tx * 1.15, ty * 1.15, 0.08)],
                              [0.055, 0.04, 0.015], segs=5, mat=bell)
    add_eyes(0.45, 1.22, 0.14, core)
    export_glb(os.path.join(OUT_ENEMIES, "myco.glb"))

    # 6. legion: 退伍軍人菌 (Intracellular misty wisp inside macrophage barrier orb)
    reset_scene()
    shell = make_mat("LegShell", 0x2dd4bf, roughness=0.15, emission_hex=0x14b8a6, emission_strength=1.4, alpha=0.35, double_sided=True)
    wisp = make_mat("LegWisp", 0x0f2933, roughness=0.55, emission_hex=0x2dd4bf, emission_strength=1.2)
    eye = make_mat("LegEye", 0x99f6e4, roughness=0.1, emission_hex=0x5eead4, emission_strength=4.2)
    add_sphere("MacrophageOrb", 0.88, u_segs=16, v_segs=12, loc=(0, 0, 1.0), mat=shell)
    add_lathe("HoodWisp", [(0.08, 0.35), (0.42, 0.88), (0.34, 1.32), (0.12, 1.52)], segs=10, mat=wisp)
    add_eyes(0.36, 1.12, 0.12, eye)
    export_glb(os.path.join(OUT_ENEMIES, "legion.glb"))

    # 7. kleb: 克雷伯氏菌 (Thick mucoid gelatinous crowned capsule golem)
    reset_scene()
    slime = make_mat("KlebSlime", 0xfb7185, roughness=0.12, emission_hex=0xe11d48, emission_strength=1.6, alpha=0.72)
    core = make_mat("KlebCore", 0x3b1322, roughness=0.65)
    eye = make_mat("KlebEye", 0xfef08a, roughness=0.1, emission_hex=0xfde047, emission_strength=4.0)
    add_sphere("OuterCapsule", 0.82, loc=(0, 0, 0.82), scale=(1.15, 0.95, 1.02), mat=slime)
    add_sphere("InnerRod", 0.48, loc=(0.05, 0, 0.78), scale=(1.1, 0.85, 0.9), mat=core)
    for k in range(5):
        a = (k / 5) * math.tau
        add_sphere(f"Blob_{k}", 0.24, loc=(math.cos(a) * 0.65, math.sin(a) * 0.55, 0.28), mat=slime)
    add_eyes(0.68, 0.92, 0.16, eye)
    export_glb(os.path.join(OUT_ENEMIES, "kleb.glb"))

    # 8. meningo: 腦膜炎雙球菌 (Indigo twin-core psychic CNS guardian)
    reset_scene()
    stone = make_mat("MenStone", 0x1e2247, roughness=0.45, metallic=0.5)
    glow = make_mat("MenGlow", 0x818cf8, roughness=0.15, emission_hex=0x6366f1, emission_strength=3.4)
    add_sphere("TwinL", 0.44, loc=(-0.15, -0.25, 0.95), mat=stone)
    add_sphere("TwinR", 0.44, loc=(0.15, 0.25, 0.95), mat=stone)
    add_torus("Halo1", 0.82, 0.055, major_segs=18, minor_segs=6, loc=(0, 0, 1.0), rot=(0.4, 0.7, 0), mat=glow)
    add_torus("Halo2", 0.68, 0.045, major_segs=18, minor_segs=6, loc=(0, 0, 1.0), rot=(-0.6, 0.2, 0), mat=glow)
    add_eyes(0.48, 1.02, 0.18, glow)
    export_glb(os.path.join(OUT_ENEMIES, "meningo.glb"))

    # 9. entero: 腸球菌 (Iron-chained spiked cephalosporin-resistant juggernaut)
    reset_scene()
    iron = make_mat("EntIron", 0x334155, roughness=0.35, metallic=0.88)
    dark = make_mat("EntDark", 0x1e293b, roughness=0.65, metallic=0.5)
    eye = make_mat("EntEye", 0xfb7185, roughness=0.1, emission_hex=0xf43f5e, emission_strength=3.8)
    add_ico("Shell", 0.78, subdiv=1, loc=(0, 0, 0.78), scale=(1.15, 0.95, 0.95), mat=dark, smooth=False)
    add_torus("ChainBand", 0.86, 0.10, major_segs=16, minor_segs=6, loc=(0, 0, 0.78), rot=(0.35, 0, 0), mat=iron)
    for k in range(8):
        a = (k / 8) * math.tau
        add_cyl(f"Spike_{k}", 0.13, 0.01, 0.46, segs=5,
                loc=(math.cos(a) * 0.88, math.sin(a) * 0.72, 0.78 + math.sin(a * 2) * 0.22),
                rot=(0, math.pi / 2 - a, 0), mat=iron, smooth=False)
    add_eyes(0.84, 0.86, 0.18, eye)
    export_glb(os.path.join(OUT_ENEMIES, "entero.glb"))

    # 10. bact: 脆弱擬桿菌 (Shadowy cloaked anaerobic stalker with twin scythe claws)
    reset_scene()
    shadow = make_mat("BactShadow", 0x160d24, roughness=0.65, emission_hex=0x581c87, emission_strength=0.65, alpha=0.88)
    vio = make_mat("BactVio", 0xa855f7, roughness=0.2, emission_hex=0xc084fc, emission_strength=3.6)
    add_lathe("Cloak", [(0.62, 0.05), (0.48, 0.72), (0.36, 1.35), (0.14, 1.75)], segs=10, mat=shadow)
    for sy in (-0.38, 0.38):
        add_blade(f"Scythe_{sy}", 1.25, 0.22, 0.04, 0.4, loc=(0.32, sy, 0.95), rot=(0, 1.4, sy * 0.2), mat=vio)
    add_eyes(0.36, 1.38, 0.12, vio)
    export_glb(os.path.join(OUT_ENEMIES, "bact.glb"))

    # 11. esbl: ESBL 產酶桿菌 (Horned amber enzyme-casting cultist rod)
    reset_scene()
    body = make_mat("EsblBody", 0x3b1f14, roughness=0.55, metallic=0.25)
    enz = make_mat("EsblEnz", 0xf97316, roughness=0.2, emission_hex=0xfb923c, emission_strength=3.6)
    add_lathe("CultistBody", [(0.52, 0.0), (0.42, 0.75), (0.38, 1.4), (0.2, 1.72)], segs=10, mat=body)
    for sy in (-1, 1):
        add_cyl(f"Horn_{sy}", 0.11, 0.015, 0.65, segs=6, loc=(0.0, sy * 0.26, 1.72), rot=(sy * 0.4, 0.2, 0), mat=enz)
    add_torus("EnzymeRing", 0.72, 0.05, major_segs=18, minor_segs=5, loc=(0.55, 0, 1.05), rot=(0, math.pi / 2, 0), mat=enz)
    add_eyes(0.40, 1.35, 0.13, enz)
    export_glb(os.path.join(OUT_ENEMIES, "esbl.glb"))

    # 12. candida: 白色念珠菌 (Luminous pale fungal bloom-wraith with branching hyphae)
    reset_scene()
    fungi = make_mat("CandBody", 0xdffcf7, roughness=0.4, emission_hex=0x5eead4, emission_strength=1.6)
    spore = make_mat("CandSpore", 0x2dd4bf, roughness=0.2, emission_hex=0x5eead4, emission_strength=3.4)
    add_sphere("YeastMain", 0.55, loc=(0, 0, 1.05), mat=fungi)
    add_sphere("YeastBud", 0.36, loc=(0.35, 0.1, 1.48), mat=fungi)
    for k in range(5):
        a = (k / 5) * math.tau
        add_tube_along_points(f"Hypha_{k}", [
            (0, 0, 0.75), (math.cos(a) * 0.55, math.sin(a) * 0.45, 0.4), (math.cos(a) * 0.85, math.sin(a) * 0.65, 0.08)
        ], [0.09, 0.06, 0.025], segs=6, mat=fungi)
    add_eyes(0.54, 1.12, 0.14, spore)
    export_glb(os.path.join(OUT_ENEMIES, "candida.glb"))

    # 13. acineto: 鮑氏不動桿菌 (Plated violet hospital-blight armored crab-beetle)
    reset_scene()
    plate = make_mat("AciPlate", 0x2a183b, roughness=0.35, metallic=0.72)
    glow = make_mat("AciGlow", 0xe879f9, roughness=0.2, emission_hex=0xd946ef, emission_strength=3.4)
    add_sphere("Carapace", 0.72, loc=(0, 0, 0.78), scale=(1.22, 1.05, 0.75), mat=plate)
    for sy in (-1, 1):
        add_blade(f"Pincer_{sy}", 0.95, 0.24, 0.08, 0.3, loc=(0.55, sy * 0.48, 0.65), rot=(0, 1.3, sy * -0.35), mat=glow)
        for lx in (-0.35, 0.0, 0.35):
            add_cyl(f"Leg_{sy}_{lx}", 0.07, 0.03, 0.72, segs=6, loc=(lx, sy * 0.68, 0.35), rot=(sy * 0.45, 0, 0), mat=plate)
    add_eyes(0.84, 0.88, 0.18, glow)
    export_glb(os.path.join(OUT_ENEMIES, "acineto.glb"))

    # 14. tb: 結核分枝桿菌 (Heavy ivory wax-armored gothic templar)
    reset_scene()
    wax = make_mat("TbWax", 0xe2e8f0, roughness=0.25, metallic=0.18, emission_hex=0xcbd5e1, emission_strength=0.45)
    dark = make_mat("TbDark", 0x334155, roughness=0.6, metallic=0.6)
    eye = make_mat("TbEye", 0x38bdf8, roughness=0.1, emission_hex=0x38bdf8, emission_strength=3.8)
    add_box("WaxArmor", (0.95, 1.05, 1.42), loc=(0, 0, 0.85), bevel=0.14, mat=wax)
    add_box("WaxHelm", (0.65, 0.68, 0.56), loc=(0.05, 0, 1.72), bevel=0.1, mat=wax)
    add_box("WaxShield", (0.24, 0.95, 1.35), loc=(0.68, -0.35, 0.92), bevel=0.06, mat=dark)
    add_eyes(0.42, 1.74, 0.14, eye)
    export_glb(os.path.join(OUT_ENEMIES, "tb.glb"))


# =============================================================================
# 9 REGION & FINAL BOSSES (Towering Ender Lilies gothic-blight bosses!)
# =============================================================================

def build_bosses():
    # 1. ca_mrsa: CA-MRSA 膿瘍領主 (Blighted gilded-amber armored lord with pustule club & shield)
    reset_scene()
    armor = make_mat("CaArmor", 0x292118, roughness=0.42, metallic=0.75)
    amber = make_mat("CaAmber", 0xf59e0b, roughness=0.2, emission_hex=0xd97706, emission_strength=3.2)
    gold = make_mat("CaGold", 0xfde047, roughness=0.25, metallic=0.85, emission_hex=0xfbbf24, emission_strength=2.2)
    add_lathe("BossTorso", [(0.95, 0.0), (0.85, 1.1), (1.15, 2.0), (0.75, 2.55)], segs=12, mat=armor)
    add_sphere("BossHead", 0.48, loc=(0.15, 0, 2.75), mat=armor)
    add_torus("Crown", 0.52, 0.08, major_segs=8, minor_segs=5, loc=(0.15, 0, 3.05), mat=gold)
    for sy in (-1, 1):
        add_sphere(f"Pauldron_{sy}", 0.58, loc=(0, sy * 1.05, 2.2), mat=armor)
        add_sphere(f"Pustule_{sy}", 0.34, loc=(0.25, sy * 1.12, 2.38), mat=amber)
    # Massive blighted war-club
    add_cyl("ClubShaft", 0.14, 0.1, 2.4, segs=8, loc=(1.1, -0.75, 1.55), rot=(0, 0.45, 0), mat=armor)
    add_ico("ClubHead", 0.65, subdiv=1, loc=(1.55, -0.75, 2.45), mat=amber, smooth=False)
    add_eyes(0.60, 2.78, 0.18, gold, r=0.1)
    export_glb(os.path.join(OUT_ENEMIES, "ca_mrsa.glb"))

    # 2. hib_boss: 產酶流感巨蛾 (Huge stained-glass emerald gothic moth boss)
    reset_scene()
    body = make_mat("HibBody", 0x142e28, roughness=0.55, metallic=0.3)
    wing = make_mat("HibWing", 0x34d399, roughness=0.18, emission_hex=0x10b981, emission_strength=2.6, alpha=0.82, double_sided=True)
    gold = make_mat("HibGold", 0xfef08a, roughness=0.2, emission_hex=0xfde047, emission_strength=3.8)
    add_sphere("MothThorax", 0.72, loc=(0.1, 0, 1.65), scale=(1.1, 0.9, 1.35), mat=body)
    add_sphere("MothAbdomen", 0.52, loc=(-0.35, 0, 0.85), scale=(0.9, 0.8, 1.35), mat=body)
    for sy in (-1, 1):
        wp = make_empty(f"WingPivot_{sy}", (0.0, sy * 0.45, 1.85))
        add_blade(f"UpperWing_{sy}", 2.45, 1.25, 0.05, 0.6, loc=(0, 0, 0), rot=(sy * 0.65, -0.35, 0), mat=wing, parent=wp)
        add_blade(f"LowerWing_{sy}", 1.75, 0.85, 0.04, 0.45, loc=(-0.2, 0, -0.45), rot=(sy * 0.95, -0.8, 0), mat=wing, parent=wp)
        add_tube_along_points(f"Ant_{sy}", [(0.3, sy * 0.15, 2.45), (0.6, sy * 0.45, 2.95), (0.9, sy * 0.6, 3.1)],
                              [0.06, 0.04, 0.015], segs=6, mat=gold)
    add_eyes(0.76, 2.05, 0.22, gold, r=0.12)
    export_glb(os.path.join(OUT_ENEMIES, "hib_boss.glb"))

    # 3. pseudo: 綠膿桿菌 (肺泡毒霧領主 — Serpentine teal toxic biofilm leviathan)
    reset_scene()
    body = make_mat("PseBody", 0x0f2f38, roughness=0.35, metallic=0.35)
    tox = make_mat("PseTox", 0x2dd4bf, roughness=0.15, emission_hex=0x14b8a6, emission_strength=3.2, alpha=0.84)
    add_tube_along_points("SerpentBody", [
        (-1.1, 0, 0.5), (-0.6, 0.2, 1.3), (0.1, -0.15, 2.0), (0.65, 0, 2.55)
    ], [0.35, 0.58, 0.66, 0.52], segs=12, mat=body)
    for k in range(6):
        a = (k / 6) * math.tau
        add_tube_along_points(f"Flagella_{k}", [
            (-0.9, math.sin(a) * 0.3, 0.6), (-1.6, math.sin(a) * 0.8, 0.9 + math.cos(a) * 0.4),
            (-2.3, math.sin(a) * 0.5, 0.5)
        ], [0.09, 0.06, 0.02], segs=5, mat=tox)
    add_torus("BiofilmHalo", 1.15, 0.09, major_segs=20, minor_segs=6, loc=(0.2, 0, 1.9), rot=(0.4, 0.8, 0), mat=tox)
    add_eyes(1.12, 2.62, 0.2, tox, r=0.12)
    export_glb(os.path.join(OUT_ENEMIES, "pseudo.glb"))

    # 4. meningo_boss: 抗藥腦膜炎守衛 (Tall regal indigo cathedral BBB sentinel with halberd)
    reset_scene()
    armor = make_mat("MbArmor", 0x1e1f45, roughness=0.35, metallic=0.78)
    bbb = make_mat("MbBbb", 0xa5b4fc, roughness=0.15, emission_hex=0x818cf8, emission_strength=3.4, alpha=0.84)
    add_lathe("Robe", [(1.05, 0.0), (0.78, 1.25), (0.95, 2.25), (0.52, 2.75)], segs=12, mat=armor)
    add_ico("HeadCrys", 0.52, subdiv=1, loc=(0.1, 0, 2.95), scale=(0.85, 0.85, 1.25), mat=bbb, smooth=False)
    for hz, hr in ((2.1, 1.35), (2.95, 0.95)):
        add_torus(f"BbbRing_{hz}", hr, 0.07, major_segs=6, minor_segs=6, loc=(0, 0, hz), rot=(0.3, 0.9, 0), mat=bbb)
    add_cyl("HalberdShaft", 0.08, 0.07, 3.4, segs=8, loc=(1.1, -0.5, 1.75), rot=(0, 0.2, 0), mat=armor)
    add_blade("HalberdHead", 1.35, 0.45, 0.08, 0.4, loc=(1.42, -0.5, 3.05), rot=(0, 0.2, 0), mat=bbb)
    add_eyes(0.55, 2.95, 0.16, bbb, r=0.1)
    export_glb(os.path.join(OUT_ENEMIES, "meningo_boss.glb"))

    # 5. mrsa: MRSA 紅晶巨漢 (Towering obsidian & ruby-crystal armored colossus with greatshield)
    reset_scene()
    obs = make_mat("MrsaObs", 0x1f141c, roughness=0.35, metallic=0.82)
    ruby = make_mat("MrsaRuby", 0xef4444, roughness=0.15, metallic=0.3, emission_hex=0xf43f5e, emission_strength=3.5)
    add_box("Torso", (1.45, 1.65, 1.85), loc=(0, 0, 1.55), bevel=0.16, mat=obs)
    add_box("Legs", (1.15, 1.25, 0.85), loc=(0, 0, 0.42), bevel=0.1, mat=obs)
    add_ico("Helm", 0.56, subdiv=1, loc=(0.15, 0, 2.8), mat=obs, smooth=False)
    for sy in (-1, 1):
        add_ico(f"RubyPauldron_{sy}", 0.68, subdiv=1, loc=(0.0, sy * 1.15, 2.35), scale=(1.1, 0.9, 1.35), mat=ruby, smooth=False)
    # Colossal hexagonal crimson crystal greatshield
    add_cyl("RubyShield", 1.25, 1.15, 0.24, segs=6, loc=(1.15, -0.65, 1.55), rot=(0, math.pi / 2, 0), mat=ruby, smooth=False)
    add_torus("ShieldRim", 1.28, 0.11, major_segs=6, minor_segs=6, loc=(1.15, -0.65, 1.55), rot=(0, math.pi / 2, 0), mat=obs)
    add_eyes(0.65, 2.85, 0.18, ruby, r=0.11)
    export_glb(os.path.join(OUT_ENEMIES, "mrsa.glb"))

    # 6. cdiff: 困難梭狀桿菌 (Pseudomembrane violet abyss wyrm with bone ribs & spore crown)
    reset_scene()
    flesh = make_mat("CdFlesh", 0x261233, roughness=0.52)
    bone = make_mat("CdBone", 0xd6d3d1, roughness=0.6)
    spore = make_mat("CdSpore", 0xe879f9, roughness=0.18, emission_hex=0xc084fc, emission_strength=3.6)
    add_tube_along_points("WyrmBody", [
        (-0.8, 0, 0.15), (-0.4, 0, 1.05), (0.15, 0, 1.95), (0.65, 0, 2.65)
    ], [0.88, 0.72, 0.62, 0.56], segs=12, mat=flesh)
    for rz in (0.7, 1.35, 2.0):
        for sy in (-1, 1):
            add_tube_along_points(f"Rib_{rz}_{sy}", [
                (-0.1, sy * 0.45, rz), (0.35, sy * 0.92, rz + 0.15), (0.78, sy * 0.58, rz + 0.25)
            ], [0.11, 0.08, 0.025], segs=6, mat=bone)
    for k in range(6):
        a = (k / 6) * math.tau
        add_sphere(f"Spore_{k}", 0.26, loc=(0.35 + math.cos(a) * 0.72, math.sin(a) * 0.72, 2.85), mat=spore)
    add_eyes(1.16, 2.75, 0.22, spore, r=0.12)
    export_glb(os.path.join(OUT_ENEMIES, "cdiff.glb"))

    # 7. esbl_boss: ESBL 腎盂巨獸 (Armored fiery-amber enzyme gargoyle with floating hydrolytic rings)
    reset_scene()
    stone = make_mat("EbStone", 0x382015, roughness=0.48, metallic=0.55)
    fire = make_mat("EbFire", 0xf97316, roughness=0.18, emission_hex=0xf59e0b, emission_strength=3.6)
    add_lathe("Behemoth", [(1.05, 0.0), (0.95, 1.3), (1.15, 2.15), (0.65, 2.8)], segs=10, mat=stone)
    for sy in (-1, 1):
        add_blade(f"GargWing_{sy}", 2.2, 0.9, 0.08, 0.5, loc=(-0.25, sy * 0.65, 2.0), rot=(sy * 0.7, -0.5, 0), mat=stone)
        add_cyl(f"Horn_{sy}", 0.18, 0.02, 1.05, segs=6, loc=(0.15, sy * 0.4, 2.95), rot=(sy * 0.5, 0.3, 0), mat=fire)
    add_torus("HydroRing1", 1.35, 0.08, major_segs=18, minor_segs=6, loc=(0.45, 0, 1.85), rot=(0.4, 0.8, 0), mat=fire)
    add_torus("HydroRing2", 1.05, 0.06, major_segs=18, minor_segs=6, loc=(0.45, 0, 1.85), rot=(-0.6, 0.3, 0), mat=fire)
    add_eyes(0.75, 2.68, 0.2, fire, r=0.12)
    export_glb(os.path.join(OUT_ENEMIES, "esbl_boss.glb"))

    # 8. vre: VRE 萬古抗藥腸球菌 (Iron-maiden juggernaut wrapped in chains & twin spiked flails)
    reset_scene()
    iron = make_mat("VreIron", 0x263142, roughness=0.32, metallic=0.92)
    chain = make_mat("VreChain", 0x94a3b8, roughness=0.28, metallic=0.88)
    glow = make_mat("VreGlow", 0xfb7185, roughness=0.15, emission_hex=0xf43f5e, emission_strength=3.6)
    add_cyl("MaidenBody", 1.05, 0.85, 2.45, segs=8, loc=(0, 0, 1.35), mat=iron, smooth=False)
    add_ico("MaidenHead", 0.58, subdiv=1, loc=(0.1, 0, 2.8), mat=iron, smooth=False)
    for tz in (0.8, 1.6, 2.3):
        add_torus(f"WrapChain_{tz}", 1.12, 0.11, major_segs=16, minor_segs=6, loc=(0, 0, tz), rot=(0.25, -0.2, 0), mat=chain)
    for sy in (-1, 1):
        add_ico(f"FlailBall_{sy}", 0.52, subdiv=1, loc=(1.15, sy * 0.95, 1.45), mat=iron, smooth=False)
        add_torus(f"FlailGlow_{sy}", 0.58, 0.06, major_segs=14, minor_segs=5, loc=(1.15, sy * 0.95, 1.45), mat=glow)
    add_eyes(0.62, 2.84, 0.2, glow, r=0.11)
    export_glb(os.path.join(OUT_ENEMIES, "vre.glb"))

    # 9. crab: CRAB 超級鮑氏不動桿菌 (Final ICU Superbug Sovereign: multi-limbed crimson-obsidian seraph crustacean!)
    reset_scene()
    obs = make_mat("CrabObs", 0x160a14, roughness=0.3, metallic=0.86)
    crim = make_mat("CrabCrim", 0xfb7185, roughness=0.15, emission_hex=0xe11d48, emission_strength=4.0)
    gold = make_mat("CrabGold", 0xfef08a, roughness=0.2, metallic=0.85, emission_hex=0xfbbf24, emission_strength=2.8)
    add_lathe("SovereignBody", [(1.15, 0.0), (1.0, 1.2), (1.35, 2.2), (0.8, 3.0)], segs=12, mat=obs)
    add_ico("SovereignHead", 0.62, subdiv=1, loc=(0.18, 0, 3.25), scale=(0.95, 0.95, 1.25), mat=obs, smooth=False)
    # Shattered carbapenem halo crown
    add_torus("BlightHalo", 1.55, 0.09, major_segs=24, minor_segs=6, loc=(-0.25, 0, 2.95), rot=(0, math.pi / 2, 0), mat=crim)
    add_torus("CrownSpikes", 0.68, 0.07, major_segs=8, minor_segs=5, loc=(0.18, 0, 3.65), mat=gold)
    # 6 sweeping crimson-obsidian scythe wings / limbs!
    for sy in (-1, 1):
        for tier, (tz, tl, pitch) in enumerate([(2.75, 2.45, -0.55), (2.05, 2.1, -0.95), (1.35, 1.85, 1.25)]):
            add_blade(f"CrabBlade_{sy}_{tier}", tl, 0.45, 0.08, 0.55,
                      loc=(0.15 if tier == 2 else -0.25, sy * (0.75 + tier * 0.15), tz),
                      rot=(sy * 0.5, pitch, 0), mat=crim if tier != 1 else obs)
    add_eyes(0.76, 3.3, 0.22, gold, r=0.13)
    export_glb(os.path.join(OUT_ENEMIES, "crab.glb"))


if __name__ == "__main__":
    print("=== Generating 14 Pathogen Mobs ===")
    build_mobs()
    print("=== Generating 9 Bosses ===")
    build_bosses()
    print("=== DONE: All 23 Enemies ===")
