// Entrada del paquete de three.js de Pincart: solo las piezas que usan web/tienda-3d.js y app.js.
// Regenerar: pwsh -File scripts/empaquetar-three.ps1  (deja web/vendor/three-pincart.min.js)
export {
  WebGLRenderer, Scene, PerspectiveCamera, Fog,
  HemisphereLight, DirectionalLight, AmbientLight,
  MeshLambertMaterial, MeshBasicMaterial, LineBasicMaterial, SpriteMaterial,
  Mesh, LineSegments, InstancedMesh, Sprite, Object3D, Group,
  BoxGeometry, EdgesGeometry, TubeGeometry, CylinderGeometry, PlaneGeometry, RingGeometry, SphereGeometry, CapsuleGeometry,
  CurvePath, LineCurve3, Vector3, Color, CanvasTexture,
  SRGBColorSpace, RepeatWrapping, DoubleSide, REVISION
} from 'three';
