import * as THREE from 'three';

const _v = new THREE.Vector3();

export function angleToSpawnDirection(angleDeg: number, height: number, radius: number): THREE.Vector3 {
  const rad = THREE.MathUtils.degToRad(angleDeg);
  _v.set(Math.cos(rad) * radius, height, Math.sin(rad) * radius);
  return _v.clone();
}

export function directionToCenter(from: THREE.Vector3): THREE.Vector3 {
  return _v.copy(from).multiplyScalar(-1).normalize();
}
