import { useEffect, useState } from 'react'
import { getChallenge } from '../challenges'
import { useGame } from '../GameContext'
import { completeChallenge } from '../progress'
import './Workstation.css'

const mail = [
 ['Account suspension','support@secure-account.example','Confirm your password within 30 minutes or your account will be suspended.','https://secure-account.example/verify',true,'Urgency, unfamiliar domain and credential request.'],
 ['Scheduled maintenance','it@securescape.example','Expected maintenance Friday at 6 PM. No action required.','',false,'Expected internal notice with no sensitive request.'],
 ['Payroll update','payroll@securescape-pay.example','Open the unexpected attachment and enable macros.','payroll.xlsm',true,'Lookalike domain and unexpected macro-enabled attachment.'],
 ['Team meeting','manager@securescape.example','Reminder of our scheduled meeting in room B.','',false,'Expected reminder without links or sensitive requests.']
]
const config = {email_phishing:['OFFICE-01','Email','mail'],weak_passwords:['VAULT-01','Passwords','lock'],social_engineering:['SERVER-01','Support Desk','mail']}
function Icon({type}) {
 return <svg viewBox="0 0 64 64" aria-hidden="true" className="ws-icon">{type==='mail'?<><rect x="5" y="12" width="54" height="40" rx="5" fill="#438fc7"/><path d="M7 15 32 36 57 15" fill="none" stroke="#d4efff" strokeWidth="3"/></>:type==='files'?<><path d="M3 14H27L34 22H61V54H3Z" fill="#dfb65b"/><path d="M3 24H61V54H3Z" fill="#f5d58b"/></>:type==='terminal'?<><rect x="3" y="10" width="58" height="44" rx="5" fill="#091318" stroke="#a1b8b4"/><path d="M13 23 23 32 13 41M29 41H44" fill="none" stroke="#71e4ad" strokeWidth="3"/></>:<><path d="M18 29V19a14 14 0 0 1 28 0v10" fill="none" stroke="#adc7ce" strokeWidth="7"/><rect x="9" y="26" width="46" height="33" rx="5" fill="#adc7ce"/><circle cx="32" cy="41" r="5" fill="#344e55"/></>}</svg>
}
export default function Workstation({id,onClose}) {
 const challenge=getChallenge(id), [name,label,icon]=config[id]
 const apps=[['puzzle',label,icon],['files','File Explorer','files'],['terminal','Terminal','terminal'],['door','Door Access','lock']]
 const {gameState,setGameState}=useGame()
 const done=gameState.progress.completedChallenges.includes(id)
 const [app,setApp]=useState(null),[start,setStart]=useState(false),[clock,setClock]=useState(new Date()),[selected,setSelected]=useState(0),[answers,setAnswers]=useState({}),[feedback,setFeedback]=useState(''),[index,setIndex]=useState(0),[tried,setTried]=useState([]),[score,setScore]=useState(0),[command,setCommand]=useState(''),[output,setOutput]=useState(['SecureScape shell — type help'])
 useEffect(()=>{const t=setInterval(()=>setClock(new Date()),1000);return()=>clearInterval(t)},[])
 useEffect(()=>{const h=e=>{if(e.key==='Escape'){if(app)setApp(null);else onClose()}};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h)},[app,onClose])
 function finish(points){setGameState(prev=>completeChallenge(prev,id,points))}
 function classify(value){const m=mail[selected];if(answers[selected])return;const correct=value===m[4];setFeedback((correct?'Correct. ':'Try again. ')+m[5]);if(correct){const next={...answers,[selected]:true};setAnswers(next);if(mail.every((_,i)=>next[i]))finish(100)}}
 const q=challenge.questions?.[index], correct=q&&tried.some(i=>q.options[i].correct)
 function next(){if(!correct||done)return;const points=score+(tried.length===1?100:50);setScore(points);if(index+1===challenge.questions.length)finish(points);else{setIndex(index+1);setTried([])}}
 function open(a){setApp(a);setStart(false)}
 function run(e){e.preventDefault();const c=command.trim().toLowerCase();const result=c==='help'?'Commands: help, status, clear':c==='status'?`${challenge.title}: ${done?'complete — access granted':'pending — access locked'}`:'Unknown command. Type help.';setOutput(old=>c==='clear'?[]:[...old,`> ${command}`,result]);setCommand('')}
 const m=mail[selected]
 return <div className="ws-overlay" role="dialog" aria-modal="true" aria-label={`${name} workstation`}><div className="ws-monitor"><div className="ws-top"><span>{name} · Workstation</span><button onClick={onClose}>Return to room ×</button></div><div className="ws-desktop"><div className="ws-wallpaper"><svg viewBox="0 0 100 110" aria-hidden="true"><path d="M50 4 91 20V55Q88 84 50 105 12 84 9 55V20Z"/><rect x="34" y="46" width="32" height="29" rx="4"/><path d="M40 46V34a10 10 0 0 1 20 0v12"/></svg><strong>SecureScape</strong><span>ENTERPRISE WORKSTATION</span></div><div className="ws-icons">{apps.map(([a,l,t])=><button key={a} onClick={()=>open(a)}><Icon type={t}/>{l}</button>)}</div>
 {app&&<section className="ws-window"><header><span>{apps.find(a=>a[0]===app)[1]}</span><button aria-label="Minimize" onClick={()=>setApp(null)}>—</button><button aria-label="Close application" onClick={()=>setApp(null)}>×</button></header><div className="ws-content">
 {app==='puzzle'&&(done?<><h2>Challenge complete</h2><p>Access authorized. Return to the room or open Door Access.</p><button onClick={()=>open('door')}>Door Access</button></>:id==='email_phishing'?<div className="ws-mail"><aside><h3>Inbox ({mail.length})</h3>{mail.map((msg,i)=><button key={i} className={selected===i?'active':''} onClick={()=>{setSelected(i);setFeedback('')}}>{answers[i]?'✓ ':''}{msg[0]}</button>)}</aside><article><h2>{m[0]}</h2><p>From: {m[1]}</p><hr/><p>{m[2]}</p>{m[3]&&<p>Destination / attachment: <code>{m[3]}</code></p>}<div className="ws-actions"><button disabled={answers[selected]} onClick={()=>classify(true)}>Report phishing</button><button disabled={answers[selected]} onClick={()=>classify(false)}>Mark legitimate</button></div><p role="status">{feedback|| (answers[selected]?'Classified correctly.':'Inspect the message before classifying.')}</p></article></div>:<><p>Question {index+1} of {challenge.questions.length}</p><p>{q.scenario}</p><h2>{q.prompt}</h2><div className="ws-options">{q.options.map((o,i)=><div key={i}><button disabled={correct||tried.includes(i)} onClick={()=>setTried(old=>[...old,i])}>{o.text}</button>{tried.includes(i)&&<p role="status">{o.feedback}</p>}</div>)}</div>{correct&&<button onClick={next}>{index+1===challenge.questions.length?'Finish':'Next question'}</button>}</>)}
 {app==='files'&&<><h2>Documents / Security policy.txt</h2><p>{challenge.intro}</p><ul>{(challenge.takeaways??['Inspect sender domains and unexpected attachments.','Verify sensitive requests through trusted channels.','Classify all four simulated messages.']).map(t=><li key={t}>{t}</li>)}</ul></>}
 {app==='terminal'&&<div className="ws-shell">{output.map((line,i)=><div key={i}>{line}</div>)}<form onSubmit={run}><label>{name.toLowerCase()}:~$ <input aria-label="Terminal command" value={command} onChange={e=>setCommand(e.target.value)}/></label><button>Run</button></form></div>}
 {app==='door'&&<><h2>{done?'Access authorized':'Door locked'}</h2><p>{done?(id==='social_engineering'?'Security clearance granted. Return to the room to see your result.':'Return to the room and click the door to proceed.'):`Complete ${challenge.title} first.`}</p><button disabled={!done} onClick={onClose}>Return to room</button></>}
 </div></section>}{start&&<div className="ws-start"><strong>SecureScape OS</strong>{apps.map(([a,l,t])=><button key={a} onClick={()=>open(a)}><Icon type={t}/>{l}</button>)}</div>}</div><footer className="ws-taskbar"><button onClick={()=>setStart(v=>!v)}><span className="ws-start-icon">⊞</span> Start</button>{apps.slice(0,3).map(([a,l,t])=><button key={a} title={l} aria-label={l} onClick={()=>open(a)}><Icon type={t}/></button>)}<span className="ws-tray"><b>●</b> Online　{clock.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span></footer></div></div>
}
