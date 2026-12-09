// A logic expression, edited (logic-expr.js): leaves joined by groups
// (all of, any of, not), nested as deep as needed. The editor knows the groups only; a leaf is
// drawn and edited by its owner (renderLeaf), and made by it (leafNew). An editor of a filter of
// rows, or of a rule matching records, is this one with leaves of its own.
//
//   <LogicEditor value onChange renderLeaf leafNew leafAddLabel? emptyText? groupEmptyText? topAction? depthMax? />
//     value          the expression as edited: a group at the top (logicEditStart / logicEditEnd)
//     renderLeaf     ({ leaf, onChange(next), onRemove() }) => the row of one leaf
//     leafNew        () => a new leaf, as the owner starts one
//     leafAddLabel   the words of the button adding a leaf (Condition, Column, ...)
//     emptyText      said at the top when it holds nothing; groupEmptyText: in a group of nothing
//     topAction      more buttons at the right of the top row (what an owner adds at once: a preset)
//
// A level is told from the one above by a rule at its left and a step in, never by a box in a box.
// A not holds one item: while it does, nothing more is added to it (the buttons say why), and a group
// of several switched to not keeps them in a group inside it (logicOpSet), so its meaning is never
// in doubt.
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddOutlined from '@mui/icons-material/AddOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import { t } from './host.js';
import { ActionButton } from './index.jsx';
import { LOGIC_HINT, LOGIC_LABEL, LOGIC_NOT_PROBLEM, LOGIC_OP_LIST, logicIsGroup, logicOpSet } from './logic-expr.js';

export function LogicEditor({ value, onChange, renderLeaf, leafNew, leafAddLabel = 'Condition', emptyText = 'Nothing yet: it always holds.', groupEmptyText = 'An empty group always holds.', topAction = null, depthMax = 6 }) {
  const option = { renderLeaf, leafNew, leafAddLabel, emptyText, groupEmptyText, depthMax };
  return <LogicGroup node={value} onChange={onChange} option={option} depth={0} topAction={topAction} />;
}

function LogicGroup({ node, onChange, onRemove, option, depth, topAction = null }) {
  const itemList = node.itemList ?? [];
  const itemSet = (index, item) => onChange({ ...node, itemList: itemList.map((one, at) => (at === index ? item : one)) });
  const itemRemove = (index) => onChange({ ...node, itemList: itemList.filter((_, at) => at !== index) });
  const itemAdd = (item) => onChange({ ...node, itemList: [...itemList, item] });
  const isNot = node.op === 'not';
  // a not holding its item takes no other: where several are negated, they go in a group inside it
  const fullWhy = !isNot || !itemList.length ? ''
    : logicIsGroup(itemList[0]) && itemList.length === 1 ? t('NOT takes exactly one item: add to the group inside it.')
      : t('NOT takes exactly one item. To negate several: choose All of or Any of, add them, then choose Not again.');
  const emptySaid = depth === 0 ? option.emptyText : isNot ? 'Add the one item it negates.' : option.groupEmptyText;
  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.5, minHeight: 30 }}>
        <ToggleButtonGroup exclusive size="small" value={node.op} onChange={(event, op) => op && onChange(logicOpSet(node, op))} aria-label={t('How the items are joined')}>
          {LOGIC_OP_LIST.map((op) => (
            <ToggleButton key={op} value={op} title={t(LOGIC_HINT[op])} sx={{ textTransform: 'none', px: 1.25, py: 0.125, fontSize: 12.5 }}>{t(LOGIC_LABEL[op])}</ToggleButton>
          ))}
        </ToggleButtonGroup>
        <ActionButton size="small" icon={<AddOutlined />} disabled={Boolean(fullWhy)} disabledWhy={fullWhy} onClick={() => itemAdd(option.leafNew())}>{option.leafAddLabel}</ActionButton>
        {depth < option.depthMax && <ActionButton size="small" icon={<AddOutlined />} disabled={Boolean(fullWhy)} disabledWhy={fullWhy}
          onClick={() => itemAdd({ op: node.op === 'and' ? 'or' : 'and', itemList: [option.leafNew()] })}>Group</ActionButton>}
        {topAction}
        {itemList.length === 0 && <Typography variant="body2" color="text.secondary">{t(emptySaid)}</Typography>}
        {isNot && itemList.length > 1 && <Typography variant="body2" color="error">{t(LOGIC_NOT_PROBLEM)}</Typography>}
        <Box sx={{ flex: 1 }} />
        {onRemove && <Tooltip title={t('Remove the group')} disableInteractive><IconButton size="small" aria-label={t('Remove the group')} onClick={onRemove}><CloseOutlined sx={{ fontSize: 16 }} /></IconButton></Tooltip>}
      </Stack>
      {itemList.length > 0 && (
        <Stack spacing={0.75} sx={{ mt: 0.75, ml: 0.75, pl: 1.5, borderLeft: 2, borderColor: 'divider' }}>
          {itemList.map((item, index) => (logicIsGroup(item)
            ? <LogicGroup key={index} node={item} onChange={(next) => itemSet(index, next)} onRemove={() => itemRemove(index)} option={option} depth={depth + 1} />
            : <Box key={index}>{option.renderLeaf({ leaf: item, onChange: (next) => itemSet(index, next), onRemove: () => itemRemove(index) })}</Box>))}
        </Stack>
      )}
    </Box>
  );
}
