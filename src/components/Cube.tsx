import { useEffect, type FC } from "react";
import * as THREE from "three";
import { setCamera } from "../utils/cameta";

const base = "/textures";

const Cube: FC = () => {
  useEffect(() => {
    const scene = new THREE.Scene();

    const camera = setCamera(window.innerWidth, window.innerHeight);

    const canvas = document.getElementById("cube-canvas") as HTMLCanvasElement;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x1f1f1f);

    // Load textures (one per cube face)
    const loader = new THREE.TextureLoader();

    const texturePaths = [
      `${base}/right.jpg`, // +X
      `${base}/left.png`, // -X
      `${base}/top.png`, // +Y
      `${base}/bottom.jpg`, // -Y
      `${base}/front.jpg`, // +Z
      `${base}/back.jpg`, // -Z
    ];

    const materials = texturePaths.map((path) => {
      const texture = loader.load(path, () => {
        texture.needsUpdate = true;
      });

      texture.colorSpace = THREE.SRGBColorSpace;

      return new THREE.MeshBasicMaterial({
        map: texture,
      });
    });

    const cube = new THREE.BoxGeometry(36, 36, 36);
    // const cubeMaterial = new THREE.MeshNormalMaterial();
    const cubeMesh = new THREE.Mesh(cube, materials);
    scene.add(cubeMesh);

    // Drag state
    let isDragging = false;
    let dragPlane = new THREE.Plane();
    let offset = new THREE.Vector3();
    const raycaster = new THREE.Raycaster(); // to track where the mouse is draging to
    const mouse = new THREE.Vector2();

    const getMousePosition = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    canvas.addEventListener("mousedown", (e) => {
      getMousePosition(e);
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObject(cubeMesh);
      if (hits.length > 0) {
        isDragging = true;
        // Create a plane facing the camera
        dragPlane.setFromNormalAndCoplanarPoint(
          camera.getWorldDirection(new THREE.Vector3()).negate(),
          cubeMesh.position,
        );
        const intersectPoint = new THREE.Vector3();
        raycaster.ray.intersectPlane(dragPlane, intersectPoint);
        offset.subVectors(cubeMesh.position, intersectPoint);
        canvas.style.cursor = "grabbing";
      }
    });

    canvas.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      getMousePosition(e);
      raycaster.setFromCamera(mouse, camera);
      const intersectPoint = new THREE.Vector3();
      raycaster.ray.intersectPlane(dragPlane, intersectPoint);
      cubeMesh.position.copy(intersectPoint.add(offset));
    });

    const stopDrag = () => {
      isDragging = false;
      canvas.style.cursor = "default";
    };
    canvas.addEventListener("mouseup", stopDrag);
    canvas.addEventListener("mouseleave", stopDrag);

    const animateCube = () => {
      cubeMesh.rotation.x += 0.05;
      cubeMesh.rotation.y += 0.02;
      renderer.render(scene, camera);
      window.requestAnimationFrame(animateCube);
    };

    animateCube();

    return () => {
      canvas.removeEventListener("mouseup", stopDrag);
      canvas.removeEventListener("mouseleave", stopDrag);
    };
  }, []);

  return (
    <div>
      <canvas id="cube-canvas" />
    </div>
  );
};

export default Cube;
