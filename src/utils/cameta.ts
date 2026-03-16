import * as THREE from "three";

export const setCamera = (width: number, height: number) => {
  const camera = new THREE.PerspectiveCamera(50, width / height, 1, 1000);
  camera.position.z = 128; // zoom level

  return camera;
};
