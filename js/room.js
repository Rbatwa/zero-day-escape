/* =====================================================================
   room.js — small A-Frame components used to build the bedroom.

   A "component" is a reusable piece of behaviour. You attach it to an
   entity in index.html as an attribute, for example:
       <a-entity gltf-model="#deskModel" model-fix></a-entity>

   This file must be loaded BEFORE the <a-scene>, so that A-Frame knows
   these components when it builds the scene.
   ===================================================================== */


/* ---------------------------------------------------------------------
   model-fix
   The AI-generated models don't all have their centre in the same place.
   After a model has loaded, this component:
     1. moves it so it is centred on the entity's X/Z position,
     2. moves it so its bottom sits exactly at the entity's Y position
        (so a laptop at y = 0.75 sits ON the desk, not inside it),
     3. turns on shadows for every part of the model,
     4. (optional) changes reddish colours to a new colour ("recolor").
   --------------------------------------------------------------------- */
AFRAME.registerComponent('model-fix', {
  schema: {
    recolor: { type: 'string', default: '' }   // e.g. "#5a1a24", or empty = keep colours
  },

  init: function () {
    // 'model-loaded' is fired by gltf-model when the .glb file is ready.
    this.el.addEventListener('model-loaded', () => {
      const THREE = AFRAME.THREE;
      const model = this.el.getObject3D('mesh');   // the loaded 3D model

      // Make sure the position/rotation/scale of the entity are up to date.
      this.el.object3D.updateMatrixWorld(true);

      // A Box3 is an invisible box that fits tightly around the model (in world space).
      const box = new THREE.Box3().setFromObject(model);

      // Convert the box's centre and lowest point into the entity's own
      // (local) coordinates, so the rotation and scale are taken into account.
      const toLocal = this.el.object3D.matrixWorld.clone().invert();
      const centre = box.getCenter(new THREE.Vector3()).applyMatrix4(toLocal);
      const bottom = box.min.clone().applyMatrix4(toLocal);

      // Shift the model so it is centred, with its bottom on the entity's position.
      model.position.x -= centre.x;
      model.position.z -= centre.z;
      model.position.y -= bottom.y;

      // Go through every part (mesh) of the model.
      model.traverse((part) => {
        if (!part.isMesh) return;

        part.castShadow = true;      // this part blocks light
        part.receiveShadow = true;   // shadows can fall on this part

        // Optional recolour: only parts that are clearly red/orange change.
        if (this.data.recolor) {
          const c = part.material.color;
          if (c.r > 0.5 && c.g < 0.6 && c.b < 0.4) {
            part.material.color.set(this.data.recolor);
          }
        }
      });
    });
  }
});


/* ---------------------------------------------------------------------
   glow
   Makes a model glow cyan so the player knows it can be clicked.
   Later, when a puzzle is solved, the game turns it off with:
       element.setAttribute('glow', 'enabled', false);
   --------------------------------------------------------------------- */
AFRAME.registerComponent('glow', {
  schema: {
    enabled:   { type: 'boolean', default: true },
    color:     { type: 'color',   default: '#00e5ff' },
    intensity: { type: 'number',  default: 0.45 }
  },

  init: function () {
    // The model isn't there yet when the page starts, so we apply the
    // glow again as soon as it has loaded.
    this.el.addEventListener('model-loaded', () => this.applyGlow());
  },

  // update() runs automatically whenever the glow attribute changes.
  update: function () {
    this.applyGlow();
  },

  applyGlow: function () {
    const model = this.el.getObject3D('mesh');
    if (!model) return;   // not loaded yet: init() will call us again later

    model.traverse((part) => {
      if (!part.isMesh || !part.material.emissive) return;

      if (this.data.enabled) {
        part.material.emissive.set(this.data.color);   // "emissive" = light the object gives off itself
        part.material.emissiveIntensity = this.data.intensity;
      } else {
        part.material.emissive.set('#000000');         // black = no glow
        part.material.emissiveIntensity = 0;
      }
    });
  }
});


/* ---------------------------------------------------------------------
   stay-in-room
   Attached to the player (the camera). Every frame it checks the
   player's position and pushes them back if they try to walk through
   a wall. The numbers are the walls' positions minus a small gap, so
   the camera never gets close enough to see through a wall.
   --------------------------------------------------------------------- */
AFRAME.registerComponent('stay-in-room', {
  schema: {
    minX: { default: -2.65 },   // left wall is at x = -3
    maxX: { default:  2.65 },   // right wall is at x = 3
    minZ: { default: -3.6 },    // back wall is at z = -4
    maxZ: { default:  2.15 }    // front wall is at z = 2.5
  },

  // tick() runs on every frame (about 60 times a second).
  tick: function () {
    const pos = this.el.object3D.position;
    // Math.min / Math.max keep a number between a lowest and highest value.
    pos.x = Math.max(this.data.minX, Math.min(this.data.maxX, pos.x));
    pos.z = Math.max(this.data.minZ, Math.min(this.data.maxZ, pos.z));
  }
});
