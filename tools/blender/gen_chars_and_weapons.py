"""Blender 4.0 generator for:
  1) Articulated 3D Protagonist: White Coat Pharmacist (Ender Lilies / Lily silhouette)
  2) All 15 Ethereal Antibiotic Spirits (models/spirits/*.glb)
  3) All 15 Sculpted 3D Attack Weapons & Relics (models/vfx/*.glb)

Facing convention:
  Models face +X (Right) in Blender (+Z is Up, feet/base at Z=0, -Y is toward camera).
"""
import os
import sys
import math
import bpy
from mathutils import Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
sys.path.insert(0, SCRIPT_DIR)

from bmesh_utils import (
    reset_scene, make_mat, add_box, add_cyl, add_sphere, add_ico,
    add_torus, add_tube_along_points, add_lathe, add_blade, make_empty, export_glb
)

OUT_CHARS = os.path.join(REPO_ROOT, "models", "chars")
OUT_SPIRITS = os.path.join(REPO_ROOT, "models", "spirits")
OUT_VFX = os.path.join(REPO_ROOT, "models", "vfx")


# =============================================================================
# 1. PROTAGONIST: WHITE COAT PHARMACIST (Ender Lilies aesthetic, articulated!)
# =============================================================================

def build_player():
    """Articulated 3D White Coat Pharmacist standing at Z=0, total height ~2.12m, facing +X.
    Named pivot empties allow smooth Three.js procedural animation for every game state:
      BodyPivot, HeadPivot, HairPivot, CapePivot, CoatPivot,
      ArmLPivot, ArmRPivot, LanternPivot, LegLPivot, LegRPivot.
    """
    reset_scene()
    skin = make_mat("P_Skin", 0xf7e6dd, roughness=0.62)
    hair = make_mat("P_Hair", 0xe8eff8, roughness=0.42, metallic=0.05,
                    emission_hex=0xcbd5e1, emission_strength=0.14)
    coat = make_mat("P_Coat", 0xf1f5f9, roughness=0.58,
                    emission_hex=0xe2e8f0, emission_strength=0.12)
    coat_trim = make_mat("P_CoatTrim", 0x64748b, roughness=0.55, metallic=0.18)
    skirt_dk = make_mat("P_SkirtDark", 0x1e293b, roughness=0.72)
    belt_m = make_mat("P_Belt", 0x4a3125, roughness=0.68, metallic=0.12)
    boot_m = make_mat("P_Boot", 0x1c1917, roughness=0.55, metallic=0.15)
    ribbon = make_mat("P_Ribbon", 0x111827, roughness=0.5)
    eye_m = make_mat("P_Eye", 0x38bdf8, roughness=0.15, emission_hex=0x7dd3fc, emission_strength=0.65)
    eye_pupil = make_mat("P_Pupil", 0x0f172a, roughness=0.1)
    gold = make_mat("P_Gold", 0xd4a94e, roughness=0.28, metallic=0.88)
    iron = make_mat("P_Iron", 0x1a2230, roughness=0.35, metallic=0.88)
    lant_glow = make_mat("P_LanternCore", 0xfff5c2, roughness=0.12,
                         emission_hex=0xfbbf24, emission_strength=4.8)
    vial_b = make_mat("P_VialB", 0x38bdf8, roughness=0.15, emission_hex=0x38bdf8, emission_strength=2.2)
    vial_a = make_mat("P_VialA", 0xfbbf24, roughness=0.15, emission_hex=0xfbbf24, emission_strength=2.2)
    lily_w = make_mat("P_Lily", 0xffffff, roughness=0.35, emission_hex=0xe0f2fe, emission_strength=0.65)

    body = make_empty("BodyPivot", (0, 0, 0.88))

    # --- LEGS (pivoted at hip Z=0.78) ---
    for side, name in ((-1, "LegRPivot"), (1, "LegLPivot")):
        lp = make_empty(name, (0.0, side * 0.13, 0.78))
        add_cyl(f"{name}_Thigh", 0.085, 0.072, 0.42, segs=10, loc=(0, 0, -0.21), mat=skirt_dk, parent=lp)
        add_cyl(f"{name}_BootShaft", 0.078, 0.088, 0.34, segs=10, loc=(0, 0, -0.56), mat=boot_m, parent=lp)
        add_sphere(f"{name}_Foot", 0.11, u_segs=10, v_segs=8, loc=(0.06, 0, -0.72),
                   scale=(1.35, 0.8, 0.58), mat=boot_m, parent=lp)

    # --- TORSO & WHITE COAT ---
    add_lathe("UpperTorso", [
        (0.18, -0.04), (0.20, 0.14), (0.23, 0.34), (0.22, 0.44), (0.11, 0.50)
    ], segs=14, loc=(0, 0, 0), mat=coat, parent=body)
    # Gothic shoulder mantle / shawl over white coat
    add_lathe("Mantle", [
        (0.36, 0.22), (0.31, 0.36), (0.22, 0.44), (0.12, 0.48)
    ], segs=14, loc=(0, 0, 0), mat=coat, parent=body)
    add_torus("MantleTrim", 0.355, 0.025, major_segs=18, minor_segs=6, loc=(0, 0, 0.22), mat=coat_trim, parent=body)
    add_torus("Collar", 0.14, 0.032, major_segs=14, minor_segs=6, loc=(0, 0, 0.47), mat=coat_trim, parent=body)
    # Dark gothic neck ribbon bow facing +X
    add_sphere("BowCenter", 0.045, loc=(0.15, 0, 0.44), mat=ribbon, parent=body)
    for sy in (-0.07, 0.07):
        add_sphere(f"BowWing_{sy}", 0.055, loc=(0.14, sy, 0.43), scale=(0.55, 1.2, 0.65), mat=ribbon, parent=body)

    # Leather apothecary belt + glowing mini vials
    add_torus("Belt", 0.205, 0.036, major_segs=18, minor_segs=6, loc=(0, 0, 0.05), mat=belt_m, parent=body)
    add_box("BeltBuckle", (0.04, 0.09, 0.08), loc=(0.21, 0, 0.05), bevel=0.01, mat=gold, parent=body)
    add_cyl("HipVial1", 0.032, 0.032, 0.13, segs=8, loc=(0.12, -0.21, -0.02), rot=(0.15, 0, 0), mat=vial_b, parent=body)
    add_cyl("HipVial2", 0.032, 0.032, 0.12, segs=8, loc=(0.03, -0.22, -0.03), rot=(0.15, 0, 0), mat=vial_a, parent=body)

    # Flaring layered gothic coat skirt + dark pleated underskirt
    coat_piv = make_empty("CoatPivot", (0, 0, 0.04), parent=body)
    add_lathe("CoatSkirt", [
        (0.42, -0.58), (0.34, -0.34), (0.24, -0.10), (0.19, 0.02)
    ], segs=16, mat=coat, cap_bottom=False, parent=coat_piv)
    add_torus("CoatHemTrim", 0.42, 0.026, major_segs=18, minor_segs=6, loc=(0, 0, -0.58), mat=coat_trim, parent=coat_piv)
    add_lathe("UnderSkirt", [
        (0.38, -0.66), (0.31, -0.44), (0.22, -0.15)
    ], segs=16, mat=skirt_dk, cap_bottom=False, parent=coat_piv)

    # Flowing white back cape (sways when running/dashing!)
    cape_piv = make_empty("CapePivot", (-0.18, 0, 0.42), parent=body)
    add_tube_along_points("CapeCenter", [
        (0, 0, 0), (-0.14, 0, -0.28), (-0.26, 0, -0.62), (-0.34, 0, -0.95)
    ], [0.16, 0.22, 0.28, 0.31], segs=8, mat=coat, parent=cape_piv)
    for sy in (-0.16, 0.16):
        add_tube_along_points(f"CapeWing_{sy}", [
            (0.02, sy * 0.7, -0.02), (-0.12, sy * 1.0, -0.34), (-0.26, sy * 1.25, -0.78)
        ], [0.09, 0.12, 0.14], segs=6, mat=coat, parent=cape_piv)

    # --- HEAD, FACE & FLOWING SILVER-WHITE HAIR ---
    head = make_empty("HeadPivot", (0.02, 0, 0.56), parent=body)
    add_cyl("Neck", 0.068, 0.072, 0.14, segs=10, loc=(0, 0, 0.0), mat=skin, parent=head)
    # Warm porcelain face sitting clearly forward (+X) so cheeks, bangs & eyes read cleanly!
    add_sphere("HeadBall", 0.285, u_segs=18, v_segs=14, loc=(0.06, 0, 0.25), scale=(1.02, 0.94, 0.96), mat=skin, parent=head)
    blush = make_mat("P_Blush", 0xfda4af, roughness=0.7)
    for sy in (-0.15, 0.15):
        add_sphere(f"Blush_{sy}", 0.042, u_segs=8, v_segs=6, loc=(0.28, sy, 0.19), scale=(0.4, 1.1, 0.6), mat=blush, parent=head)

    # Expressive large anime-gothic eyes (facing +X with gentle wrap so clearly visible in 3/4 view)
    eye_white = make_mat("P_EyeWhite", 0xffffff, roughness=0.15, emission_hex=0xf8fafc, emission_strength=0.35)
    for sy in (-0.105, 0.105):
        add_sphere(f"EyeIris_{sy}", 0.062, u_segs=10, v_segs=8, loc=(0.315, sy, 0.255),
                   scale=(0.42, 0.88, 1.18), mat=eye_m, parent=head)
        add_sphere(f"EyePupil_{sy}", 0.036, u_segs=8, v_segs=6, loc=(0.335, sy, 0.252),
                   scale=(0.32, 0.72, 0.92), mat=eye_pupil, parent=head)
        add_sphere(f"EyeSpec_{sy}", 0.016, u_segs=6, v_segs=6, loc=(0.342, sy - 0.015, 0.282),
                   mat=eye_white, parent=head)

    # Silver-white gothic hair crown shifted slightly back (-X) so the face peeks cleanly beneath bangs!
    add_sphere("HairCrown", 0.315, u_segs=18, v_segs=14, loc=(-0.045, 0, 0.295),
               scale=(1.04, 1.04, 1.02), mat=hair, parent=head)
    # Sculpted side locks & bangs framing the face
    for sy in (-1, 1):
        add_tube_along_points(f"SideLock_{sy}", [
            (0.06, sy * 0.24, 0.40), (0.11, sy * 0.27, 0.16), (0.08, sy * 0.24, -0.10)
        ], [0.09, 0.075, 0.038], segs=7, mat=hair, parent=head)
        add_tube_along_points(f"Bang_{sy}", [
            (0.06, sy * 0.12, 0.54), (0.24, sy * 0.11, 0.44), (0.31, sy * 0.10, 0.34)
        ], [0.075, 0.058, 0.024], segs=6, mat=hair, parent=head)
    add_tube_along_points("BangMid", [
        (0.08, 0.0, 0.55), (0.26, 0.0, 0.45), (0.33, 0.0, 0.35)
    ], [0.075, 0.058, 0.022], segs=6, mat=hair, parent=head)

    # Long flowing back hair (articulated so it whips back during dash!)
    hair_piv = make_empty("HairPivot", (-0.23, 0, 0.30), parent=head)
    for sy, dz in ((-0.16, -0.02), (0.0, 0.04), (0.16, -0.02)):
        add_tube_along_points(f"LongHair_{sy}", [
            (0.0, sy, dz), (-0.14, sy * 1.15, dz - 0.30),
            (-0.22, sy * 1.25, dz - 0.65), (-0.24, sy * 1.1, dz - 0.96)
        ], [0.14, 0.13, 0.10, 0.045], segs=7, mat=hair, parent=hair_piv)

    # Proper gothic headband arching OVER the crown of the head (YZ plane, NOT across the face!)
    hb_pts = []
    for i in range(13):
        a = (i / 12.0) * math.pi
        hb_pts.append((0.02 - math.sin(a) * 0.05, math.cos(a) * 0.315, 0.29 + math.sin(a) * 0.325))
    add_tube_along_points("HeadbandArc", hb_pts, 0.026, segs=6, mat=ribbon, parent=head)
    # Cute dark ribbon bow + pale white lily blossom perched on the crown!
    for sy in (-0.14, 0.14):
        add_sphere(f"HeadRibbon_{sy}", 0.075, loc=(-0.03, sy, 0.61), scale=(0.55, 1.25, 0.55), mat=ribbon, parent=head)
    add_sphere("HeadRibbonKnot", 0.045, loc=(-0.02, 0, 0.61), mat=ribbon, parent=head)
    for p in range(5):
        pa = (p / 5) * math.tau
        add_sphere(f"HairLily_{p}", 0.052, loc=(0.04 + math.cos(pa) * 0.045, -0.25, 0.48 + math.sin(pa) * 0.045),
                   scale=(1.1, 0.45, 0.5), mat=lily_w, parent=head)

    # --- ARMS & GLOWING APOTHECARY LANTERN ---
    # Back arm (ArmL, +Y side)
    arm_l = make_empty("ArmLPivot", (0.02, 0.25, 0.36), parent=body)
    add_cyl("ArmL_Sleeve", 0.068, 0.088, 0.38, segs=8, loc=(0.04, 0.04, -0.18), rot=(0.2, -0.2, 0), mat=coat, parent=arm_l)
    add_sphere("ArmL_Hand", 0.055, loc=(0.08, 0.08, -0.38), mat=skin, parent=arm_l)

    # Forward lantern-bearing arm (ArmR, -Y camera-facing side)
    arm_r = make_empty("ArmRPivot", (0.04, -0.25, 0.36), parent=body)
    add_cyl("ArmR_Sleeve", 0.068, 0.09, 0.38, segs=8, loc=(0.14, -0.04, -0.14), rot=(-0.15, -0.82, 0), mat=coat, parent=arm_r)
    add_sphere("ArmR_Hand", 0.055, loc=(0.30, -0.06, -0.26), mat=skin, parent=arm_r)

    # Suspended glowing apothecary lantern held in hand!
    lant = make_empty("LanternPivot", (0.34, -0.06, -0.26), parent=arm_r)
    add_cyl("LantChain", 0.012, 0.012, 0.16, segs=5, loc=(0, 0, -0.08), mat=iron, parent=lant)
    add_cyl("LantCap", 0.14, 0.025, 0.13, segs=6, loc=(0, 0, -0.18), mat=iron, smooth=False, parent=lant)
    add_cyl("LantGlass", 0.10, 0.08, 0.24, segs=6, loc=(0, 0, -0.34), mat=lant_glow, smooth=False, parent=lant)
    add_cyl("LantBot", 0.11, 0.045, 0.08, segs=6, loc=(0, 0, -0.48), mat=gold, smooth=False, parent=lant)
    for k in range(6):
        a = (k / 6) * math.tau
        add_cyl(f"LantBar_{k}", 0.01, 0.01, 0.26, segs=4,
                loc=(math.cos(a) * 0.11, math.sin(a) * 0.11, -0.34), mat=iron, parent=lant)

    export_glb(os.path.join(OUT_CHARS, "player.glb"))


# =============================================================================
# 2. ALL 15 ETHEREAL ANTIBIOTIC SPIRITS (Ender Lilies spectral guardians!)
# =============================================================================

SPIRIT_SPECS = [
    ("spirit_cefazolin",  0xe0f2fe, 0x7dd3fc, "knight_sword",   "Silver Greatsword Knight"),
    ("spirit_augmentin",  0x6ee7b7, 0xfde047, "aegis_knight",   "Twin-Aegis Shield Knight"),
    ("spirit_azithro",    0x67e8f9, 0xe0f2fe, "star_archer",    "Stardust Spectral Archer"),
    ("spirit_doxy",       0xfcd34d, 0x84cc16, "amber_hunter",   "Amber Gothic Hunter"),
    ("spirit_ceftri",     0xa5b4fc, 0xffffff, "rail_lancer",    "Celestial Rail Lancer"),
    ("spirit_levo",       0x34d399, 0xa7f3d0, "gale_assassin",  "Gale Twin-Blade Assassin"),
    ("spirit_metro",      0xc084fc, 0xe879f9, "lantern_sage",   "Violet Lantern Sage"),
    ("spirit_vanco",      0xfbbf24, 0xfef08a, "hammer_colossus","Golden Warhammer Colossus"),
    ("spirit_cefepime",   0x60a5fa, 0xbae6fd, "drill_lancer",   "Azure Drill Lancer"),
    ("spirit_tazocin",    0x93c5fd, 0xffffff, "wing_dancer",    "Silver-Winged Blade Dancer"),
    ("spirit_mero",       0xfef08a, 0xffffff, "seraph",         "Platinum Judgment Seraph"),
    ("spirit_dapto",      0xfb923c, 0xfef08a, "whip_arbiter",   "Thunder Whip Arbiter"),
    ("spirit_linezolid",  0xfda4af, 0xf43f5e, "crimson_mage",   "Crimson Starfire Mage"),
    ("spirit_colistin",   0xd8b4fe, 0x7e22ce, "thorn_witch",    "Forbidden Black-Thorn Witch"),
    ("spirit_fluco",      0x5eead4, 0xfef08a, "chalice_nun",    "Emerald Chalice Nun"),
]


def build_spirit_base_silhouette(primary_hex, accent_hex, archetype):
    """Build an Ender Lilies ethereal spectral warrior silhouette (~2.5m tall, floating)."""
    body_mat = make_mat("SpBody", 0x1e293b, roughness=0.45, metallic=0.35,
                        emission_hex=primary_hex, emission_strength=0.65, alpha=0.88)
    cloak_mat = make_mat("SpCloak", primary_hex, roughness=0.4, metallic=0.15,
                         emission_hex=primary_hex, emission_strength=1.25, alpha=0.72, double_sided=True)
    glow_mat = make_mat("SpGlow", accent_hex, roughness=0.15, metallic=0.5,
                        emission_hex=accent_hex, emission_strength=3.6)
    armor_mat = make_mat("SpArmor", 0xcbd5e1, roughness=0.28, metallic=0.82,
                         emission_hex=primary_hex, emission_strength=0.85)

    bulky = archetype in ("hammer_colossus", "aegis_knight")
    w_sc = 1.32 if bulky else 1.0

    # Tapered spectral floating cloak-tail (no feet — ethereal Ender Lilies spirit!)
    add_lathe("SpectralTail", [
        (0.05, 0.0), (0.28 * w_sc, 0.45), (0.48 * w_sc, 0.95),
        (0.36 * w_sc, 1.45), (0.32 * w_sc, 1.75)
    ], segs=12, mat=cloak_mat)
    # Torso cuirass / robe
    add_sphere("Torso", 0.34 * w_sc, u_segs=12, v_segs=10, loc=(0, 0, 1.55),
               scale=(0.85, 1.0, 1.2), mat=body_mat)
    # Flowing shoulder pauldrons or spectral shawl
    for sy in (-1, 1):
        add_sphere(f"Pauldron_{sy}", 0.22 * w_sc, u_segs=10, v_segs=8,
                   loc=(0.0, sy * 0.38 * w_sc, 1.82), scale=(1.1, 0.9, 0.8), mat=armor_mat)
        # Trailing spectral cloak ribbons
        add_tube_along_points(f"Ribbon_{sy}", [
            (-0.1, sy * 0.28, 1.75), (-0.55, sy * 0.42, 1.35), (-1.05, sy * 0.35, 0.85)
        ], [0.12, 0.10, 0.03], segs=6, mat=cloak_mat)

    # Head / Helm + glowing eyes
    add_sphere("Head", 0.26, u_segs=12, v_segs=10, loc=(0.05, 0, 2.15), mat=body_mat)
    for sy in (-0.09, 0.09):
        add_sphere(f"Eye_{sy}", 0.042, loc=(0.27, sy, 2.16), mat=glow_mat)

    # Archetype-specific headgear, wings, and signature 3D weapon held forward (+X)!
    if archetype == "knight_sword":
        # Winged knight helm + ornate greatsword
        for sy in (-1, 1):
            add_blade(f"HelmWing_{sy}", 0.55, 0.18, 0.04, 0.2,
                      loc=(-0.05, sy * 0.24, 2.22), rot=(sy * 0.35, -0.7, 0), mat=glow_mat)
        add_blade("Greatsword", 2.35, 0.34, 0.08, 0.45, loc=(0.65, -0.25, 1.35), rot=(0, 1.15, 0), mat=glow_mat)
        add_box("Crossguard", (0.14, 0.72, 0.14), loc=(0.55, -0.25, 1.38), rot=(0, 1.15, 0), mat=armor_mat)

    elif archetype == "aegis_knight":
        # Crowned helm + Hexagonal emerald-gold Aegis Shield + Sword
        add_torus("HelmCrest", 0.28, 0.045, major_segs=14, minor_segs=5, loc=(0.04, 0, 2.38), mat=glow_mat)
        add_cyl("AegisShield", 0.78, 0.78, 0.12, segs=6, loc=(0.75, -0.32, 1.48), rot=(0, math.pi / 2, 0), mat=cloak_mat, smooth=False)
        add_torus("AegisRim", 0.80, 0.065, major_segs=6, minor_segs=6, loc=(0.75, -0.32, 1.48), rot=(0, math.pi / 2, 0), mat=glow_mat)
        add_blade("TwinSword", 1.75, 0.22, 0.06, 0.35, loc=(0.45, 0.36, 1.5), rot=(0, 1.35, 0), mat=armor_mat)

    elif archetype == "star_archer":
        # Hooded spectral archer + celestial crescent bow
        add_cyl("Hood", 0.34, 0.08, 0.45, segs=10, loc=(-0.05, 0, 2.32), rot=(0, -0.45, 0), mat=cloak_mat)
        add_torus("StarBow", 0.95, 0.055, major_segs=18, minor_segs=6, arc=math.pi * 1.15,
                  loc=(0.45, -0.15, 1.65), rot=(math.pi / 2, 0, -math.pi * 0.58), mat=glow_mat)
        add_blade("StarArrow", 1.45, 0.14, 0.04, 0.3, loc=(0.25, -0.15, 1.65), rot=(0, math.pi / 2, 0), mat=armor_mat)

    elif archetype == "amber_hunter":
        # Wide-brimmed Bloodborne/Ender-Lilies gothic hunter hat + sniper crossbow
        add_cyl("HatBrim", 0.65, 0.65, 0.05, segs=14, loc=(0.02, 0, 2.34), rot=(0, -0.18, 0), mat=body_mat)
        add_cyl("HatCone", 0.28, 0.04, 0.48, segs=10, loc=(-0.02, 0, 2.58), rot=(0, -0.22, 0), mat=body_mat)
        add_box("CrossbowStock", (1.45, 0.12, 0.14), loc=(0.75, -0.2, 1.62), mat=armor_mat)
        add_torus("CrossbowLimb", 0.65, 0.045, major_segs=12, minor_segs=5, arc=math.pi,
                  loc=(1.2, -0.2, 1.62), rot=(0, 0, -math.pi / 2), mat=glow_mat)

    elif archetype == "rail_lancer":
        # Radiant halo crown + huge gothic rail-lance with triple accelerator rings
        add_torus("PaladinHalo", 0.55, 0.04, major_segs=20, minor_segs=6,
                  loc=(-0.18, 0, 2.22), rot=(0, math.pi / 2, 0), mat=glow_mat)
        add_cyl("LanceShaft", 0.075, 0.03, 3.0, segs=10, loc=(1.1, -0.22, 1.55), rot=(0, math.pi / 2, 0), mat=armor_mat)
        for rx in (0.4, 1.0, 1.6):
            add_torus(f"LanceRing_{rx}", 0.26, 0.035, major_segs=14, minor_segs=5,
                      loc=(rx, -0.22, 1.55), rot=(0, math.pi / 2, 0), mat=glow_mat)

    elif archetype == "gale_assassin":
        # Flowing wind-scarf + twin curved emerald scimitars
        add_tube_along_points("WindScarf", [
            (0.05, 0, 1.95), (-0.45, 0.1, 2.15), (-1.15, -0.1, 1.95), (-1.75, 0.05, 2.1)
        ], [0.14, 0.16, 0.12, 0.04], segs=6, mat=glow_mat)
        for sy, tilt in ((-0.35, 1.2), (0.35, 1.7)):
            add_blade(f"Dagger_{sy}", 1.55, 0.22, 0.05, 0.4, loc=(0.45, sy, 1.45), rot=(0, tilt, 0), mat=glow_mat)

    elif archetype == "lantern_sage":
        # Tall gothic bishop hood + violet purifying lantern staff
        add_cyl("SageHood", 0.35, 0.06, 0.62, segs=10, loc=(-0.06, 0, 2.42), rot=(0, -0.3, 0), mat=cloak_mat)
        add_cyl("Staff", 0.05, 0.04, 2.6, segs=8, loc=(0.65, -0.2, 1.45), rot=(0, 0.18, 0), mat=armor_mat)
        add_cyl("Thurible", 0.24, 0.18, 0.45, segs=6, loc=(0.95, -0.2, 2.55), mat=glow_mat, smooth=False)
        add_torus("SageHalo", 0.48, 0.035, major_segs=18, minor_segs=5,
                  loc=(0.95, -0.2, 2.55), rot=(math.pi / 2, 0, 0), mat=glow_mat)

    elif archetype == "hammer_colossus":
        # Horned heavy colossus + colossal gothic warhammer
        for sy in (-1, 1):
            add_tube_along_points(f"Horn_{sy}", [
                (0.05, sy * 0.22, 2.28), (0.12, sy * 0.44, 2.52), (0.28, sy * 0.36, 2.82)
            ], [0.09, 0.065, 0.02], segs=6, mat=glow_mat)
        add_cyl("HammerHaft", 0.08, 0.07, 2.5, segs=8, loc=(0.65, -0.25, 1.45), rot=(0, 0.55, 0), mat=armor_mat)
        add_box("HammerHead", (0.72, 1.25, 0.72), loc=(1.25, -0.25, 2.35), rot=(0, 0.55, 0), bevel=0.08, mat=glow_mat)

    elif archetype == "drill_lancer":
        # Visored knight + spiral azure drill-lance
        add_blade("VisorCrest", 0.65, 0.2, 0.04, 0.2, loc=(-0.1, 0, 2.35), rot=(0, -1.1, 0), mat=glow_mat)
        add_cyl("DrillCone", 0.42, 0.02, 2.55, segs=12, loc=(1.25, -0.18, 1.55), rot=(0, math.pi / 2, 0), mat=glow_mat)
        for rx, rr in ((0.35, 0.45), (0.95, 0.34), (1.55, 0.22)):
            add_torus(f"DrillSpiral_{rx}", rr, 0.05, major_segs=14, minor_segs=5,
                      loc=(rx, -0.18, 1.55), rot=(0, math.pi / 2, 0), mat=armor_mat)

    elif archetype == "wing_dancer":
        # Twin feathered silver wings + twin rapiers
        for sy in (-1, 1):
            for f in range(4):
                add_blade(f"WingF_{sy}_{f}", 1.35 - f * 0.16, 0.22, 0.03, 0.3,
                          loc=(-0.22, sy * (0.28 + f * 0.18), 1.95 - f * 0.15),
                          rot=(sy * (0.35 + f * 0.15), -0.95 - f * 0.15, 0), mat=glow_mat)
            add_blade(f"Rapier_{sy}", 1.85, 0.12, 0.04, 0.35, loc=(0.5, sy * 0.38, 1.5), rot=(0, 1.35, 0), mat=armor_mat)

    elif archetype == "seraph":
        # 6 majestic platinum seraph wings + triple halo crown + holy judgment greatsword
        add_torus("SeraphHalo1", 0.72, 0.045, major_segs=24, minor_segs=6, loc=(-0.15, 0, 2.28), rot=(0, math.pi / 2, 0), mat=glow_mat)
        add_torus("SeraphHalo2", 0.98, 0.03, major_segs=24, minor_segs=6, loc=(-0.2, 0, 2.28), rot=(0, math.pi / 2, 0), mat=armor_mat)
        for sy in (-1, 1):
            for tier, (tz, tl, pitch) in enumerate([(2.15, 1.85, -0.65), (1.72, 1.55, -1.05), (1.30, 1.25, -1.45)]):
                add_blade(f"SeraphWing_{sy}_{tier}", tl, 0.36, 0.04, 0.4,
                          loc=(-0.2, sy * 0.34, tz), rot=(sy * 0.45, pitch, 0), mat=glow_mat)
        add_blade("JudgmentBlade", 2.85, 0.38, 0.09, 0.55, loc=(0.65, 0, 1.45), rot=(0, math.pi, 0), mat=glow_mat)

    elif archetype == "whip_arbiter":
        # Masked lightning arbiter + crackling segmented whip arc
        add_torus("ThunderCrown", 0.38, 0.04, major_segs=6, minor_segs=5, loc=(0.04, 0, 2.42), mat=glow_mat)
        whip_pts = [(0.45, -0.25, 1.55), (1.05, -0.1, 1.85), (1.55, -0.3, 1.35), (2.15, -0.15, 1.65)]
        add_tube_along_points("ThunderWhip", whip_pts, [0.06, 0.05, 0.045, 0.025], segs=6, mat=glow_mat)

    elif archetype == "crimson_mage":
        # Pointed witch/mage hood + floating crimson hexagram astrolabe
        add_cyl("MageHat", 0.42, 0.03, 0.72, segs=10, loc=(-0.05, 0, 2.55), rot=(0, -0.35, 0), mat=cloak_mat)
        add_torus("Astrolabe1", 0.62, 0.04, major_segs=18, minor_segs=5, loc=(0.85, -0.2, 1.85), rot=(0.4, 0.8, 0), mat=glow_mat)
        add_ico("StarCore", 0.25, subdiv=1, loc=(0.85, -0.2, 1.85), mat=glow_mat)

    elif archetype == "thorn_witch":
        # Horned dark gothic veil + twisted abyss thorn staff
        for sy in (-1, 1):
            add_tube_along_points(f"WitchHorn_{sy}", [
                (0.0, sy * 0.2, 2.3), (-0.1, sy * 0.42, 2.65), (-0.25, sy * 0.35, 2.92)
            ], [0.07, 0.045, 0.015], segs=6, mat=body_mat)
        add_tube_along_points("ThornStaff", [
            (0.55, -0.2, 0.4), (0.68, -0.15, 1.4), (0.58, -0.25, 2.2), (0.85, -0.2, 2.75)
        ], [0.06, 0.055, 0.06, 0.03], segs=7, mat=body_mat)
        add_ico("AbyssOrb", 0.24, subdiv=1, loc=(0.82, -0.2, 2.62), mat=glow_mat)

    elif archetype == "chalice_nun":
        # Gothic nun wimple veil + radiant emerald holy chalice
        add_lathe("NunVeil", [(0.42, 1.75), (0.36, 2.15), (0.28, 2.48), (0.14, 2.6)], segs=12, loc=(-0.08, 0, 0), mat=cloak_mat)
        add_torus("NunHalo", 0.46, 0.035, major_segs=20, minor_segs=5, loc=(-0.12, 0, 2.22), rot=(0, math.pi / 2, 0), mat=glow_mat)
        add_lathe("Chalice", [
            (0.18, 0.0), (0.06, 0.14), (0.05, 0.32), (0.24, 0.52), (0.28, 0.72), (0.22, 0.74)
        ], segs=12, loc=(0.68, -0.15, 1.38), mat=glow_mat)


def build_all_spirits():
    for key, p_hex, a_hex, arch, _title in SPIRIT_SPECS:
        reset_scene()
        build_spirit_base_silhouette(p_hex, a_hex, arch)
        export_glb(os.path.join(OUT_SPIRITS, f"{key}.glb"))


# =============================================================================
# 3. STANDALONE 3D WEAPON & RELIC VFX MESHES (models/vfx/*.glb)
# =============================================================================

def build_vfx_weapons():
    # 1) Cefazolin Silver Moonlit Greatsword
    reset_scene()
    steel = make_mat("VfxSteel", 0xe0f2fe, roughness=0.2, metallic=0.88, emission_hex=0x7dd3fc, emission_strength=1.8)
    gold = make_mat("VfxGold", 0xd4a94e, roughness=0.25, metallic=0.9)
    add_blade("Blade", 2.8, 0.38, 0.08, 0.55, loc=(0, 0, 0.45), mat=steel)
    add_box("Guard", (0.88, 0.16, 0.14), loc=(0, 0, 0.42), bevel=0.03, mat=gold)
    add_cyl("Grip", 0.055, 0.055, 0.45, segs=8, loc=(0, 0, 0.18), mat=gold)
    add_ico("Pommel", 0.11, subdiv=0, loc=(0, 0, -0.06), mat=steel)
    export_glb(os.path.join(OUT_VFX, "vfx_greatsword.glb"))

    # 2) Augmentin Hexagonal Aegis Shield (facing +X)
    reset_scene()
    em = make_mat("VfxEm", 0x34d399, roughness=0.2, metallic=0.45, emission_hex=0x10b981, emission_strength=2.2, alpha=0.86)
    gd = make_mat("VfxAu", 0xfde047, roughness=0.25, metallic=0.88, emission_hex=0xfbbf24, emission_strength=2.4)
    add_cyl("HexBody", 1.15, 1.05, 0.14, segs=6, rot=(0, math.pi / 2, 0), mat=em, smooth=False)
    add_torus("HexRim", 1.16, 0.09, major_segs=6, minor_segs=6, rot=(0, math.pi / 2, 0), mat=gd)
    add_ico("HexBoss", 0.32, subdiv=0, loc=(0.1, 0, 0), mat=gd)
    export_glb(os.path.join(OUT_VFX, "vfx_aegis_shield.glb"))

    # 3) Vancomycin Colossal Gothic Cathedral Warhammer (head at bottom/top, shaft vertical)
    reset_scene()
    gd = make_mat("VfxVanGold", 0xfbbf24, roughness=0.25, metallic=0.86, emission_hex=0xf59e0b, emission_strength=2.0)
    ir = make_mat("VfxVanIron", 0x334155, roughness=0.35, metallic=0.88)
    cr = make_mat("VfxVanCore", 0xfef08a, roughness=0.12, emission_hex=0xfde047, emission_strength=4.0)
    add_cyl("Haft", 0.11, 0.09, 3.6, segs=10, loc=(0, 0, 1.8), mat=ir)
    add_box("HeadMain", (1.65, 1.05, 1.05), loc=(0, 0, 0.35), bevel=0.1, mat=gd)
    for sx in (-0.9, 0.9):
        add_cyl(f"Face_{sx}", 0.56, 0.42, 0.22, segs=8, loc=(sx, 0, 0.35), rot=(0, math.pi / 2, 0), mat=cr, smooth=False)
    add_cyl("CrownSpike", 0.32, 0.03, 0.85, segs=6, loc=(0, 0, -0.55), rot=(math.pi, 0, 0), mat=cr, smooth=False)
    export_glb(os.path.join(OUT_VFX, "vfx_warhammer.glb"))

    # 4) Ceftriaxone Celestial Rail-Lance (pointing +X)
    reset_scene()
    ln = make_mat("VfxRail", 0xa5b4fc, roughness=0.18, metallic=0.6, emission_hex=0x818cf8, emission_strength=2.8)
    wh = make_mat("VfxWhite", 0xffffff, roughness=0.1, emission_hex=0xe0e7ff, emission_strength=4.2)
    add_blade("LanceTip", 4.6, 0.52, 0.24, 1.4, loc=(-2.2, 0, 0), rot=(0, math.pi / 2, 0), mat=ln)
    for rx, rr in ((-1.0, 0.52), (0.0, 0.42), (1.0, 0.32)):
        add_torus(f"Halo_{rx}", rr, 0.055, major_segs=18, minor_segs=6, loc=(rx, 0, 0), rot=(0, math.pi / 2, 0), mat=wh)
    export_glb(os.path.join(OUT_VFX, "vfx_rail_lance.glb"))

    # 5) Cefepime Azure Spiral Drill-Lance (pointing +X)
    reset_scene()
    az = make_mat("VfxAz", 0x60a5fa, roughness=0.18, metallic=0.7, emission_hex=0x38bdf8, emission_strength=2.8)
    ic = make_mat("VfxIce", 0xe0f2fe, roughness=0.12, emission_hex=0xbae6fd, emission_strength=3.8)
    add_cyl("DrillBody", 0.58, 0.02, 3.6, segs=12, rot=(0, math.pi / 2, 0), mat=az)
    pts = []
    for i in range(28):
        t = i / 27.0
        x = -1.65 + t * 3.2
        r = (1.0 - t * 0.92) * 0.64
        ang = t * math.tau * 3.5
        pts.append((x, math.cos(ang) * r, math.sin(ang) * r))
    add_tube_along_points("HelixEdge", pts, 0.075, segs=6, mat=ic)
    export_glb(os.path.join(OUT_VFX, "vfx_drill_lance.glb"))

    # 6) Meropenem Colossal Platinum Judgment Greatsword (pointing downward -Z for sky drop!)
    reset_scene()
    pl = make_mat("VfxPlat", 0xfef9c3, roughness=0.15, metallic=0.85, emission_hex=0xfef08a, emission_strength=3.6)
    gd = make_mat("VfxSeraphGold", 0xfbbf24, roughness=0.22, metallic=0.9, emission_hex=0xfde047, emission_strength=2.4)
    add_blade("HolyBlade", 4.6, 0.65, 0.14, 0.95, loc=(0, 0, 4.6), rot=(math.pi, 0, 0), mat=pl)
    for sy in (-1, 1):
        add_blade(f"GuardWing_{sy}", 1.35, 0.34, 0.06, 0.35, loc=(0, sy * 0.25, 4.55), rot=(sy * 0.9, 0, 0), mat=gd)
    add_cyl("HolyGrip", 0.10, 0.10, 0.9, segs=8, loc=(0, 0, 5.05), mat=gd)
    add_torus("HolyHalo", 0.95, 0.06, major_segs=24, minor_segs=6, loc=(0, 0, 5.2), rot=(math.pi / 2, 0, 0), mat=pl)
    export_glb(os.path.join(OUT_VFX, "vfx_seraph_sword.glb"))

    # 7) Colistin Twisted Obsidian-Violet Abyss Thorn Cluster (erupting upward +Z)
    reset_scene()
    obs = make_mat("VfxObs", 0x2e1065, roughness=0.32, metallic=0.55, emission_hex=0x7e22ce, emission_strength=1.4)
    vio = make_mat("VfxVio", 0xd8b4fe, roughness=0.2, emission_hex=0xc084fc, emission_strength=3.2)
    pts_main = [(0, 0, 0), (0.14, 0.06, 1.2), (-0.1, -0.05, 2.5), (0.06, 0.02, 3.8), (0, 0, 4.6)]
    add_tube_along_points("MainThorn", pts_main, [0.55, 0.42, 0.28, 0.14, 0.015], segs=7, mat=obs)
    for i, (dx, dy, h, rx, ry) in enumerate([(-0.48, 0.1, 2.6, 0.1, -0.45), (0.48, -0.1, 2.8, -0.1, 0.42), (0.05, -0.35, 2.1, -0.38, 0.1)]):
        add_cyl(f"SideThorn_{i}", 0.24, 0.015, h, segs=5, loc=(dx, dy, h * 0.46), rot=(rx, ry, 0), mat=vio, smooth=False)
    export_glb(os.path.join(OUT_VFX, "vfx_abyss_thorn.glb"))

    # 8) Fluconazole Sculpted Emerald Holy Chalice
    reset_scene()
    gd = make_mat("VfxChGold", 0xfde047, roughness=0.22, metallic=0.9, emission_hex=0xfbbf24, emission_strength=1.8)
    em = make_mat("VfxChEm", 0x5eead4, roughness=0.12, emission_hex=0x2dd4bf, emission_strength=3.8)
    add_lathe("ChaliceCup", [
        (0.45, 0.0), (0.38, 0.12), (0.14, 0.34), (0.12, 0.72),
        (0.24, 0.92), (0.58, 1.28), (0.64, 1.62), (0.52, 1.66)
    ], segs=16, mat=gd)
    add_sphere("HolyDew", 0.48, u_segs=14, v_segs=10, loc=(0, 0, 1.48), scale=(1, 1, 0.45), mat=em)
    add_torus("ChaliceHalo", 0.85, 0.045, major_segs=24, minor_segs=6, loc=(0, 0, 1.55), mat=em)
    export_glb(os.path.join(OUT_VFX, "vfx_emerald_chalice.glb"))

    # 9) Generic Sculpted Projectile Arrow / Feather / Star Meteor
    reset_scene()
    ar = make_mat("VfxArrow", 0x67e8f9, roughness=0.15, metallic=0.6, emission_hex=0x38bdf8, emission_strength=3.4)
    add_blade("ArrowHead", 1.5, 0.24, 0.08, 0.45, loc=(-0.7, 0, 0), rot=(0, math.pi / 2, 0), mat=ar)
    add_torus("ArrowRing", 0.22, 0.035, major_segs=12, minor_segs=5, loc=(-0.3, 0, 0), rot=(0, math.pi / 2, 0), mat=ar)
    export_glb(os.path.join(OUT_VFX, "vfx_star_arrow.glb"))

    reset_scene()
    st = make_mat("VfxStar", 0xf43f5e, roughness=0.15, metallic=0.4, emission_hex=0xfb7185, emission_strength=3.8)
    gl = make_mat("VfxStarIn", 0xfef08a, roughness=0.1, emission_hex=0xfde047, emission_strength=4.5)
    add_ico("StarCore", 0.48, subdiv=1, mat=gl, smooth=False)
    for axis in ((0, 0, 0), (math.pi / 2, 0, 0), (0, math.pi / 2, 0)):
        add_cyl(f"Spike_{axis}", 0.16, 0.01, 1.45, segs=5, rot=axis, mat=st, smooth=False)
    export_glb(os.path.join(OUT_VFX, "vfx_crimson_star.glb"))


if __name__ == "__main__":
    print("=== Generating 3D Protagonist ===")
    build_player()
    print("=== Generating 15 Antibiotic Spirits ===")
    build_all_spirits()
    print("=== Generating 3D Attack Weapon & Relic VFX ===")
    build_vfx_weapons()
    print("=== DONE: Player, Spirits & VFX Weapons ===")
