import { Link } from 'react-router-dom';
import './Load.css';

const saveSlots = [
  { id: '1', label: 'Save Slot 1' },
  { id: '2', label: 'Save Slot 2' },
  { id: '3', label: 'Save Slot 3' },
];

function SaveSlots() {
  return (
    <div className="loadPage">
      <header className="loadHeader">
        <h1>Securescape</h1>

        <Link to="/App" className="loadBackButton">
          Back to main
        </Link>
      </header>

      <main className="loadContent">
        <h2>Load / Save</h2>
        <p className="loadSubtitle">Choose a save slot.</p>

        <section className="saveListContainer">
          {saveSlots.map((saveFile) => (
            <div key={saveFile.id} className="saveItem">
              <div className="saveInfo">
                <p className="saveLabel">{saveFile.label}</p>
                <p className="saveDescription">Default save slot</p>
              </div>

              <div className="saveActions">
                <button className="loadButton">Load file</button>
                <button className="saveButton">Save game</button>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

export default SaveSlots;