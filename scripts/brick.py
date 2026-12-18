"""Generate the Phase 0 test specimen with Blender 4.3.2, in metres."""
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector, noise

ROOT = Path(__file__).resolve().parents[1]
SIZE = Vector((0.28, 0.14, 0.07))  # Illustrative scale only.
N = 1024
rng = np.random.default_rng(138)
noise.seed_set(138)


def field(cells):
    """Tileable value noise, with a smooth interpolation between cells."""
    grid = rng.standard_normal((cells, cells))
    pos = np.arange(N) * cells / N
    i = pos.astype(int)
    j = (i + 1) % cells
    t = pos - i
    t = t*t*(3 - 2*t)
    rows = grid[:, i]*(1-t) + grid[:, j]*t
    return rows[i]*(1-t[:, None]) + rows[j]*t[:, None]


def texture(nodes, name, rgb, location, data=False):
    image = bpy.data.images.new(name, N, N, alpha=False, is_data=data)
    rgba = np.ones((N, N, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(rgb, 0, 1)
    image.pixels.foreach_set(rgba.ravel())
    image.pack()
    node = nodes.new('ShaderNodeTexImage')
    node.location = location
    node.image = image
    return node.outputs['Color']


def fired_clay():
    mat = bpy.data.materials.new('Fired clay | illustrative finish')
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = 0.92
    broad = field(5)*0.6 + field(15)*0.4
    grain = field(56)*0.5 + field(128)*0.4 + field(360)*0.42 + field(N)*0.34
    pores = np.maximum(-field(196) - 1.45, 0)
    grit = np.maximum(field(325) - 1.65, 0)
    value = 0.065*grain - 0.24*pores + 0.22*grit
    rgb = [0.69, 0.365, 0.215] + value[..., None] + broad[..., None]*[0.055, 0.062, 0.058]
    color = texture(nodes, 'Oxide and grit', rgb, (-660, 300))
    links.new(color, shader.inputs['Base Color'])
    relief = 0.36*grain - 1.7*pores + 0.36*grit + 2.5*field(24)
    y, x = np.gradient(relief)
    normal = np.stack((-x, -y, np.ones_like(x)), axis=-1)
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    bumps = texture(nodes, 'Clay pores', normal*0.5+0.5, (-660, -60), True)
    convert = nodes.new('ShaderNodeNormalMap')
    convert.location = (-340, -70)
    links.new(bumps, convert.inputs['Color'])
    links.new(convert.outputs['Normal'], shader.inputs['Normal'])
    return mat


def brick():
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj = bpy.context.object
    obj.name = 'MD_000_TestBrick'
    obj.data.name = 'Brick_4x2x1'
    obj.dimensions = SIZE
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mesh = obj.data
    uv = mesh.uv_layers.active.data
    for face in mesh.polygons:
        axis = max(range(3), key=lambda a: abs(face.normal[a]))
        u, v = [(1, 2), (2, 0), (0, 1)][axis]
        for loop in face.loop_indices:
            p = mesh.vertices[mesh.loops[loop].vertex_index].co
            uv[loop].uv = (0.5+p[u]*face.normal[axis]/0.3, 0.5+p[v]/0.3)
    bevel = obj.modifiers.new('Worn edges', 'BEVEL')
    bevel.width = 0.004
    bevel.segments = 3
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    # Split long flat regions, retaining a low triangle count on bevels.
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.subdivide(number_cuts=12)
    bpy.ops.object.mode_set(mode='OBJECT')
    for vertex in mesh.vertices:
        p = vertex.co.copy()
        edge = sorted(abs(p[i])/SIZE[i] for i in range(3))[1]
        wear = max(0, (edge-0.41)/0.09)
        vertex.co += noise.noise_vector(p*32, noise_basis='PERLIN_ORIGINAL')*0.0016
        vertex.co += noise.noise_vector(p*193, noise_basis='PERLIN_ORIGINAL')*(0.0004+0.0018*wear)
    # Normalize the worn mesh bounds, keeping the test ratio exact.
    mesh.update()
    coords = np.array([tuple(v.co) for v in mesh.vertices])
    coords = ((coords-coords.min(0))/np.ptp(coords, axis=0)-0.5)*np.array(SIZE)
    mesh.vertices.foreach_set('co', coords.astype(np.float32).ravel())
    mesh.update()
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(fired_clay())
    obj['status'] = 'Phase 0 reconstruction test. Dimensions and appearance illustrative.'
    return obj


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system = 'METRIC'
bpy.context.preferences.filepaths.save_version = 0
obj = brick()
bpy.context.view_layer.update()
assert (obj.dimensions - SIZE).length < 1e-6, obj.dimensions
for path in ('assets', 'public/models'):
    (ROOT/path).mkdir(parents=True, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets/brick.blend'), compress=True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models/brick.glb'),
                          export_format='GLB', export_extras=True, export_yup=True)
