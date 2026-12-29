"""Presentation state and the plain-text guide included with the working file."""

import bpy
from mathutils import Quaternion

GUIDE = """C I R R U S     /     V I I     /     THE IVORY THRONE

Start in the great hall. The king's seat is empty. On the way back, look at
the kneeling guards from the outer aisle. All of them are facing the doors.

The scene selector is at the top right. Drag the timeline or use Page Up
and Page Down to follow the camera markers. Numpad 0 leaves the camera.
The fast Solid view uses the Study colour layer. Render with F12 for the
full materials. The three-dimensional pieces come from the ivorythrone
branch of Cirrus. Game fog, moving clouds and the walker live in Explore.

01   THE PALACE
     27 room origins, 32 bridge origins, 12 arrivals. Rooms and bridges
     have their own Outliner collections. Move a named origin to move its
     children. Select a mesh to edit its shape. Copies of the same carving
     share mesh data. Use Object > Relations > Make Single User for a variant.
     In the Cameras collection, Arrivals and Details hold the original
     game lenses. Set a selected camera active with Ctrl Numpad 0.

02   SURVEY
     Looks down through the open vaults. The room and bridge meshes are
     linked to 01. The Measure collection is excluded from the first scene
     and never renders. The inner circle is 33 m across. The dashed one
     marks a radius of 18.5 m. There is a 1.80 m figure with a metre bar
     at each arrival. Move the loose altar and sword guides in the XY plane.
     The Plan, Silhouette and Underside cameras are in Survey · cameras.

03   CUTAWAYS
     Each model shows the stage and its internal bridges. Roofs and some
     foreground arches have been lifted off. A slate table cuts the long
     foundations below their arches. Changes to the original geometry
     in 01 appear on these plates. Exterior bridges remain in 01 and 02.

04   ASSEMBLIES
     The twelve stage pieces are followed by the guard plinth, hall bay
     and balance frame. The Source collections are reusable Blender assets
     with their origins on the base and their original installed bearing.
     Drag them from Asset Browser > Current File to place another copy.
     Their custom properties hold the width, height and depth in metres,
     including the figures, hanging cloth and fittings in this study.

05   TURNAROUNDS
     Six orthographic cameras for each of the same fifteen assemblies.
     Face, right, back, left, top and underside change every four frames.
     The four elevations of a piece share a scale. No external scripts or
     libraries are needed to switch cameras, view the model or render.

06   FITTINGS
     The close guard and the long rank share a stone at 1 and 25. Frame
     49 turns round the nicked pair. At 73 two adjacent arches share a pier.
     Step from 97 to 115 to see the grille swing free. The bare back of
     the throne is at 145. The roof is lifted off the doors at 169, 181
     and 193 to show the passage in section. Frames 239 and 286 show the
     two limits of the balance in the Juror’s court.

FRAMES
       1   01   The Causeway                 145   07   The King's Measure
      25   02   The Parade                   169   08   Audience Court
      49   03   Keep It Dark                 193   09   Sorrel
      73   04   The Standard Bearer          217   10   The Last Juror
      97   05   The Sword Rack               241   11   Three Signs
     121   06   High Water                   265   12   The Empty Armour

     In 04 and 05 the shared pieces A, B and C start at 289, 313 and 337.
     All scenes use 24 frames per second. The timeline is a camera index.

CONTROLS
     In 01 the moving grilles in room 12 swing in succession from frame 97.
     The doors in room 19 are closed at 169, half open at 181 and open at
     193. Select Audience doors · control or a Rack control and adjust the
     custom property Open between 0 and 1. Key it to keep the change after
     moving the playhead. The simple arithmetic drivers need no trust grant.
     Both balances have independent beams and pans. Their linear keyframes
     are sampled from the live rig. Each bowl carries its own ember and lamp.

MATERIALS AND AXES
     Metres, with Blender XYZ equal to Cirrus X, minus Z, Y. The throne is
     north in plan. Anchor properties retain the original game coordinates.
     All textures are packed. Paint is the UV set. Tint holds the original
     per-corner colour. Polish is a separate metal mask. The cutaway table
     and studio illumination belong to these studies. The game handles its
     own moving light and reflections.
"""


def layout(palace):
    main = palace.scene
    for scene in bpy.data.scenes:
        bpy.context.window.scene = scene
        scene.frame_set(1)
        first = min(scene.timeline_markers, key=lambda m: m.frame)
        assert first.camera and scene.camera == first.camera
        scene.view_layers[0].name = scene.name.split(" · ")[-1]
    bpy.context.window.scene = main
    main.frame_set(1)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type != "VIEW_3D":
                continue
            space = area.spaces.active
            space.clip_start = 0.042
            space.clip_end = 1600
            space.lens = 42
            shading = space.shading
            shading.type = "SOLID"
            shading.light = "STUDIO"
            shading.studio_light = "paint.sl"
            shading.color_type = "VERTEX"
            shading.background_type = "WORLD"
            shading.show_specular_highlight = True
            shading.show_cavity = True
            shading.cavity_type = "BOTH"
            shading.cavity_ridge_factor = 1.127
            shading.cavity_valley_factor = 1.283
            shading.curvature_ridge_factor = 1
            shading.curvature_valley_factor = 1.21
            space.overlay.show_overlays = False
            viewport = space.region_3d
            viewport.view_distance = 73
            viewport.view_location = (0, 45, 6)
            viewport.view_rotation = Quaternion((0.811, 0.562, -0.112, -0.146)).normalized()
            if screen.name.startswith("Layout"):
                viewport.view_perspective = "CAMERA"
                viewport.view_camera_zoom = 6
    readme = bpy.data.texts.new("START HERE · The Ivory Throne")
    readme.write(GUIDE)
    readme.use_fake_user = True
    readme.cursor_set(0)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "TEXT_EDITOR":
                area.spaces.active.text = readme
                area.spaces.active.show_line_numbers = False
                area.spaces.active.show_word_wrap = True
