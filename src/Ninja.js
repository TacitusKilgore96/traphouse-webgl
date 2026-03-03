import * as THREE from "three"
import World from "./World";
import Light from "./Light";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { Howl } from 'howler';
import gsap from "gsap";

class Ninja {

    constructor(){

        const myDiv = document.createElement('div');
        myDiv.id="myView";
        myDiv.textContent = "Gucci Mane'$ Trap Hou$e";
        document.body.appendChild(myDiv);

        this.jumpFinished=true;

        this.world = new World({
        showCameraPos: false,
        setCameraPos: [0.1, 0.7, 7],
        showGrid: false,
        ambientLight: true,
        orbitControl: true,
        showFloor: true,
        }); //end world

        // Setup background music
        this.backgroundMusic = new Howl({
            src: ['../assets/Trap_House.mp3'],
            autoplay: true,
            loop: true,
            volume: 0.5,
            onload: function() {
                console.log('Background music loaded successfully');
            },
            onloaderror: function(id, error) {
                console.log('Error loading background music:', error);
            }
        });

        const geometryWall = new THREE.PlaneGeometry(30, 10);
        
        // Create rainbow gradient texture for wall
        const wallCanvas = document.createElement('canvas');
        wallCanvas.width = 512;
        wallCanvas.height = 256;
        const wallContext = wallCanvas.getContext('2d');
        
        // Create vertical rainbow gradient for wall
        const wallGradient = wallContext.createLinearGradient(0, 0, 0, 256);
        wallGradient.addColorStop(0, '#ff0000');    // Red top
        wallGradient.addColorStop(0.17, '#ff8800'); // Orange
        wallGradient.addColorStop(0.33, '#ffff00'); // Yellow
        wallGradient.addColorStop(0.5, '#00ff00');  // Green
        wallGradient.addColorStop(0.67, '#0088ff'); // Blue
        wallGradient.addColorStop(0.83, '#4400ff'); // Indigo
        wallGradient.addColorStop(1, '#8800ff');    // Violet bottom
        
        wallContext.fillStyle = wallGradient;
        wallContext.fillRect(0, 0, 512, 256);
        
        const wallTexture = new THREE.CanvasTexture(wallCanvas);
        wallTexture.wrapS = THREE.RepeatWrapping;
        wallTexture.repeat.set(2, 1); // Repeat horizontally
        
        const materialWall = new THREE.MeshPhongMaterial({
            map: wallTexture,
            side:THREE.DoubleSide,
        });

        const TrumpWall = new THREE.Mesh(geometryWall, materialWall);
            TrumpWall.receiveShadow = true;
            TrumpWall.position.set(0,5,-2);
            TrumpWall.rotation.x = 0;
            this.world.scene.add(TrumpWall)

        //Lé Mesh

        const lightBox = new THREE.BoxGeometry(.5,.5,.5);
        const lightMaterial = new THREE.MeshNormalMaterial();

        const lightMesh = new THREE.Mesh(lightBox,lightMaterial);
        // set lightMesh.visible to "true" to see the Mesh box
        lightMesh.visible = false;
        lightMesh.position.set(0, .5, 2.5);
        this.world.scene.add(lightMesh);


        new Light(this.world, lightMesh);

        const loader = new GLTFLoader();

            let modelAnim;

        loader.load ("../assets/little.glb", (gltf)=>{
            modelAnim = gltf.scene;
            modelAnim.position.set(0.1,0.55,3.5);
            modelAnim.rotation.y=.3;
            modelAnim.scale.set(0.40, 0.40, 0.40);

            // Create gradient texture
            const canvas = document.createElement('canvas');
            canvas.width = 1;
            canvas.height = 256;
            const context = canvas.getContext('2d');
            
            // Create rainbow gradient
            const gradient = context.createLinearGradient(0, 0, 0, 256);
            gradient.addColorStop(0, '#ff0000');    // Red at top
            gradient.addColorStop(0.17, '#ff8800'); // Orange
            gradient.addColorStop(0.33, '#ffff00'); // Yellow
            gradient.addColorStop(0.5, '#00ff00');  // Green
            gradient.addColorStop(0.67, '#0088ff'); // Blue
            gradient.addColorStop(0.83, '#4400ff'); // Indigo
            gradient.addColorStop(1, '#8800ff');    // Violet at bottom
            
            context.fillStyle = gradient;
            context.fillRect(0, 0, 1, 256);
            
            // Create texture from canvas
            const gradientTexture = new THREE.CanvasTexture(canvas);

            modelAnim.traverse((n) => {
                if (n.isMesh) {

                    n.castShadow = true;
                    n.receiveShadow = true;
                    
                    // Apply gradient material
                    if (n.material) {
                        n.material.map = gradientTexture;
                        n.material.needsUpdate = true;
                    }
                }
            })

            this.world.scene.add(modelAnim)

            this.mixer = new THREE.AnimationMixer(modelAnim);
            this.clips = gltf.animations;

            const clip = THREE.AnimationClip.findByName(this.clips, 'breath');
            const breath = this.mixer.clipAction(clip);
            breath.play();
        });

        // button

        const geometryJump = new THREE.BoxGeometry(.2, .1, .1)
        const materialJump = new THREE.MeshPhongMaterial({color: 0xcccccc});

        let cube = new THREE.Mesh(geometryJump, materialJump);
        this.world.scene.add(cube);
        cube.visible = true;
        cube.position.set(.5, .35, 5)

        this.world.interaction.add(cube);
        this.world.interaction.add(this.world.scene);

        cube.addEventListener('click', (event)=>{

            if(this.jumpFinished){

            if(this.actionJump) this.actionJump.reset();

            const clipJump = THREE.AnimationClip.findByName(this.clips, 'jump');
            this.actionJump = this.mixer.clipAction(clipJump);
            this.actionJump.setLoop(THREE.LoopOnce)
            this.actionJump.play();

            gsap.to(modelAnim.position, {

                duration: .3,
                y: 2,
                repeat: 1,
                yoyo: true ,
                ease: "Circ.easeInOut",
                onComplete:()=>{

                    this.jumpFinished = true;

                }
            })
            
            gsap.to(modelAnim.rotation, {

                duration: .3,
                y: 2,
                repeat: 1,
                yoyo: true ,
                ease: "Circ.easeInOut"
            })

            this.jumpFinished = false;
        
        } //end check JumpFinished

        });

        // end button

        this.world.renderer.setAnimationLoop( (time)=>this.myAnimation(time) )
        this.clock = new THREE.Clock();

    } //end constructor

    myAnimation(time){

        if(this.mixer){
            this.mixer.update(this.clock.getDelta());
        }

        this.world.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.world.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        //this.world.renderer.shadowMap.type = THREE.PCFShadowMap;
        this.world.renderer.render(this.world.scene, this.world.camera);
    }

} //end class

export default Ninja;