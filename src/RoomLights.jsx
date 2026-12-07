import { Component, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'

const MAX_SHADOW_LIGHTS = 4

function Lights({ url, scale = 1 }) {
    const { scene } = useGLTF(url)

    useEffect(() => {
        let shadowLights = 0
        let count = 0

        scene.traverse((object) => {
            if (!object.isLight) return

            count += 1

            if (object.userData.baseIntensity === undefined) {
                object.userData.baseIntensity = object.intensity
            }
            object.intensity = object.userData.baseIntensity * scale

            if (object.shadow) {
                const useShadow = shadowLights < MAX_SHADOW_LIGHTS
                object.castShadow = useShadow

                if (useShadow) {
                    shadowLights += 1
                    object.shadow.mapSize.set(2048, 2048)
                    object.shadow.bias = -0.0005
                    object.shadow.normalBias = 0.02
                }
            }
        })

        console.info(`Lighting GLB loaded: ${url}; ${count} light(s) found`)

        if (count === 0) {
            console.warn(
                `No Three.js lights found in ${url}. Check that the GLB exports punctual lights (KHR_lights_punctual).`
            )
        }
    }, [scene, scale, url])

    return <primitive object={scene} />
}

class LightsBoundary extends Component {
    state = { failed: false }

    static getDerivedStateFromError() {
        return { failed: true }
    }

    componentDidCatch(error) {
        console.warn('Could not load lighting GLB:', error)
    }

    render() {
        return this.state.failed ? null : this.props.children
    }
}

export default function RoomLights({ url, scale = 1 }) {
    if (!url) return null

    return (
        <LightsBoundary>
            <Lights url={url} scale={scale} />
        </LightsBoundary>
    )
}
