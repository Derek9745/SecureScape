import { useEffect, useLayoutEffect, useMemo, useRef, useState, Suspense } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import RoomLights from './RoomLights'

// Required by Three.js before RectAreaLight can illuminate standard materials.
RectAreaLightUniformsLib.init()

function findHotspot(obj, names = []) {
    while (obj) {
        if (names.includes(obj.name)) return obj.name
        obj = obj.parent
    }
    return null
}

function configureRenderer(renderer, exposure) {
    renderer.toneMapping = THREE.AgXToneMapping
    renderer.toneMappingExposure = exposure
}

function configureEnvironment(scene, environment, intensity) {
    scene.environment = environment
    scene.environmentIntensity = intensity
}

function Renderer({ exposure }) {
    const gl = useThree((s) => s.gl)
    useEffect(() => {
        configureRenderer(gl, exposure)
    }, [gl, exposure])
    return null
}

function Env({ intensity }) {
    const gl = useThree((s) => s.gl)
    const scene = useThree((s) => s.scene)

    useEffect(() => {
        const pmrem = new THREE.PMREMGenerator(gl)
        const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
        configureEnvironment(scene, env, intensity)

        return () => {
            configureEnvironment(scene, null, 0)
            env.dispose()
            pmrem.dispose()
        }
    }, [gl, scene, intensity])

    return null
}

function Room({ url, names, onInteract, lightScale }) {
    const { scene } = useGLTF(url)

    useEffect(() => {
        let shadowLights = 0

        scene.traverse((o) => {
            if (o.isMesh) {
                o.castShadow = true
                o.receiveShadow = true
            }

            if (o.isLight) {
                if (o.userData.baseIntensity === undefined) {
                    o.userData.baseIntensity = o.intensity
                }
                o.intensity = o.userData.baseIntensity * lightScale

                if (o.shadow) {
                    const useShadow = shadowLights < 4
                    o.castShadow = useShadow
                    if (useShadow) {
                        shadowLights += 1
                        o.shadow.mapSize.set(2048, 2048)
                        o.shadow.bias = -0.0005
                        o.shadow.normalBias = 0.02
                    }
                }
            }
        })
    }, [scene, lightScale])

    return (
        <primitive
            object={scene}
            onClick={(e) => {
                const name = findHotspot(e.object, names)
                if (name) {
                    e.stopPropagation()
                    onInteract?.(name)
                }
            }}
            onPointerOver={(e) => {
                if (findHotspot(e.object, names)) document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
                document.body.style.cursor = 'auto'
            }}
        />
    )
}

/**
 * Add soft rectangular fill lights independently of the room GLB.
 *
 * Each config:
 * {
 *   name: 'Office ceiling fill',
 *   position: [x, y, z],
 *   target: [x, y, z],
 *   color: '#ffffff',
 *   intensity: 6,
 *   width: 3,
 *   height: 1
 * }
 *
 * Positions and targets use the same coordinate system as the room GLB.
 * RectAreaLight illuminates surfaces but does not cast shadows.
 */
function AreaLights({ lights = [], scale = 1 }) {
    const areaLightObjects = useMemo(() => {
        return lights.map((config) => {
            const light = new THREE.RectAreaLight(
                config.color ?? '#ffffff',
                config.intensity ?? 5,
                config.width ?? 2,
                config.height ?? 1
            )

            light.name = config.name ?? 'Room area light'
            light.position.set(...(config.position ?? [0, 2, 0]))
            if (config.quaternion) {
                // Exact rotation copied from Blender (keeps strip direction correct).
                light.quaternion.set(...config.quaternion)
            } else {
                light.lookAt(...(config.target ?? [0, 0, 0]))
            }
            light.userData.baseIntensity = config.intensity ?? 5
            return light
        })
    }, [lights])

    useEffect(() => {
        areaLightObjects.forEach((light) => {
            light.intensity = light.userData.baseIntensity * scale
        })
    }, [areaLightObjects, scale])

    return (
        <>
            {areaLightObjects.map((light) => (
                <primitive key={light.uuid} object={light} />
            ))}
        </>
    )
}

function TunePanel({ t, setT }) {
    const row = { display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }
    const logValue = Math.log10(Math.max(t.lightScale, 0.00001))

    return (
        <div
            style={{
                position: 'absolute',
                left: 12,
                bottom: 12,
                zIndex: 5,
                background: 'rgba(0,0,0,0.75)',
                color: 'white',
                padding: 10,
                borderRadius: 8,
                fontSize: 12,
                width: 260,
            }}
        >
            <div style={row}>
                <span style={{ width: 80 }}>Lights</span>
                <input
                    type="range"
                    min={-5}
                    max={1}
                    step={0.05}
                    value={logValue}
                    onChange={(e) => setT({ ...t, lightScale: 10 ** Number(e.target.value) })}
                />
                <span>{t.lightScale.toFixed(4)}</span>
            </div>
            <div style={row}>
                <span style={{ width: 80 }}>Exposure</span>
                <input
                    type="range"
                    min={0.2}
                    max={3}
                    step={0.05}
                    value={t.exposure}
                    onChange={(e) => setT({ ...t, exposure: Number(e.target.value) })}
                />
                <span>{t.exposure.toFixed(2)}</span>
            </div>
            <div style={row}>
                <span style={{ width: 80 }}>Bounce fill</span>
                <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.01}
                    value={t.env}
                    onChange={(e) => setT({ ...t, env: Number(e.target.value) })}
                />
                <span>{t.env.toFixed(2)}</span>
            </div>
            <div style={row}>
                <span style={{ width: 80 }}>Ambient</span>
                <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={t.hemi}
                    onChange={(e) => setT({ ...t, hemi: Number(e.target.value) })}
                />
                <span>{t.hemi.toFixed(2)}</span>
            </div>
            <button
                style={{ marginTop: 4 }}
                onClick={() => {
                    const text = JSON.stringify(
                        { ...t, lightScale: Number(t.lightScale.toFixed(4)) },
                        null,
                        2
                    )
                    console.log(text)
                    navigator.clipboard?.writeText(text)
                }}
            >
                Copy values
            </button>
        </div>
    )
}

// Camera controls with limits measured from the camera's real starting position,
// so the player can always look around a bit, no matter what numbers are in `view`.
function ViewControls({ view, tuning }) {
    const ref = useRef()
    const camera = useThree((s) => s.camera)

    useLayoutEffect(() => {
        const c = ref.current
        if (!c) return

        const look = view.look ?? 0.8

        camera.position.set(...view.camera)
        c.target.set(...view.target)
        c.update()

        const az = c.getAzimuthalAngle()
        const pol = c.getPolarAngle()
        const dist = c.getDistance()

        if (![az, pol, dist].every(Number.isFinite)) {
            console.warn('Bad camera view, check camera and target in Game.jsx:', view)
            return
        }

        c.enableRotate = look > 0
        c.minAzimuthAngle = az - look
        c.maxAzimuthAngle = az + look
        // Never let the camera go below the floor; always allow the start angle.
        c.minPolarAngle = Math.min(pol, Math.max(0.05, pol - look))
        c.maxPolarAngle = Math.max(pol, Math.min(Math.PI / 2 - 0.05, pol + look))
        c.minDistance = dist * (view.zoomIn ?? 0.6)
        c.maxDistance = dist * (view.zoomOut ?? 1.3)
        c.update()
    }, [view, camera])

    return (
        <OrbitControls
            ref={ref}
            makeDefault
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            onEnd={(e) => {
                if (tuning) {
                    const c = e.target
                    console.log(
                        'camera:', c.object.position.toArray().map((n) => +n.toFixed(2)),
                        'target:', c.target.toArray().map((n) => +n.toFixed(2))
                    )
                }
            }}
        />
    )
}

/**
 * lightingUrl: URL of the room-specific lighting GLB in /public.
 * areaLights: optional array of RectAreaLight configs (see AreaLights above).
 */
export default function RoomScene({
    url,
    lightingUrl,
    areaLights = [],
    view,
    names = [],
    onInteract,
    settings,
}) {
    const [t, setT] = useState(() => ({
        lightScale: 1,
        exposure: 1,
        env: 0.35,
        hemi: 0.15,
        ...settings,
    }))

    const tuning = useMemo(
        () => new URLSearchParams(window.location.search).has('tune'),
        []
    )

    const v = view ?? { camera: [4, 3, 6], target: [0, 1.5, 0], look: 0.5 }

    return (
        <>
            <Canvas shadows camera={{ position: v.camera, fov: v.fov ?? 50 }}>
                <Renderer exposure={t.exposure} />
                <Env intensity={t.env} />
                <hemisphereLight intensity={t.hemi} />

                <Suspense fallback={null}>
                    <Room
                        url={url}
                        names={names}
                        onInteract={onInteract}
                        lightScale={t.lightScale}
                    />
                    <RoomLights url={lightingUrl} scale={t.lightScale} />
                    <AreaLights lights={areaLights} scale={1} />
                </Suspense>

                <ViewControls view={v} tuning={tuning} />
            </Canvas>

            {tuning && <TunePanel t={t} setT={setT} />}
        </>
    )
}