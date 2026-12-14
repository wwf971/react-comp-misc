import { makeAutoObservable } from 'mobx';
import { createPanelSideStore } from './panelSideStore.js';

// Ui state of the PanelSide demo: how wide its frame is, the mode, the note chosen, and the state of
// the side kept by the host (a PanelSideStore), with what the component last reported.
const NOTE_LIST = [
  { id: 'n1', title: 'Groceries', text: 'Rice, eggs, spinach, two lemons.' },
  { id: 'n2', title: 'Trip in May', text: 'Trains booked; the second night is still open.' },
  { id: 'n3', title: 'Reading list', text: 'Three books started, one finished.' },
  { id: 'n4', title: 'Ideas for the garden', text: 'A bench under the maple, more shade for the herbs.' },
  { id: 'n5', title: 'Questions for the meeting', text: 'Who keeps the minutes; when the next one is.' },
];

class StorePanelSideExample {
  frameWidth = 380;

  mode = 'auto';

  noteIdChosen = '';

  eventList = [];

  side = createPanelSideStore({ isOpen: false });

  constructor() {
    makeAutoObservable(this, { side: false }, { autoBind: true });
  }

  get noteList() {
    return NOTE_LIST;
  }

  get noteChosen() {
    return NOTE_LIST.find((note) => note.id === this.noteIdChosen) ?? null;
  }

  // what the component and its toggle report: kept by the side's store, listed here
  handleEvent(eventType, eventData = {}) {
    this.eventList = [{ eventType, eventData }, ...this.eventList].slice(0, 6);
    return this.side.handleEvent(eventType, eventData);
  }

  frameWidthSet(width) {
    this.frameWidth = width;
  }

  modeSet(mode) {
    this.mode = mode;
  }

  // a note chosen in the drawer closes it: the host does it
  noteChoose(noteId) {
    this.noteIdChosen = noteId;
    this.side.close();
  }
}

export function createStorePanelSideExample() {
  return new StorePanelSideExample();
}
