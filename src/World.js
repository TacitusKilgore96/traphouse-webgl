import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { InteractionManager } from "three.interactive"

class World {
constructor(settings) {
    console.log(settings);

    this.scene = new THREE.Scene();
    
    // Create rainbow gradient background
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    
    // Create radial rainbow gradient from center
    const gradient = context.createRadialGradient(256, 256, 0, 256, 256, 256);
    gradient.addColorStop(0, '#ffff00');    // Yellow center
    gradient.addColorStop(0.15, '#ff8800'); // Orange
    gradient.addColorStop(0.3, '#ff0000');  // Red
    gradient.addColorStop(0.45, '#ff00ff'); // Magenta
    gradient.addColorStop(0.6, '#8800ff');  // Violet
    gradient.addColorStop(0.75, '#0040ff'); // Blue
    gradient.addColorStop(0.9, '#00ff40');  // Green
    gradient.addColorStop(1, '#004080');    // Dark blue edges
    
    context.fillStyle = gradient;
    context.fillRect(0, 0, 512, 512);
    
    // Set as scene background
    const backgroundTexture = new THREE.CanvasTexture(canvas);
    this.scene.background = backgroundTexture;
    
if (settings.showGrid){
const size = 20;
const divisions = 20;
const gridHelper = new THREE.GridHelper(size, divisions);
this.scene.add(gridHelper)
}

if (settings.showAxes) {
    const axesHelper = new THREE.AxesHelper(5);
    this.scene.add(axesHelper);
}

this.camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    150
);

this.camera.position.set( 
    settings.setCameraPos[0],
        settings.setCameraPos[1],
            settings.setCameraPos[2]
);

this.camera.lookAt(this.scene.position);
this.scene.add(this.camera);

this.renderer = new THREE.WebGLRenderer({
    //physicallyCorrectLights: true,
    antialias: true,
    shadowMap : true,
    outputEncoding :THREE.sRGBEncoding
});

this.renderer.shadowMap.enabled = true;
this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
//this.renderer.toneMapping = THREE.ReinhardToneMapping;
this.renderer.setPixelRatio(window.devicePixelRatio);
this.renderer.setSize(window.innerWidth, window.innerHeight);

this.renderer.render(this.scene, this.camera);

document.body.appendChild(this.renderer.domElement);

this.interaction = new InteractionManager(
    this.renderer,
    this.camera,
    this.renderer.domElement
);

if (settings.orbitControl) {
this.controls = new OrbitControls(this.camera, this.renderer.domElement)
}

if (settings.showCameraPos && settings.orbitControl) {
this.controls.addEventListener("change", (event) => {

    for (const key in this.controls.object.position) {
        console.log(`${key}: ${Math.round(this.controls.object.position[key] * 10) / 10}`);
    }
});
}

if (settings.ambientLight){
const al = new THREE.AmbientLight(0xffffff, .5);
this.scene.add(al);
}


const geometryFloor = new THREE.PlaneGeometry(25, 20);

// Create rainbow gradient texture for floor
const floorCanvas = document.createElement('canvas');
floorCanvas.width = 512;
floorCanvas.height = 512;
const floorContext = floorCanvas.getContext('2d');

// Create rainbow gradient for floor
const floorGradient = floorContext.createLinearGradient(0, 0, 512, 0);
floorGradient.addColorStop(0, '#ff0000');    // Red
floorGradient.addColorStop(0.17, '#ff8800'); // Orange
floorGradient.addColorStop(0.33, '#ffff00'); // Yellow
floorGradient.addColorStop(0.5, '#00ff00');  // Green
floorGradient.addColorStop(0.67, '#0088ff'); // Blue
floorGradient.addColorStop(0.83, '#4400ff'); // Indigo
floorGradient.addColorStop(1, '#8800ff');    // Violet

floorContext.fillStyle = floorGradient;
floorContext.fillRect(0, 0, 512, 512);

const floorTexture = new THREE.CanvasTexture(floorCanvas);
floorTexture.wrapS = THREE.RepeatWrapping;
floorTexture.wrapT = THREE.RepeatWrapping;
floorTexture.repeat.set(4, 4); // Repeat the pattern

const materialFloor = new THREE.MeshPhongMaterial({
    map: floorTexture,
    side: THREE.DoubleSide,
});

const floor  = new THREE.Mesh(geometryFloor, materialFloor);
floor.receiveShadow = true;
floor.rotation.x = Math.PI / 2;
this.scene.add(floor);

this.renderer.setAnimationLoop((time) => this.animation(time));

window.addEventListener("resize", () => 
this.onWindowResized(this.renderer, this.camera));

} // end constructor

animation(time) {
this.renderer.render(this.scene, this.camera);
}

onWindowResized() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
}

} //end class
export default World;