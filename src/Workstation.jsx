import { useEffect, useRef, useState } from 'react'
import { getChallenge } from './challenges'
import { useGame } from './GameContext'
import { completeChallenge } from './progress'
import './Workstation.css'
import email1 from './assets/p_email_Ex1.jpg'
import email2 from './assets/p_email_Ex2.jpg'
import email3 from './assets/p_email_Ex3.jpg'
import email4 from './assets/emailex4.jpg'

// Email examples shown before the quiz (same four images as the old activity).
const examples = [email1, email2, email3, email4]

// Fallback only: used if challenges.js has no questions for email_phishing.
// Once email_phishing has its questions in challenges.js, delete this array.
const emailQuiz = [
    {
        scenario: 'Four emails have landed in your inbox. Only one is legitimate.',
        prompt: 'Which email was legitimate?',
        options: [
            {
                text: 'Email 1',
                correct: false,
                feedback:
                    'Phishing. Legitimate companies will not ask you to confirm account details through a link in an email. Go to the site directly instead.'
            },
            {
                text: 'Email 2',
                correct: false,
                feedback:
                    'Phishing. Threats like "your account will be closed" push you to act before you think. Urgency is a classic pressure tactic.'
            },
            {
                text: 'Email 3',
                correct: false,
                feedback:
                    'Phishing. The IRS first contacts people by postal mail and does not demand payment or personal details by email. Impersonating an authority is a common trick.'
            },
            {
                text: 'Email 4',
                correct: true,
                feedback:
                    'Correct! This email makes no urgent threat and does not ask you for sensitive details. Still, verify through the official site if in doubt.'
            }
        ]
    }
]

const config = {
    email_phishing: ['OFFICE-01', 'Email', 'mail'],
    weak_passwords: ['VAULT-01', 'Passwords', 'lock'],
    social_engineering: ['SERVER-01', 'Support Desk', 'mail']
}

function Icon({ type }) {
    return (
        <svg viewBox="0 0 64 64" aria-hidden="true" className="ws-icon">
            {type === 'mail' ? (
                <>
                    <rect x="5" y="12" width="54" height="40" rx="5" fill="#438fc7" />
                    <path d="M7 15 32 36 57 15" fill="none" stroke="#d4efff" strokeWidth="3" />
                </>
            ) : type === 'files' ? (
                <>
                    <path d="M3 14H27L34 22H61V54H3Z" fill="#dfb65b" />
                    <path d="M3 24H61V54H3Z" fill="#f5d58b" />
                </>
            ) : type === 'terminal' ? (
                <>
                    <rect
                        x="3"
                        y="10"
                        width="58"
                        height="44"
                        rx="5"
                        fill="#091318"
                        stroke="#a1b8b4"
                    />
                    <path
                        d="M13 23 23 32 13 41M29 41H44"
                        fill="none"
                        stroke="#71e4ad"
                        strokeWidth="3"
                    />
                </>
            ) : (
                <>
                    <path
                        d="M18 29V19a14 14 0 0 1 28 0v10"
                        fill="none"
                        stroke="#adc7ce"
                        strokeWidth="7"
                    />
                    <rect x="9" y="26" width="46" height="33" rx="5" fill="#adc7ce" />
                    <circle cx="32" cy="41" r="5" fill="#344e55" />
                </>
            )}
        </svg>
    )
}

export default function Workstation({ id, onClose }) {
    const challenge = getChallenge(id)
    const [name, label, icon] = config[id]
    const isEmail = id === 'email_phishing'

    // Every challenge uses its original questions from challenges.js.
    const questions = challenge.questions ?? (isEmail ? emailQuiz : [])

    const apps = [
        ['puzzle', label, icon],
        ['files', 'File Explorer', 'files'],
        ['terminal', 'Terminal', 'terminal'],
        ['door', 'Door Access', 'lock']
    ]

    const { gameState, setGameState } = useGame()

    const done = gameState.progress.completedChallenges.includes(id)

    // The email challenge opens straight into its window, as before.
    // Applications start closed. The user must click an icon to open one.
    const [app, setApp] = useState(null)
    const [start, setStart] = useState(false)
    const [clock, setClock] = useState(new Date())

    // Email challenge only: 'learn' (examples) then 'quiz'.
    const [phase, setPhase] = useState(isEmail ? 'learn' : 'quiz')
    const [slide, setSlide] = useState(0)
    const [seen, setSeen] = useState(0)
    const [zoom, setZoom] = useState(false)
    const frameRef = useRef(null)

    // Quiz state
    const [index, setIndex] = useState(0)
    const [tried, setTried] = useState([])
    const [score, setScore] = useState(0)
    const [firstTry, setFirstTry] = useState(0)

    const [command, setCommand] = useState('')
    const [output, setOutput] = useState(['SecureScape shell — type help'])

    useEffect(() => {
        const t = setInterval(() => {
            setClock(new Date())
        }, 1000)

        return () => clearInterval(t)
    }, [])

    useEffect(() => {
        const h = e => {
            if (e.key === 'Escape') {
                if (app) {
                    setApp(null)
                } else {
                    onClose()
                }
            }
        }

        window.addEventListener('keydown', h)

        return () => {
            window.removeEventListener('keydown', h)
        }
    }, [app, onClose])

    function centre() {
        const f = frameRef.current
        if (!f) return
        f.scrollLeft = (f.scrollWidth - f.clientWidth) / 2
        f.scrollTop = (f.scrollHeight - f.clientHeight) / 2
    }

    useEffect(() => {
        if (zoom) centre()
    }, [zoom])

    function finish(points) {
        setGameState(prev => completeChallenge(prev, id, points))
    }

    function goTo(n) {
        setSlide(n)
        setSeen(v => Math.max(v, n))
    }

    const total = questions?.length ?? 0
    const q = questions?.[index]
    const correct = q && tried.some(i => q.options[i].correct)

    // Same scoring as the old activity: 100 for a first-try answer, 50 otherwise.
    function next() {
        if (!correct || done) return

        const firstTime = tried.length === 1
        const points = score + (firstTime ? 100 : 50)

        setScore(points)
        if (firstTime) setFirstTry(n => n + 1)

        if (index + 1 === total) {
            finish(points)
        } else {
            setIndex(index + 1)
            setTried([])
        }
    }

    function open(a) {
        setApp(a)
        setStart(false)
    }

    function run(e) {
        e.preventDefault()

        const c = command.trim().toLowerCase()

        const result =
            c === 'help'
                ? 'Commands: help, status, clear'
                : c === 'status'
                    ? `${challenge.title}: ${done ? 'complete — access granted' : 'pending — access locked'}`
                    : 'Unknown command. Type help.'

        setOutput(old =>
            c === 'clear' ? [] : [...old, `> ${command}`, result]
        )

        setCommand('')
    }

    return (
        <div
            className="ws-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={`${name} workstation`}
        >
            <div className="ws-monitor">

                <div className="ws-top">
                    <span>{name} · Workstation</span>

                    <button onClick={onClose}>Return to room ×</button>
                </div>

                <div className="ws-desktop">

                    <div className="ws-wallpaper">
                        <svg viewBox="0 0 100 110" aria-hidden="true">
                            <path d="M50 4 91 20V55Q88 84 50 105 12 84 9 55V20Z" />
                            <rect x="34" y="46" width="32" height="29" rx="4" />
                            <path d="M40 46V34a10 10 0 0 1 20 0v12" />
                        </svg>

                        <strong>SecureScape</strong>
                        <span>ENTERPRISE WORKSTATION</span>
                    </div>

                    <div className="ws-icons">
                        {apps.map(([a, l, t]) => (
                            <button key={a} onClick={() => open(a)}>
                                <Icon type={t} />
                                {l}
                            </button>
                        ))}
                    </div>

                    {app && (
                        <section className="ws-window">

                            <header>
                                <span>{apps.find(a => a[0] === app)[1]}</span>

                                <button aria-label="Minimize" onClick={() => setApp(null)}>
                                    —
                                </button>

                                <button
                                    aria-label="Close application"
                                    onClick={() => setApp(null)}
                                >
                                    ×
                                </button>
                            </header>

                            <div className="ws-content">

                                {app === 'puzzle' && (
                                    done ? (
                                        <div className="ws-result">
                                            <h3>Challenge complete!</h3>

                                            {score > 0 && (
                                                <>
                                                    <h2 className="ws-score">{score} Points</h2>

                                                    <p>
                                                        You answered {firstTry} of {total} correctly
                                                        on the first try.
                                                    </p>
                                                </>
                                            )}

                                            {challenge.takeaways?.length > 0 && (
                                                <>
                                                    <h4>Key takeaways</h4>

                                                    <ul className="ws-takeaways">
                                                        {challenge.takeaways.map(t => (
                                                            <li key={t}>{t}</li>
                                                        ))}
                                                    </ul>
                                                </>
                                            )}

                                            <p>
                                                Access authorized. Return to the room
                                                or open Door Access.
                                            </p>

                                            <div className="ws-actions">
                                                <button onClick={() => open('door')}>
                                                    Door Access
                                                </button>
                                            </div>
                                        </div>
                                    ) : isEmail && phase === 'learn' ? (
                                        <div className="ws-email-examples">
                                            <h2>You&rsquo;ve got mail!</h2>

                                            <p className="ws-lead">
                                                Look through all four emails before you start the quiz.
                                            </p>

                                            <div className="ws-progress" aria-hidden="true">
                                                <div
                                                    className="ws-progress-fill"
                                                    style={{
                                                        width: `${((seen + 1) / examples.length) * 100}%`
                                                    }}
                                                />
                                            </div>

                                            <div className="ws-email-frame" ref={frameRef}>
                                                <img
                                                    src={examples[slide]}
                                                    alt={`Example email ${slide + 1}`}
                                                    className={`ws-email-image${zoom ? ' zoomed' : ''}`}
                                                    onClick={() => setZoom(z => !z)}
                                                    onLoad={() => zoom && centre()}
                                                />
                                            </div>

                                            <div className="ws-carousel-nav">
                                                <button
                                                    onClick={() => goTo(slide - 1)}
                                                    disabled={slide === 0}
                                                >
                                                    ‹ Prev
                                                </button>

                                                <span>
                                                    Email {slide + 1} of {examples.length}
                                                </span>

                                                <button
                                                    onClick={() => goTo(slide + 1)}
                                                    disabled={slide === examples.length - 1}
                                                >
                                                    Next ›
                                                </button>
                                            </div>

                                            <div className="ws-actions">
                                                <button onClick={() => setZoom(z => !z)}>
                                                    {zoom ? 'Zoom out' : 'Zoom in'}
                                                </button>

                                                <button
                                                    onClick={() => setPhase('quiz')}
                                                    disabled={seen < examples.length - 1}
                                                >
                                                    Take the quiz
                                                </button>
                                            </div>
                                        </div>
                                    ) : !q ? (
                                        <p>No questions found for this challenge.</p>
                                    ) : (
                                        <div className="ws-quiz">
                                            <p className="ws-count">
                                                Question {index + 1} of {total}
                                            </p>

                                            {q.scenario && (
                                                <p className="ws-scenario">{q.scenario}</p>
                                            )}

                                            <h2 className="ws-prompt">{q.prompt}</h2>

                                            <div className="ws-options">
                                                {q.options.map((o, i) => {
                                                    const picked = tried.includes(i)
                                                    const state = picked
                                                        ? (o.correct ? 'right' : 'wrong')
                                                        : ''

                                                    return (
                                                        <div key={i} className={`ws-option ${state}`}>
                                                            <button
                                                                disabled={correct || picked}
                                                                onClick={() => {
                                                                    setTried(old => [...old, i])
                                                                }}
                                                            >
                                                                {o.text}
                                                            </button>

                                                            {picked && (
                                                                <p className="ws-feedback" role="status">
                                                                    {!o.correct && <strong>Not quite. </strong>}
                                                                    {o.feedback}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )
                                                })}
                                            </div>

                                            <div className="ws-actions">
                                                {isEmail && !correct && (
                                                    <button onClick={() => setPhase('learn')}>
                                                        ‹ Review the emails
                                                    </button>
                                                )}

                                                {correct && (
                                                    <button onClick={next}>
                                                        {index + 1 === total
                                                            ? 'Finish'
                                                            : 'Next question'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )
                                )}

                                {app === 'files' && (
                                    <>
                                        <h2>Documents / Security policy.txt</h2>

                                        <p>{challenge.intro}</p>

                                        <ul className="ws-takeaways">
                                            {(challenge.takeaways ?? [
                                                'Inspect sender domains and unexpected attachments.',
                                                'Be suspicious of urgent threats and requests for account details.',
                                                'Verify sensitive requests by going to the official site directly.'
                                            ]).map(t => (
                                                <li key={t}>{t}</li>
                                            ))}
                                        </ul>
                                    </>
                                )}

                                {app === 'terminal' && (
                                    <div className="ws-shell">
                                        {output.map((line, i) => (
                                            <div key={i}>{line}</div>
                                        ))}

                                        <form onSubmit={run}>
                                            <label>
                                                {name.toLowerCase()}:~${' '}

                                                <input
                                                    aria-label="Terminal command"
                                                    value={command}
                                                    onChange={e => setCommand(e.target.value)}
                                                />
                                            </label>

                                            <button>Run</button>
                                        </form>
                                    </div>
                                )}

                                {app === 'door' && (
                                    <>
                                        <h2>
                                            {done ? 'Access authorized' : 'Door locked'}
                                        </h2>

                                        <p>
                                            {done
                                                ? (
                                                    id === 'social_engineering'
                                                        ? 'Security clearance granted. Return to the room to see your result.'
                                                        : 'Return to the room and click the door to proceed.'
                                                )
                                                : `Complete ${challenge.title} first.`
                                            }
                                        </p>

                                        <div className="ws-actions">
                                            <button disabled={!done} onClick={onClose}>
                                                Return to room
                                            </button>
                                        </div>
                                    </>
                                )}

                            </div>
                        </section>
                    )}

                    {start && (
                        <div className="ws-start">
                            <strong>SecureScape OS</strong>

                            {apps.map(([a, l, t]) => (
                                <button key={a} onClick={() => open(a)}>
                                    <Icon type={t} />
                                    {l}
                                </button>
                            ))}
                        </div>
                    )}

                </div>

                <footer className="ws-taskbar">
                    <button onClick={() => setStart(v => !v)}>
                        <span className="ws-start-icon">⊞</span>
                        Start
                    </button>

                    {apps.slice(0, 3).map(([a, l, t]) => (
                        <button
                            key={a}
                            title={l}
                            aria-label={l}
                            onClick={() => open(a)}
                        >
                            <Icon type={t} />
                        </button>
                    ))}

                    <span className="ws-tray">
                        <b>●</b> Online　
                        {clock.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                        })}
                    </span>
                </footer>

            </div>
        </div>
    )
}