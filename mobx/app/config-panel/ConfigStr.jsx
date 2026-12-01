import React from 'react';
import { observer } from 'mobx-react-lite';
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

const ConfigStr = observer(({
  item,
  itemPath
}) => {
  const { data, config, onEvent } = useConfigRuntime();
  const compPath = getConfigComponentPath(config);
  const value = getConfigValue(data, item);
  const isDisabled = getIsConfigControlDisabled(config, compPath, itemPath, item);

  const handleChange = (e) => {
    const compPathText = joinConfigPath(compPath);
    emitConfigEvent(onEvent, 'valueChangeAttempt', {
      compPath,
      compPathText,
      componentPath: compPath,
      componentPathText: compPathText,
      itemPath,
      itemPathText: joinConfigPath(itemPath),
      valueId: item.id,
      value: e.target.value
    });
  };

  const input = (
    <input
      type="text"
      value={value}
      onChange={handleChange}
      disabled={isDisabled}
      className={styles.configInput}
    />
  );
  // item.valueWarningGet(text, item): a warning beside the value ('' for
  // none), in a slot that is always reserved, so it never shifts the field
  if (typeof item.valueWarningGet !== 'function') return input;
  const text = String(value ?? '').trim();
  const warningText = text === '' ? '' : String(item.valueWarningGet(text, item) ?? '');
  return (
    <span className={styles.configStrWithWarning}>
      <ConfigValueWarning warningText={warningText} />
      {input}
    </span>
  );
});

ConfigStr.displayName = 'ConfigStr';

export default ConfigStr;
