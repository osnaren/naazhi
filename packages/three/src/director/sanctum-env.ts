import {
  BackSide,
  Color,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  type Texture,
  type WebGLRenderer,
} from 'three';

/**
 * Generates a lightweight procedural warm-sanctum environment map via PMREMGenerator.
 * Zero external `.hdr` downloads; gives procedural brass (Nachiarkoil Kuthuvilakku / Astrolabe)
 * authentic mahogany shadows, honey-gold midtones, and crisp ghee-flame specular reflections.
 */
export function createSanctumEnvironment(gl: WebGLRenderer): Texture {
  const pmrem = new PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const envScene = new Scene();

  // Deep temple-granite dome background
  const domeGeo = new SphereGeometry(20, 16, 12);
  const domeMat = new MeshBasicMaterial({ color: new Color('#160d08'), side: BackSide });
  envScene.add(new Mesh(domeGeo, domeMat));

  // Overhead warm ghee-lamp key reflector (incandescent white-gold specular edge)
  const keyGeo = new PlaneGeometry(10, 6);
  const keyMat = new MeshBasicMaterial({ color: new Color('#fff3d4').multiplyScalar(3.4) });
  const key = new Mesh(keyGeo, keyMat);
  key.position.set(-7, 8, 7);
  key.lookAt(0, 0, 0);
  envScene.add(key);

  // Side honey-brass fill reflector
  const fillGeo = new PlaneGeometry(12, 8);
  const fillMat = new MeshBasicMaterial({ color: new Color('#d99838').multiplyScalar(2.1) });
  const fill = new Mesh(fillGeo, fillMat);
  fill.position.set(10, 2, 4);
  fill.lookAt(0, 0, 0);
  envScene.add(fill);

  // Cool subtle Chola bronze-patina rim bounce from opposite rear
  const rimGeo = new PlaneGeometry(10, 6);
  const rimMat = new MeshBasicMaterial({ color: new Color('#4d7a6c').multiplyScalar(1.2) });
  const rim = new Mesh(rimGeo, rimMat);
  rim.position.set(-4, -5, -10);
  rim.lookAt(0, 0, 0);
  envScene.add(rim);

  // Warm threshold terracotta floor bounce
  const floorGeo = new PlaneGeometry(16, 16);
  const floorMat = new MeshBasicMaterial({ color: new Color('#4a1f10').multiplyScalar(0.9) });
  const floor = new Mesh(floorGeo, floorMat);
  floor.position.set(0, -10, 0);
  floor.lookAt(0, 0, 0);
  envScene.add(floor);

  const rt = pmrem.fromScene(envScene, 0.04);

  // Dispose temporary scene geometries/materials immediately
  domeGeo.dispose();
  domeMat.dispose();
  keyGeo.dispose();
  keyMat.dispose();
  fillGeo.dispose();
  fillMat.dispose();
  rimGeo.dispose();
  rimMat.dispose();
  floorGeo.dispose();
  floorMat.dispose();
  pmrem.dispose();

  return rt.texture;
}
