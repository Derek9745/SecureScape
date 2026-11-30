
import { useEffect } from 'react';
import './Load.css';

const saveSlots = [
  { id: '1', label: 'Save Slot 1' },
  { id: '2', label: 'Save Slot 2' },
  { id: '3', label: 'Save Slot 3' },
];

function SaveSlots({ onClose }) {

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className="loadOverlay">
      <div
        className="loadHUD"
        role="dialog"
        aria-modal="true"
        aria-labelledby="loadTitle"
      >
        <header className="loadHeader">
          <div>
            <h2>SECURESCAPE</h2>
            <span className="loadStatus">SAVE MANAGEMENT</span>
          </div>

          <button
            className="loadClose"
            onClick={onClose}
            aria-label="Close save menu"
          >
            ×
          </button>
        </header>

        <main className="loadContent">
          <div className="loadTitleRow">
            <div>
              <h3 id="loadTitle">Load / Save</h3>
              <p>Manage your game progress.</p>
            </div>
          </div>

          <section className="saveListContainer">
            {saveSlots.map((saveFile) => (
              <div key={saveFile.id} className="saveItem">
                <div className="saveSlotNumber">
                  {saveFile.id}
                </div>

                <div className="saveInfo">
                  <p className="saveLabel">{saveFile.label}</p>
                  <p className="saveDescription">
                    Default save slot
                  </p>
                </div>

                <div className="saveActions">
                  <button className="loadButton">
                    Load
                  </button>

                  <button className="saveButton">
                    Save
                  </button>
                </div>
              </div>
            ))}
          </section>
        </main>
      </div>
    </div>
  );
}

export default SaveSlots;
