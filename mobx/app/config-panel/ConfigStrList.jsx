import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import CrossIcon from '../../icon/CrossIcon.jsx';
import PlusIcon from '../../icon/PlusIcon.jsx';
import styles from './Config.module.css';
import ConfigValueWarning from './ConfigValueWarning.jsx';
import {
  emitConfigEvent,
  getConfigComponentPath,
  getConfigValue,
  getIsConfigControlDisabled,
  joinConfigPath,
  useConfigRuntime
} from './ConfigUtils.jsx';

// A list of strings: one row per entry, each edited in place, a remove
// button per row, and an empty last row that adds an entry. An edit is
// committed on Enter or when the row is left (never per keystroke, since a
// list change is usually one request), as the whole new list:
// valueChangeAttempt { value: string[] }. Escape drops the typed text.
//   item.placeholder        text of the empty add row
//   item.isUnique           entries are kept unique (default true)
//   item.valueWarningGet(text, item)  a warning for one entry ('' for none),
//                           shown beside it while typing and after; the
//                           slot is always reserved, so it never shifts the row
const ConfigStrList = observer(({
  item,
  itemPath
}) => {
  const { data, config, onEvent } = useConfigRuntime();
  const compPath = getConfigComponentPath(config);
  const valueRaw = getConfigValue(data, item);
  const valueList = Array.isArray(valueRaw) ? valueRaw.map((entry) => String(entry)) : [];
  const isDisabled = getIsConfigControlDisabled(config, compPath, itemPath, item);
  const isUnique = item.isUnique !== false;
  // the text typed into a row and not committed yet, by row index
  // (valueList.length is the add row)
  const [draftByIndex, draftByIndexSet] = useState({});

  const listEmit = (valueNext) => {
    const compPathText = joinConfigPath(compPath);
    emitConfigEvent(onEvent, 'valueChangeAttempt', {
      compPath,
      compPathText,
      componentPath: compPath,
      componentPathText: compPathText,
      itemPath,
      itemPathText: joinConfigPath(itemPath),
      valueId: item.id,
      value: valueNext
    });
  };

  const draftSet = (index, text) => draftByIndexSet((draftPrev) => ({ ...draftPrev, [index]: text }));
  const draftDrop = (index) => draftByIndexSet((draftPrev) => {
    const { [index]: _dropped, ...draftRest } = draftPrev;
    return draftRest;
  });

  // an entry edited (index < length), added (index === length) or emptied
  const commit = (index) => {
    if (!(index in draftByIndex)) return;
    const text = draftByIndex[index].trim();
    draftDrop(index);
    let valueNext;
    if (index === valueList.length) {
      if (text === '') return;
      valueNext = [...valueList, text];
    } else if (text === '') {
      valueNext = valueList.filter((_entry, indexEntry) => indexEntry !== index);
    } else {
      if (text === valueList[index]) return;
      valueNext = valueList.map((entry, indexEntry) => (indexEntry === index ? text : entry));
    }
    if (isUnique) valueNext = valueNext.filter((entry, indexEntry) => valueNext.indexOf(entry) === indexEntry);
    listEmit(valueNext);
  };

  const remove = (index) => {
    draftDrop(index);
    listEmit(valueList.filter((_entry, indexEntry) => indexEntry !== index));
  };

  const keyDownHandle = (event, index) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commit(index);
    } else if (event.key === 'Escape') {
      draftDrop(index);
      event.currentTarget.blur();
    }
  };

  const rowRender = (index, valueText, isAddRow) => {
    const text = index in draftByIndex ? draftByIndex[index] : valueText;
    const warningText = typeof item.valueWarningGet === 'function' && text.trim() !== ''
      ? String(item.valueWarningGet(text.trim(), item) ?? '')
      : '';
    return (
      <div key={isAddRow ? 'add' : `entry:${index}`} className={styles.configStrListRow}>
        {typeof item.valueWarningGet === 'function' ? <ConfigValueWarning warningText={warningText} /> : null}
        <input
          type="text"
          value={text}
          placeholder={isAddRow ? (item.placeholder ?? 'add an entry') : ''}
          disabled={isDisabled}
          className={`${styles.configInput} ${styles.configStrListInput}`}
          aria-label={isAddRow ? `Add an entry to ${item.id}` : `Entry ${index + 1} of ${item.id}`}
          onChange={(event) => draftSet(index, event.target.value)}
          onKeyDown={(event) => keyDownHandle(event, index)}
          onBlur={() => commit(index)}
        />
        <button
          type="button"
          className={styles.configStrListButton}
          disabled={isDisabled}
          title={isAddRow ? 'Add the entry' : 'Remove the entry'}
          aria-label={isAddRow ? 'Add the entry' : `Remove entry ${index + 1}`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => (isAddRow ? commit(index) : remove(index))}
        >
          {isAddRow ? <PlusIcon size={11} /> : <CrossIcon size={11} />}
          {isAddRow ? 'Add' : 'Remove'}
        </button>
      </div>
    );
  };

  return (
    <div className={styles.configStrList}>
      {valueList.map((entry, index) => rowRender(index, entry, false))}
      {rowRender(valueList.length, '', true)}
    </div>
  );
});

ConfigStrList.displayName = 'ConfigStrList';

export default ConfigStrList;
