
import './App.css'
import CheckList from './CheckList'
import { useEffect, useRef,useState} from 'react'
import * as THREE from 'three'
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate, useLocation } from 'react-router-dom'
import SaveSlots from './Load'
import Leaderboard from './Leaderboard'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export default function App() {
  const mountRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
 
  const [textFinished, setTextFinished] = useState(false);
  const [showLoad, setShowLoad] = useState(false) //save/load
  const [showChecklist, setShowChecklist] = useState(false) //checklist
  const [showLeaderboard, setShowLeaderboard] = useState(false); //leaderboard

  


  useEffect(() => {
    // 1. Scene, Camera, and Renderer
    const scene = new THREE.Scene();

    scene.background = new THREE.Color(0x080b10);

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true
    });

    renderer.setSize(window.innerWidth, window.innerHeight);

    
    // Clear out any old canvas befoare appending a new one 
    if (mountRef.current) {
      mountRef.current.innerHTML = ''
      mountRef.current.appendChild(renderer.domElement)
    }

  // General ambient lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambientLight);

  // Green security light from the front
  const securityLight = new THREE.PointLight(0x19dc20, 50, 20);
  securityLight.position.set(2, 2, 5);
  scene.add(securityLight);

  // White light from the front-left
  const frontLight = new THREE.DirectionalLight(0xffffff, 2);
  frontLight.position.set(-3, 3, 5);
  scene.add(frontLight);

   
    // Load Blender model
    const loader = new GLTFLoader();

    loader.load(
      '/models/Office_Model.glb',
      (gltf) => {
        const office = gltf.scene;

        // Add model to scene
        scene.add(office);

        // Position model
        office.position.set(0, 0, 0);
        office.scale.set(1, 1, 1);
        office.rotation.y = -Math.PI / 2;

        // Optional: center model based on its bounding box
        const box = new THREE.Box3().setFromObject(office);
        const center = box.getCenter(new THREE.Vector3());

        office.position.sub(center);
      },
      (xhr) => {
        console.log((xhr.loaded / xhr.total * 100) + '% loaded');
      },
      (error) => {
        console.error('Error loading office model:', error);
      }
    );

    camera.position.set(0, 2, 8);
    camera.lookAt(0, 0, 0);

    // Render loop
    let animationFrameId;

    function animate() {
      animationFrameId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    }

    animate();


   

  

    // 4. Handle Window Resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', handleResize)

    // 5. Cleanup on Unmount
    return () => {
      window.removeEventListener('resize', handleResize)
      // Safely clean up DOM elements
      if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
        mountRef.current.removeChild(renderer.domElement)
      }
     
      renderer.dispose()
    }
  }, []) 



  return (
  <div className="app">
    <div
      ref={mountRef}
      style={{ width: '100vw', height: '100vh' }}
    />

    <div className = "upperMenuBar">
      <h3>Securescape</h3>
      <div className="upperMenuBarVBox">
        <button className="menuButton" onClick={() => navigate('/profile', { state: location.state })}><div>User Profile</div></button>
        <button className="menuButton" onClick={() => setShowLeaderboard(true)}>Leaderboard </button>
        <button className="menuButton" onClick={() => setShowLoad(true)}>Load/Save</button>
        <button className="menuButton" onClick={() => setShowChecklist(true)}><div>Challenges Completed List</div></button>
      </div>
    </div>

        <div className="hud">
        <div className="typewriter">
        <p onAnimationEnd={() => setTextFinished(true)}>
            Welcome to SecureScape......
        </p>
    </div>
        

        <button className="startButton" onClick={()=> navigate('/Game')}>
          Begin Escape
        </button>
      </div>

    {showChecklist && (<CheckList onClose={() => setShowChecklist(false)} />)}

    {showLoad && (<SaveSlots onClose={() => setShowLoad(false)} />)}

    {showLeaderboard && (<Leaderboard onClose={() => setShowLeaderboard(false)}/>)}
    </div>
)}


