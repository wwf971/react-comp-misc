import { useMemo } from 'react';
import { observer } from 'mobx-react-lite';
import PanelSide, { usePanelSide } from './PanelSide.jsx';
import PanelSideToggle from './PanelSideToggle.jsx';
import { createStorePanelSideExample } from './examplePanelSideStore.js';
import {
  Example,
  Explanation,
  Controls,
  ControlGroup,
  ControlItem,
  CompDemoArea,
  MessageAndOutputs,
  JsonDisplay,
} from '../../dev/demo/DemoLayout.jsx';
import './examplePanelSide.css';

const WIDTH_LIST = [
  { width: 380, label: 'A phone (380px)' },
  { width: 640, label: '640px' },
  { width: 900, label: '900px' },
];
const MODE_LIST = ['auto', 'inline', 'drawer'];

// Controlled: the host keeps the state (a PanelSideStore), the toggle stands in the host's bar above
// the PanelSide, a note chosen closes the drawer
export const ExamplePanelSide = observer(function ExamplePanelSide({ store }) {
  const storeLocal = useMemo(() => (store ? null : createStorePanelSideExample()), [store]);
  const storeUsed = store || storeLocal;
  const { side, noteChosen } = storeUsed;
  return (
    <Example title="PanelSide, its state kept by the host">
      <Explanation>
        The frame below stands for a window. Above 720px of its own width the list is beside the note; at or under it the list is a drawer:
        the toggle in the bar opens it, and a click on the dimmed note, Escape, a swipe to the left or choosing a note closes it.
      </Explanation>
      <Controls>
        <ControlGroup labelText="Frame">
          {WIDTH_LIST.map((one) => (
            <ControlItem key={one.width} labelText={one.label}>
              <input type="radio" name="panel-side-demo-width" checked={storeUsed.frameWidth === one.width} onChange={() => storeUsed.frameWidthSet(one.width)} />
            </ControlItem>
          ))}
        </ControlGroup>
        <ControlGroup labelText="Mode">
          {MODE_LIST.map((mode) => (
            <ControlItem key={mode} labelText={mode}>
              <input type="radio" name="panel-side-demo-mode" checked={storeUsed.mode === mode} onChange={() => storeUsed.modeSet(mode)} />
            </ControlItem>
          ))}
        </ControlGroup>
      </Controls>
      <CompDemoArea footText="PanelSideToggle is drawn only while the side is a drawer.">
        <div className="panel-side-demo-frame" style={{ width: storeUsed.frameWidth }}>
          <div className="panel-side-demo-bar">
            <PanelSideToggle data={side} config={{ labelOpen: 'Show the notes', labelClose: 'Hide the notes' }} onEvent={storeUsed.handleEvent} />
            <span className="panel-side-demo-bar-title">{noteChosen ? noteChosen.title : 'Notes'}</span>
          </div>
          <PanelSide
            data={side}
            config={{ mode: storeUsed.mode, sideWidth: 220, gap: 12, sideLabel: 'Notes', className: 'panel-side-demo-body', sideClassName: 'panel-side-demo-side' }}
            onEvent={storeUsed.handleEvent}
            compSide={(
              <div className="panel-side-demo-list" role="list">
                {storeUsed.noteList.map((note) => (
                  <button key={note.id} type="button" role="listitem" className="panel-side-demo-row" data-chosen={note.id === storeUsed.noteIdChosen ? '' : undefined} onClick={() => storeUsed.noteChoose(note.id)}>
                    {note.title}
                  </button>
                ))}
              </div>
            )}
          >
            <div className="panel-side-demo-main">
              {noteChosen ? <p>{noteChosen.text}</p> : <p className="panel-side-demo-muted">No note is chosen.</p>}
            </div>
          </PanelSide>
        </div>
      </CompDemoArea>
      <MessageAndOutputs>
        <JsonDisplay data={{ isOpen: side.isOpen, isNarrow: side.isNarrow, eventList: storeUsed.eventList }} />
      </MessageAndOutputs>
    </Example>
  );
});

// Uncontrolled: the PanelSide keeps whether it is open; the toggle stands under it (in the main area)
// and a choice in the side closes it through usePanelSide()
const NoteListUncontrolled = observer(function NoteListUncontrolled({ store }) {
  const panelSide = usePanelSide();
  return (
    <div className="panel-side-demo-list" role="list">
      {store.noteList.map((note) => (
        <button key={note.id} type="button" role="listitem" className="panel-side-demo-row" data-chosen={note.id === store.noteIdChosen ? '' : undefined}
          onClick={() => { store.noteChoose(note.id); panelSide?.close('choose'); }}>
          {note.title}
        </button>
      ))}
    </div>
  );
});

export const ExamplePanelSideUncontrolled = observer(function ExamplePanelSideUncontrolled({ store }) {
  const storeLocal = useMemo(() => (store ? null : createStorePanelSideExample()), [store]);
  const storeUsed = store || storeLocal;
  const { noteChosen } = storeUsed;
  return (
    <Example title="PanelSide keeping its own state">
      <Explanation>No data.isOpen: the component keeps it, open at first here (config.isOpenDefault). The toggle stands in the main area, under the PanelSide, and needs nothing given.</Explanation>
      <CompDemoArea>
        <div className="panel-side-demo-frame" style={{ width: 360 }}>
          <PanelSide
            config={{ isOpenDefault: true, sideWidth: 220, sideLabel: 'Notes', className: 'panel-side-demo-body', sideClassName: 'panel-side-demo-side' }}
            compSide={<NoteListUncontrolled store={storeUsed} />}
          >
            <div className="panel-side-demo-bar">
              <PanelSideToggle />
              <span className="panel-side-demo-bar-title">{noteChosen ? noteChosen.title : 'Notes'}</span>
            </div>
            <div className="panel-side-demo-main">
              {noteChosen ? <p>{noteChosen.text}</p> : <p className="panel-side-demo-muted">No note is chosen.</p>}
            </div>
          </PanelSide>
        </div>
      </CompDemoArea>
    </Example>
  );
});
