# Bathroom studio

Double-click `../Start Bathroom.cmd`, or run `node server.cjs` from this folder. Open http://localhost:8080. Keep the server window open while using the walkthrough. Node.js is installed on this computer. Dependencies are installed locally; no CDN or account is required. To reinstall dependencies, use `npm ci`.

Enter walkthrough captures the mouse. WASD moves, mouse looks, Shift speeds up, Esc releases. You can also drag the scene to look and use WASD without capture. B toggles original/remodel at the same camera position, M toggles annotations, R resets. Fly mode lets you pass scan obstacles and move vertically with Q/E. Walking uses a fixed user-selected floor level and basic forward collision checks; scan holes and stairs are not simulated.

The original OBJ, MTL and textures in `../obj` are referenced directly and never modified. No concept image folders are modified. The remodel starts identical to the original. This application is a separate 3D workspace, not a new five-image concept version.

## Measurements

Release the mouse with Esc. Choose Mark height, click the floor under the feature, then click the feature (for example a showerhead). The vertical difference is labeled. Measure 2 points gives a straight-line distance. Give each measurement a name before marking it. Toggle all annotations with the overlay checkbox / M. Measurements are selectable scan estimates, not construction dimensions.

OBJ does not declare units. The initial assumption is one unit = one meter, Y is up; floor is estimated at Y=-0.83. Use Set floor from scan to select a clear floor point. For accurate scale, enter a known distance in meters and use Calibrate with 2 points to click the endpoints. All measurements and walking speed use that calibration. No wall/showerhead dimensions have been invented or automatically identified.

Setup (scale, floor, eye height, named measurements and starting view) persists in browser local storage for localhost:8080. Export setup downloads a JSON backup; Import setup restores it. Save starting view stores your current camera. Clear browser storage to reset.

## Future remodels

Edit `design.json` and reload. Coordinates use raw scan coordinates, Y up; rotations are radians. `scanMasks` contains bounding boxes `{ "min": [x,y,z], "max": [x,y,z] }` that omit scan triangles by their center from the remodel only. Regions should be tightly inspected to avoid removing adjacent surfaces. This is a photogrammetry mesh, with baked textures and no semantic tub/cabinet/wall objects; clean replacement requires masking/reconstructing the selected area. Original stays intact.

`objects` accepts GLB/glTF replacements `{ "name": "Tub", "url": "/walkthrough/assets/tub.glb", "position": [x,y,z], "rotation": [rx,ry,rz], "scale": [sx,sy,sz] }` or simple prototype boxes `{ "name": "Cabinet", "size": [width,height,depth], "position": [x,y,z], "color": "#ddc9aa" }`. Measurements can also be tracked in the design as `{ "id": "wall", "name": "Wall height", "type": "height", "a": [x,y,z], "b": [x,y,z] }` (`distance` for point-to-point).

Before future design edits, preserve a copy of the prior design and any replacement assets. Original/remodel toggling preserves camera and user measurements. Remodel geometry is not generated from the earlier concept PNGs.

The server binds only to 127.0.0.1, and serves this bathroom folder to your local browser. It does not upload the scan. Stop it with Ctrl+C in its window.

Door cleanup 01 reconstructs the frosted-glass door and hinge jamb. Open http://localhost:8080/?view=remodel or click Review cleaned door. Press B to compare. Prior and current design snapshots are kept in versions/. Original scan is untouched. Door dimensions and fit are estimated from the scan.
