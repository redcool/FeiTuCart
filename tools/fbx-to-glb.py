# Blender 无头脚本：FBX → GLB。
# 用途：把 Synty 的 FBX 转成 Three.js 能直接加载的 GLB，并尽量把贴图内嵌进去。
# 用法：
#   blender --background --factory-startup --python tools/fbx-to-glb.py -- <输入.fbx> <输出.glb> [贴图目录]
import os
import sys

import bpy

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
if len(argv) < 2:
    print('用法: blender --background --python fbx-to-glb.py -- <输入.fbx> <输出.glb> [贴图目录]')
    sys.exit(1)

fbx_path = os.path.abspath(argv[0])
glb_path = os.path.abspath(argv[1])
texture_directory = os.path.abspath(argv[2]) if len(argv) > 2 else None

# 空场景起步，避免默认立方体混进导出。
bpy.ops.wm.read_factory_settings(use_empty=True)

# 不同 Blender 版本导入算子名可能不同，两种都试。
try:
    bpy.ops.import_scene.fbx(filepath=fbx_path)
except AttributeError:
    bpy.ops.wm.fbx_import(filepath=fbx_path)

imported_meshes = [obj for obj in bpy.context.scene.objects if obj.type == 'MESH']
if not imported_meshes:
    print(f'失败：{fbx_path} 没有导入任何网格')
    sys.exit(2)

# 给缺失贴图的材质补图：Synty 的贴图名与材质名同前缀，按目录里最接近的文件补上。
if texture_directory and os.path.isdir(texture_directory):
    available = [name for name in os.listdir(texture_directory) if name.lower().endswith(('.png', '.tga', '.jpg'))]
    for material in bpy.data.materials:
        if not material.use_nodes or not available:
            continue
        principled = material.node_tree.nodes.get('Principled BSDF')
        if principled is None:
            continue
        base_color = principled.inputs.get('Base Color')
        if base_color is None or base_color.is_linked:
            continue
        material_name = material.name.lower()
        # 优先同名，其次取第一个可用贴图。
        candidate = next((name for name in available if os.path.splitext(name)[0].lower() in material_name), None)
        if candidate is None:
            candidate = available[0]
        image = bpy.data.images.load(os.path.join(texture_directory, candidate), check_existing=True)
        texture_node = material.node_tree.nodes.new('ShaderNodeTexImage')
        texture_node.image = image
        material.node_tree.links.new(texture_node.outputs['Color'], base_color)

    # 关键修复：材质里挂着"有贴图引用但没有图"的节点时，导出会写出空 images，
    # GLTFLoader 解析会抛错。这里统一补图，补不到就摘掉节点，退回纯色。
    fallback_name = available[0] if available else None
    for material in bpy.data.materials:
        if not material.use_nodes:
            continue
        for node in list(material.node_tree.nodes):
            if node.type != 'TEX_IMAGE':
                continue
            # 图像数据块存在但没加载到像素（尺寸为 0）也要重建，否则导出会写出空 images。
            if node.image is not None and node.image.size[0] > 0 and node.image.size[1] > 0:
                continue
            if fallback_name is None:
                material.node_tree.nodes.remove(node)
                continue
            node.image = bpy.data.images.load(
                os.path.join(texture_directory, fallback_name), check_existing=True)

# 贴图降采样：超过上限就缩到上限，显著减小 GLB 体积。
MAXIMUM_TEXTURE_EDGE = 512
for image in bpy.data.images:
    if image.size[0] > MAXIMUM_TEXTURE_EDGE or image.size[1] > MAXIMUM_TEXTURE_EDGE:
        scale = MAXIMUM_TEXTURE_EDGE / max(image.size[0], image.size[1])
        image.scale(max(1, int(image.size[0] * scale)), max(1, int(image.size[1] * scale)))

for image in bpy.data.images:
    print(f'图像 {image.name} 尺寸 {image.size[0]}x{image.size[1]} packed={image.packed_file is not None}')
# 统计三角面数，便于判断模型复杂度。
triangle_count = sum(len(mesh.data.polygons) for mesh in imported_meshes)

os.makedirs(os.path.dirname(glb_path), exist_ok=True)

# WebP 最省体积；老版本 Blender 不支持时退回 JPEG。
export_options = {
    'filepath': glb_path,
    'export_format': 'GLB',
    'export_apply': True,
    'export_yup': True,
}
for candidate in ({'export_image_format': 'WEBP', 'export_image_quality': 72},
                  {'export_image_format': 'JPEG', 'export_jpeg_quality': 75},
                  {}):
    try:
        bpy.ops.export_scene.gltf(**export_options, **candidate)
        print(f'贴图编码：{candidate.get("export_image_format", "默认")}')
        break
    except TypeError:
        continue

size_kb = os.path.getsize(glb_path) / 1024 if os.path.exists(glb_path) else 0
print(f'完成：{os.path.basename(glb_path)} 网格 {len(imported_meshes)} 面 {triangle_count} 体积 {size_kb:.0f} KB')
