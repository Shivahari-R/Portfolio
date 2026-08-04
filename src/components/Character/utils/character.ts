import * as THREE from "three";
import { DRACOLoader, GLTF, GLTFLoader } from "three-stdlib";
import { setCharTimeline, setAllTimeline } from "../../utils/GsapScroll";
import { decryptFile } from "./decrypt";

const setCharacter = (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
) => {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("/draco/");
  loader.setDRACOLoader(dracoLoader);

  const loadCharacter = () => {
    return new Promise<GLTF | null>(async (resolve, reject) => {
      try {
        const encryptedBlob = await decryptFile(
          "/models/character.enc",
          "Character3D#@"
        );
        const blobUrl = URL.createObjectURL(new Blob([encryptedBlob]));

        let character: THREE.Object3D;
        loader.load(
          blobUrl,
          async (gltf) => {
            character = gltf.scene;
            character.scale.set(0.95, 0.95, 0.95);
            await renderer.compileAsync(character, camera, scene);

            // Custom colors:
            // Skin Brown for Face, Head, Neck, Hands
            // Deep Blackberry for Dress/Shirt
            // Dark Blue for Pants/Bottom
            const skinBrown = new THREE.Color("#c68642");
            const blackberryColor = new THREE.Color("#3b132b");
            const darkBlue = new THREE.Color("#162544");

            // Calculate overall character bounding box to separate Head, Torso, and Legs by relative height
            const charBBox = new THREE.Box3().setFromObject(character);
            const minY = charBBox.min.y;
            const maxY = charBBox.max.y;
            const height = maxY - minY;

            character.traverse((child: any) => {
              if (child.isMesh) {
                const mesh = child as THREE.Mesh;
                child.castShadow = false;
                child.receiveShadow = false;
                mesh.frustumCulled = true;

                if (mesh.material && !Array.isArray(mesh.material)) {
                  (mesh.material as THREE.ShaderMaterial).precision = 'mediump';
                }

                const meshName = (mesh.name || "").toLowerCase();
                const matName = mesh.material && !Array.isArray(mesh.material) ? (mesh.material.name || "").toLowerCase() : "";

                // Exclude screen, monitor, laptop, plane004
                if (meshName.includes("screen") || meshName.includes("plane004") || matName.includes("screen")) {
                  return;
                }

                // Preserve Hair, Eyes, Eyebrows, Teeth original textures/materials
                const isHairOrEyeOrTeeth =
                  meshName.includes("hair") ||
                  meshName.includes("eye") ||
                  meshName.includes("brow") ||
                  meshName.includes("teeth") ||
                  matName.includes("hair") ||
                  matName.includes("eye") ||
                  matName.includes("brow") ||
                  matName.includes("teeth");

                if (isHairOrEyeOrTeeth) {
                  return;
                }

                // Compute mesh center Y position
                mesh.geometry.computeBoundingBox();
                const meshBBox = mesh.geometry.boundingBox;
                let meshCenterY = 0;
                if (meshBBox) {
                  meshCenterY = (meshBBox.max.y + meshBBox.min.y) / 2;
                }

                // Normalize height ratio between 0 (feet) and 1 (top of head)
                const normalizedY = height > 0 ? (meshCenterY - minY) / height : 0.5;

                // Explicit keywords
                const isExplicitSkin =
                  meshName.includes("head") ||
                  meshName.includes("face") ||
                  meshName.includes("skin") ||
                  meshName.includes("hand") ||
                  meshName.includes("arm") ||
                  meshName.includes("ear") ||
                  meshName.includes("neck") ||
                  meshName.includes("nose") ||
                  matName.includes("head") ||
                  matName.includes("face") ||
                  matName.includes("skin") ||
                  matName.includes("hand") ||
                  matName.includes("arm") ||
                  matName.includes("ear") ||
                  matName.includes("neck");

                const isExplicitTop =
                  meshName.includes("top") ||
                  meshName.includes("shirt") ||
                  meshName.includes("hoodie") ||
                  meshName.includes("jacket") ||
                  meshName.includes("torso") ||
                  meshName.includes("sweater") ||
                  meshName.includes("dress") ||
                  matName.includes("top") ||
                  matName.includes("shirt") ||
                  matName.includes("hoodie") ||
                  matName.includes("jacket") ||
                  matName.includes("dress");

                const isExplicitBottom =
                  meshName.includes("bottom") ||
                  meshName.includes("pant") ||
                  meshName.includes("trouser") ||
                  meshName.includes("jean") ||
                  meshName.includes("leg") ||
                  matName.includes("bottom") ||
                  matName.includes("pant") ||
                  matName.includes("trouser") ||
                  matName.includes("jean");

                let targetColor: THREE.Color | null = null;

                if (isExplicitSkin || normalizedY > 0.72) {
                  // Head, Face, Ears, Neck, Hands => Skin Brown!
                  targetColor = skinBrown;
                } else if (isExplicitTop || (normalizedY > 0.35 && normalizedY <= 0.72)) {
                  // Dress / Shirt => Deep Blackberry!
                  targetColor = blackberryColor;
                } else if (isExplicitBottom || normalizedY <= 0.35) {
                  // Pants / Bottom => Dark Blue!
                  targetColor = darkBlue;
                }

                if (targetColor) {
                  const applyColor = (mat: THREE.Material) => {
                    if (!mat) return mat;
                    const cloned = mat.clone() as any;
                    if (cloned.color) {
                      cloned.color.set(targetColor);
                    }
                    return cloned;
                  };

                  if (Array.isArray(mesh.material)) {
                    mesh.material = mesh.material.map((m) => applyColor(m));
                  } else if (mesh.material) {
                    mesh.material = applyColor(mesh.material);
                  }
                }
              }
            });

            // Apply a subtle, warm, light smile to the 3D character
            character.traverse((child: any) => {
              // 1. Morph Targets check (if morph targets exist on mesh)
              if (child.isMesh && child.morphTargetDictionary && child.morphTargetInfluences) {
                const dict = child.morphTargetDictionary;
                for (const key in dict) {
                  const keyLower = key.toLowerCase();
                  if (
                    keyLower.includes("smile") ||
                    keyLower.includes("happy") ||
                    keyLower.includes("mouthcorner") ||
                    keyLower.includes("mouthup") ||
                    keyLower.includes("joy")
                  ) {
                    child.morphTargetInfluences[dict[key]] = 0.4;
                  }
                }
              }

              // 2. Bone level adjustments for mouth, lips, corners, and jaw
              const nameLower = (child.name || "").toLowerCase();
              if (nameLower.includes("corner") || nameLower.includes("mouth_l") || nameLower.includes("lip_l") || nameLower.includes("smile_l")) {
                child.position.y += 0.004;
                child.rotation.z += 0.08;
              }
              if (nameLower.includes("corner") || nameLower.includes("mouth_r") || nameLower.includes("lip_r") || nameLower.includes("smile_r")) {
                child.position.y += 0.004;
                child.rotation.z -= 0.08;
              }
              if (nameLower.includes("jaw")) {
                child.rotation.x -= 0.02; // Slightly open/relaxed jaw for a natural, friendly smile
              }
            });

            resolve(gltf);
            setCharTimeline(character, camera);
            setAllTimeline();
            character!.getObjectByName("footR")!.position.y = 3.36;
            character!.getObjectByName("footL")!.position.y = 3.36;
            dracoLoader.dispose();
          },
          undefined,
          (error) => {
            console.error("Error loading GLTF model:", error);
            reject(error);
          }
        );
      } catch (err) {
        reject(err);
        console.error(err);
      }
    });
  };

  return { loadCharacter };
};

export default setCharacter;
