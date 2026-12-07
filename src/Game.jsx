import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from 'react-bootstrap/Button'
import './email_phishing.css'
import './Challenge.css'
import { challenges } from './challenges'
import { useGame } from './GameContext'
import RoomScene from './RoomScene'
import Workstation from './components/Workstation'
import CheckList from './CheckList'
import SaveSlots from './Load'
import Leaderboard from './Leaderboard'


const ROOMS = {
    office: {
        url: '/models/Office_Model.glb',
        lightingUrl: '/models/lights/Office_Lights.glb',
        view: { camera: [4.98, 1.22, -1.7], target: [0.98, 1.25, -1.93], fov: 33.4, zoomIn: 0.3, look: 0.8 },
        settings: { lightScale: 0.02, exposure: 1.0, env: 0.25, hemi: 0.15 },
        areaLights: [
            {
                name: 'Office Ceiling Fill',
                position: [-0.61, 2.9, -0.76],
                target: [-0.61, 0, -0.76],
                color: '#fff1dc',
                intensity: 10,
                width: 3,
                height: 1.5,
            },
        ],
        hotspots: {
            Laptop_Office: { type: 'challenge', id: 'email_phishing' },
            door: { type: 'room', to: 'vault', requires: 'email_phishing' },
        },
    },
    vault: {
        url: '/models/Vault_Model.glb',
        lightingUrl: '/models/lights/Vault_Lights.glb',
        view: { camera: [2.12, 2.31, -1.69], target: [-1.86, 1.89, -1.7], fov: 33.4, zoomIn: 0.3, look: 1.2 },
        settings: { lightScale: 0.02, exposure: 0.9, env: 0.2, hemi: 0.1 },
        areaLights: [
        {
            name: 'vault_door_spotlight',
            position: [-3.177, 3.418, 0.267],
            quaternion: [-0.3176, 0.0000, 0.0000, 0.9482],
            color: '#ffe2b0',
            intensity: 127.32,
            width: 0.25,
            height: 0.25,
        },
        {
            name: 'Wall_accent_1',
            position: [-4.548, 2.757, -2.339],
            quaternion: [0.0000, 0.7071, 0.0000, 0.7071],
            color: '#8fa8ff',
            intensity: 7.96,
            width: 1.00,
            height: 0.20,
        },
        {
            name: 'wall_accent_2',
            position: [-1.612, 2.757, -2.031],
            quaternion: [0.0000, 0.7071, 0.0000, 0.7071],
            color: '#8fa8ff',
            intensity: 7.96,
            width: 1.00,
            height: 0.20,
        },
        ],
        hotspots: {
            Vault_Monitor: { type: 'challenge', id: 'weak_passwords' },
            VDoor: { type: 'room', to: 'server', requires: 'weak_passwords' },
        },
    },
    server: {
        url: '/models/Server_Model.glb',
        lightingUrl: '/models/lights/Server_Lights.glb',
        view: { camera: [-3.01, 1.94, -2.14], target: [-3.07, 1.53, 1.84], fov: 33.4, zoomIn: 0.3, look: 0.8 },
        settings: { lightScale: 0.02, exposure: 0.7, env: 0.15, hemi: 0.05 },
        areaLights: [
    {
        name: 'Aisle_strips_1',
        position: [-3.153, 2.81, 7.042],
        target: [-3.153, 0, 7.042],
        color: '#9fb8ff',
        intensity: 25,
        width: 2.50,
        height: 0.30,
    },
    {
        name: 'Aisle_strips_2',
        position: [-3.157, 2.81, 4.08],
        target: [-3.157, 0, 4.08],
        color: '#9fb8ff',
        intensity: 25,
        width: 2.50,
        height: 0.30,
    },
    {
        name: 'Laptop_light',
        position: [-1.905, 1.111, 5.464],
        target: [-1.905, 0.3, 5.464],
        color: '#cfe3ff',
        intensity: 5,
        width: 0.30,
        height: 0.20,
    },
    {
        name: 'emergency_light',
        position: [-3.175, 3.098, 2.039],
        target: [-3.175, 0, 2.039],
        color: '#ff3030',
        intensity: 15,
        width: 1.00,
        height: 0.20,
    },
    ],
        hotspots: {
            Server_Laptop: { type: 'challenge', id: 'social_engineering' },
        },
    },
}

export default function Game() {
    const navigate = useNavigate()
    const { gameState, setGameState } = useGame()
    const [desktop, setDesktop] = useState(null)
    const [message, setMessage] = useState('')
    const [showList, setShowList] = useState(false)
    const [showLoad, setShowLoad] = useState(false)
    const [showChecklist, setShowChecklist] = useState(false)
    const [showLeaderboard, setShowLeaderboard] = useState(false)

    const completed = gameState.progress.completedChallenges
    const roomKey = gameState.progress.currentRoom ?? 'office'
    const room = ROOMS[roomKey] ?? ROOMS.office
    const escaped = challenges.every(c => completed.includes(c.id))

    function setRoom(to) {
        setGameState((prev) => ({
            ...prev,
            progress: { ...prev.progress, currentRoom: to },
        }))
    }

    function handleInteract(name) {
        const spot = room.hotspots[name]
        if (!spot) return

        if (spot.type === 'challenge') {
            const c = challenges.find((ch) => ch.id === spot.id)
            if (c) { setShowList(false); setDesktop(c.id) }
            return
        }

        if (spot.requires && !completed.includes(spot.requires)) {
            const needed = challenges.find((ch) => ch.id === spot.requires)
            setMessage(`Locked. Complete "${needed?.title ?? spot.requires}" first.`)
            return
        }
        setMessage('')
        setRoom(spot.to)
    }

   
return (
    <div className="challengePage">
        <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
            <RoomScene
                key={roomKey}
                url={room.url}
                lightingUrl={room.lightingUrl}
                areaLights={room.areaLights}
                view={room.view}
                settings={room.settings}
                names={Object.keys(room.hotspots)}
                onInteract={handleInteract}
            />
        </div>


        <div style={{ position: 'relative', zIndex: 10 }}>
            <header className="challengeHeader">
                <h1>Securescape</h1>

                <div className="gameMenuButtons">
                    <Button className="challengeButton" onClick={() => navigate('/profile')}>
                        User Profile
                    </Button>

                    <Button className="challengeButton" onClick={() => setShowLeaderboard(true)}>
                        Leaderboard
                    </Button>

                    <Button className="challengeButton" onClick={() => setShowLoad(true)}>
                        Load/Save
                    </Button>

                    <Button className="challengeButton" onClick={() => setShowChecklist(true)}>
                        Challenges Completed
                    </Button>

                    <Button className="challengeButton" onClick={() => setShowList(!showList)}>
                        {showList ? 'Hide list' : 'Challenge List'}
                    </Button>

                    <Button className="challengeButton" onClick={() => navigate('/App')}>
                        Home
                    </Button>
                </div>
            </header>

            <p style={{ margin: '8px 16px', color: '#19dc20' }}>
                {escaped
                    ? 'You escaped! All challenges complete.'
                    : `${completed.length} of ${challenges.length} complete. ${message}`}
            </p>

            {showList && (
                <main className="challengeContent">
                    <div className="hubGrid">
                        {challenges
                            .filter(c => Object.values(room.hotspots).some(spot => spot.id === c.id))
                            .map((c) => {
                                const done = completed.includes(c.id);

                                return (
                                    <div key={c.id} className={`hubCard ${done ? 'done' : ''}`}>
                                        <h3>{c.title}</h3>
                                        <p className="concept">{c.concept}</p>

                                        {done && <span className="badge-done">Completed</span>}

                                        <Button
                                            className="challengeButton"
                                            onClick={() => {
                                                setShowList(false);
                                                setDesktop(c.id);
                                            }}
                                        >
                                            {done ? 'Play again' : 'Start'}
                                        </Button>
                                    </div>
                                );
                            })}
                    </div>
                </main>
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

       
        {desktop && (
            <Workstation
                key={desktop}
                id={desktop}
                onClose={() => setDesktop(null)}
            />
        )}

    </div>
);

}
