
import './App.css'
import CheckList from './CheckList'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import "bootstrap/dist/css/bootstrap.min.css"
import { useNavigate, useLocation } from 'react-router-dom'
import SaveSlots from './Load'
import Leaderboard from './Leaderboard'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import Challenge from './Challenge'


export default function App() {
    const mountRef = useRef(null)
    const navigate = useNavigate()
    const location = useLocation()

    const [textFinished, setTextFinished] = useState(false)
    const [modelLoaded, setModelLoaded] = useState(false)
    const [showLoad, setShowLoad] = useState(false)
    const [showChecklist, setShowChecklist] = useState(false)
    const [showLeaderboard, setShowLeaderboard] = useState(false)

    useEffect(() => {
        if (!mountRef.current) return

        // Scene
        const scene = new THREE.Scene()
        scene.background = new THREE.Color(0x080b10)

        // Camera
        const camera = new THREE.PerspectiveCamera(
            45,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        )

        // Renderer
        const renderer = new THREE.WebGLRenderer({
            antialias: true
        })

        renderer.setSize(window.innerWidth, window.innerHeight)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.0

        mountRef.current.innerHTML = ''
        mountRef.current.appendChild(renderer.domElement)

        // Lighting - match Game.jsx
        const hemisphereLight = new THREE.HemisphereLight(
            0xffffff,
            0x404050,
            0.15
        )
        scene.add(hemisphereLight)

        // Subtle ambient lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.15)
        scene.add(ambientLight)

        // Subtle green security light
        const securityLight = new THREE.PointLight(0x19dc20, 5, 15)
        securityLight.position.set(2, 2, 5)
        scene.add(securityLight)

        const frontLight = new THREE.DirectionalLight(0xffffff, 2)
        frontLight.position.set(-3, 3, 5)
        scene.add(frontLight)

        // Office ceiling fill light
        const ceilingLight = new THREE.PointLight(0xfff1dc, 10, 15)
        ceilingLight.position.set(-0.61, 2.9, -0.76)
        scene.add(ceilingLight)

        const loader = new GLTFLoader()

        // Load office model
        loader.load(
            '/models/Office_Model.glb',
            (gltf) => {
                const office = gltf.scene

                office.position.set(0, 0, 0)
                office.scale.set(1, 1, 1)
                office.rotation.y = -Math.PI / 2

                scene.add(office)

                // Center the model
                const box = new THREE.Box3().setFromObject(office)
                const center = box.getCenter(new THREE.Vector3())

                office.position.sub(center)

                // Calculate model dimensions
                const centeredBox = new THREE.Box3().setFromObject(office)
                const sphere = centeredBox.getBoundingSphere(
                    new THREE.Sphere()
                )

                // Position camera based on model size
                const distance = sphere.radius / Math.sin(
                    THREE.MathUtils.degToRad(camera.fov / 2)
                )

                camera.position.set(
                    0,
                    sphere.radius * 0.25,
                    distance * 0.85
                )

                camera.lookAt(0, 0, 0)
                controls.update()
                setModelLoaded(true)
            },
            (xhr) => {
                if (xhr.total) {
                    console.log(
                        Math.round((xhr.loaded / xhr.total) * 100) + '% loaded'
                    )
                }
            },
            (error) => {
                console.error('Error loading office model:', error)
            }
        )

       

        // Rotating camera
        const controls = new OrbitControls(camera, renderer.domElement)

        controls.target.set(0, 0, 0)
        controls.enableDamping = true
        controls.dampingFactor = 0.05

        controls.autoRotate = true
        controls.autoRotateSpeed = 0.5

        controls.enableZoom = false
        controls.enablePan = false

        // Initial camera position while model loads
        camera.position.set(0, 2, 8)
        controls.update()
      

        // Animation loop
        let animationFrameId

       

        function animate() {
            animationFrameId = requestAnimationFrame(animate)

            controls.update()
            renderer.render(scene, camera)
        }

        animate()

        // Window resizing
        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight
            camera.updateProjectionMatrix()

            renderer.setSize(window.innerWidth, window.innerHeight)
        }

        window.addEventListener('resize', handleResize)

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize)

            cancelAnimationFrame(animationFrameId)
            controls.dispose()

            if (
                mountRef.current &&
                renderer.domElement.parentNode === mountRef.current
            ) {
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

            <div className="upperMenuBar">
                <h3>Securescape</h3>

                <div className="upperMenuBarVBox">
                    <button
                        className="menuButton"
                        onClick={() => navigate('/profile', {
                            state: location.state
                        })}
                    >
                        <div>User Profile</div>
                    </button>

                    <button
                        className="menuButton"
                        onClick={() => setShowLeaderboard(true)}
                    >
                        Leaderboard
                    </button>

                    <button
                        className="menuButton"
                        onClick={() => setShowLoad(true)}
                    >
                        Load/Save
                    </button>

                    <button
                        className="menuButton"
                        onClick={() => setShowChecklist(true)}
                    >
                        <div>Challenges Completed List</div>
                    </button>
                </div>
            </div>

            <div className="hud">
              {modelLoaded && (
        <>
            <div className="typewriter">
                <p onAnimationEnd={() => setTextFinished(true)}>
                    Welcome to SecureScape......
                </p>
            </div>

            <button
                className="startButton"
                disabled={!textFinished}
                onClick={() => navigate('/Game')}
            >
                Begin Escape
            </button>
        </>
    )}
</div>

            {showChecklist && (
                <CheckList onClose={() => setShowChecklist(false)} />
            )}

            {showLoad && (
                <SaveSlots onClose={() => setShowLoad(false)} />
            )}

            {showLeaderboard && (
                <Leaderboard onClose={() => setShowLeaderboard(false)} />
            )}
        </div>
    )
}
