"""Shared Blender 4.0 geometry, PBR material, and glTF export helpers
for Requiem of the White Coat (Ender Lilies HD-2D aesthetic).

Coordinate convention (Blender -> Three.js with export_yup=True):
  Blender +X -> Three.js +X (Right)
  Blender +Z -> Three.js +Y (Up; base at Z=0)
  Blender -Y -> Three.js +Z (Front / toward camera)
"""
import os
import math
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    if scene.world is None:
        scene.world = bpy.data.worlds.new("World")


def hex_to_linear(hex_int):
    r = ((hex_int >> 16) & 0xFF) / 255.0
    g = ((hex_int >> 8) & 0xFF) / 255.0
    b = (hex_int & 0xFF) / 255.0
    def to_lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (to_lin(r), to_lin(g), to_lin(b), 1.0)


def make_mat(name, color_hex, roughness=0.75, metallic=0.0,
             emission_hex=None, emission_strength=0.0,
             alpha=1.0, double_sided=False):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_linear(color_hex)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission_hex is not None and emission_strength > 0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = hex_to_linear(emission_hex)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = hex_to_linear(emission_hex)
    if alpha < 0.999:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = 'BLEND'
    mat.use_backface_culling = not double_sided
    return mat


def create_mesh_obj(name, bm, mat=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1),
                    smooth=True, parent=None):
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot, 'XYZ')
    obj.scale = Vector(scale)
    if mat is not None:
        obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return obj


def add_box(name, size=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.0,
            mat=None, smooth=False, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2,
                        affect='EDGES', clamp_overlap=True)
    return create_mesh_obj(name, bm, mat=mat, loc=loc, rot=rot, smooth=smooth, parent=parent)


def add_cyl(name, r1=0.5, r2=0.5, depth=1.0, segs=12, loc=(0, 0, 0), rot=(0, 0, 0),
            mat=None, smooth=True, cap_ends=True, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=cap_ends, cap_tris=False, segments=segs,
                          radius1=r1, radius2=r2, depth=depth)
    return create_mesh_obj(name, bm, mat=mat, loc=loc, rot=rot, smooth=smooth, parent=parent)


def add_sphere(name, radius=0.5, u_segs=14, v_segs=10, loc=(0, 0, 0), rot=(0, 0, 0),
               scale=(1, 1, 1), mat=None, smooth=True, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=u_segs, v_segments=v_segs, radius=radius)
    return create_mesh_obj(name, bm, mat=mat, loc=loc, rot=rot, scale=scale,
                           smooth=smooth, parent=parent)


def add_ico(name, radius=0.5, subdiv=1, loc=(0, 0, 0), rot=(0, 0, 0),
            scale=(1, 1, 1), mat=None, smooth=False, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=radius)
    return create_mesh_obj(name, bm, mat=mat, loc=loc, rot=rot, scale=scale,
                           smooth=smooth, parent=parent)


def add_torus(name, major_r=1.0, minor_r=0.1, major_segs=24, minor_segs=8,
              arc=math.tau, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, smooth=True, parent=None):
    bm = bmesh.new()
    closed = abs(arc - math.tau) < 1e-4
    n_u = major_segs if closed else major_segs + 1
    rings = []
    for i in range(n_u):
        u = (i / major_segs) * arc
        cu, su = math.cos(u), math.sin(u)
        ring = []
        for j in range(minor_segs):
            v = (j / minor_segs) * math.tau
            cv, sv = math.cos(v), math.sin(v)
            r = major_r + minor_r * cv
            x = r * cu
            y = r * su
            z = minor_r * sv
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
    seg_count = major_segs if closed else major_segs
    for i in range(seg_count):
        r0 = rings[i]
        r1 = rings[(i + 1) % n_u]
        for j in range(minor_segs):
            jn = (j + 1) % minor_segs
            bm.faces.new((r0[j], r1[j], r1[jn], r0[jn]))
    if not closed:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    return create_mesh_obj(name, bm, mat=mat, loc=loc, rot=rot, smooth=smooth, parent=parent)


def add_tube_along_points(name, points, radii, segs=8, closed_ends=True,
                          mat=None, smooth=True, parent=None):
    """Sweep a circular cross-section along 3D points (x, y, z)."""
    bm = bmesh.new()
    pts = [Vector(p) for p in points]
    n = len(pts)
    if isinstance(radii, (int, float)):
        rads = [float(radii)] * n
    else:
        rads = list(radii)
    rings = []
    prev_n = None
    for i, p in enumerate(pts):
        if i == 0:
            t = (pts[1] - pts[0]).normalized()
        elif i == n - 1:
            t = (pts[-1] - pts[-2]).normalized()
        else:
            t = (pts[i + 1] - pts[i - 1]).normalized()
        if t.length < 1e-6:
            t = Vector((0, 0, 1))
        if prev_n is None:
            ref = Vector((0, 1, 0)) if abs(t.y) < 0.9 else Vector((1, 0, 0))
            nrm = t.cross(ref).normalized()
        else:
            nrm = (prev_n - t * prev_n.dot(t))
            if nrm.length < 1e-5:
                ref = Vector((0, 1, 0)) if abs(t.y) < 0.9 else Vector((1, 0, 0))
                nrm = t.cross(ref)
            nrm.normalize()
        prev_n = nrm
        binrm = t.cross(nrm).normalized()
        r = rads[i]
        ring = []
        for j in range(segs):
            ang = (j / segs) * math.tau
            offset = (nrm * math.cos(ang) + binrm * math.sin(ang)) * r
            ring.append(bm.verts.new(p + offset))
        rings.append(ring)
    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(segs):
            jn = (j + 1) % segs
            bm.faces.new((r0[j], r1[j], r1[jn], r0[jn]))
    if closed_ends:
        if rads[0] > 1e-4:
            bm.faces.new(list(reversed(rings[0])))
        if rads[-1] > 1e-4:
            bm.faces.new(rings[-1])
    return create_mesh_obj(name, bm, mat=mat, smooth=smooth, parent=parent)


def add_lathe(name, profile_rz, segs=16, loc=(0, 0, 0), rot=(0, 0, 0),
              mat=None, smooth=True, cap_bottom=True, cap_top=True, parent=None):
    """Revolve a list of (radius, z) pairs around Z axis."""
    bm = bmesh.new()
    rings = []
    for r, z in profile_rz:
        ring = []
        rr = max(0.001, r)
        for j in range(segs):
            ang = (j / segs) * math.tau
            ring.append(bm.verts.new((rr * math.cos(ang), rr * math.sin(ang), z)))
        rings.append(ring)
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(segs):
            jn = (j + 1) % segs
            bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
    if cap_bottom and profile_rz[0][0] > 0.002:
        bm.faces.new(list(reversed(rings[0])))
    if cap_top and profile_rz[-1][0] > 0.002:
        bm.faces.new(rings[-1])
    return create_mesh_obj(name, bm, mat=mat, loc=loc, rot=rot, smooth=smooth, parent=parent)


def add_blade(name, length=2.4, width=0.22, thickness=0.06, tip_len=0.45,
              loc=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None):
    """Diamond cross-section gothic sword/lance blade pointing along +Z from Z=0."""
    bm = bmesh.new()
    hw, ht = width * 0.5, thickness * 0.5
    body = length - tip_len
    r0 = [bm.verts.new((hw, 0, 0)), bm.verts.new((0, ht, 0)),
          bm.verts.new((-hw, 0, 0)), bm.verts.new((0, -ht, 0))]
    r1 = [bm.verts.new((hw * 0.85, 0, body)), bm.verts.new((0, ht * 0.85, body)),
          bm.verts.new((-hw * 0.85, 0, body)), bm.verts.new((0, -ht * 0.85, body))]
    tip = bm.verts.new((0, 0, length))
    bm.faces.new(list(reversed(r0)))
    for i in range(4):
        inext = (i + 1) % 4
        bm.faces.new((r0[i], r0[inext], r1[inext], r1[i]))
        bm.faces.new((r1[i], r1[inext], tip))
    return create_mesh_obj(name, bm, mat=mat, loc=loc, rot=rot, smooth=False, parent=parent)


def make_empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot, 'XYZ')
    if parent is not None:
        obj.parent = parent
    return obj


def export_glb(filepath):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        use_selection=False,
        export_yup=True,
        export_apply=True,
        export_materials='EXPORT',
        export_normals=True,
        export_texcoords=True,
    )
    sz = os.path.getsize(filepath)
    print(f"[EXPORTED] {filepath} ({sz / 1024:.1f} KB)")
