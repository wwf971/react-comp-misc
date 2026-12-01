import { Fragment, useId, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined';
import { WhyDisabled } from './index.jsx';

// The controls of something drawn elsewhere, in the host's look (README.md#a-bar-of-controls): what a
// component would draw in a bar of its own (undo, a dialog of it, a switch of its way, a menu of what it
// leaves out), handed as data so that the host stands them with its own controls. A mode of a react-doc
// frontend object hands its bar so (react-doc: doc_page_impl_obj_frontend.md#its-bar-drawn-by-the-host);
// the bar knows nothing of who handed it, and no language: every word is the caller's.
//
//   controlList   [{ id, kind, group?, label, title?, Icon?, isDisabled?, disabledWhy? }, …], by kind:
//                   button   act({ anchorElement }); isIconOnly: its icon alone (its label said under the
//                            pointer); isPressed: a switch that is on
//                   choice   value, choiceList [{ value, label, title? }], set(value): one of a few, side by side
//                   menu     itemList [{ id, label, title?, Icon?, isDisabled?, disabledWhy?, act({ anchorElement }),
//                            actionList? [{ id, label, Icon, isDanger?, isDisabled?, disabledWhy?, act() }] }],
//                            emptyText: what the menu says when it holds nothing
//                 controls of one group stand together, a line between groups
//   message       what the bar says (a write refused), at its end; '' none
// A control greyed out says why (disabledWhy) under the pointer. act and set are the caller's: the bar
// only calls them, with the element the control stands at (a card opened under it)
export function ControlBar({ controlList = [], message = '', label }) {
  return (
    <Box role="toolbar" aria-label={label} sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, minWidth: 0 }}>
      {controlList.map((control, index) => (
        <Fragment key={control.id}>
          {index > 0 && (control.group ?? '') !== (controlList[index - 1].group ?? '') ? <Divider orientation="vertical" flexItem sx={{ my: 0.5 }} /> : null}
          <ControlOne control={control} />
        </Fragment>
      ))}
      {message ? <Typography variant="body2" color="error" role="alert" noWrap title={message} sx={{ minWidth: 0, maxWidth: 420 }}>{message}</Typography> : null}
    </Box>
  );
}

// what keeps a control from being used, said around it
function why(control, element) {
  return control.isDisabled && control.disabledWhy ? <WhyDisabled why={control.disabledWhy}>{element}</WhyDisabled> : element;
}

function ControlOne({ control }) {
  if (control.kind === 'choice') return <ControlChoice control={control} />;
  if (control.kind === 'menu') return <ControlMenu control={control} />;
  const { Icon } = control;
  const icon = Icon ? <Icon size={14} aria-hidden="true" /> : undefined;
  const act = (event) => control.act?.({ anchorElement: event.currentTarget });
  if (control.isIconOnly) {
    const button = (
      <Button size="small" variant="outlined" aria-label={control.label} aria-pressed={control.isPressed} disabled={control.isDisabled} onClick={act}
        sx={{ minWidth: 0, px: 0.75 }}>
        {icon}
      </Button>
    );
    return control.isDisabled ? why(control, button) : <Tooltip title={control.title || control.label} disableInteractive>{button}</Tooltip>;
  }
  const button = (
    <Button size="small" variant={control.isPressed ? 'contained' : 'outlined'} startIcon={icon} aria-pressed={control.isPressed} disabled={control.isDisabled} title={control.isDisabled ? undefined : control.title} onClick={act}>
      {control.label}
    </Button>
  );
  return why(control, button);
}

function ControlChoice({ control }) {
  const group = (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }} title={control.title}>
      <Typography variant="body2" color="text.secondary" noWrap>{control.label}</Typography>
      <ToggleButtonGroup size="small" exclusive value={control.value} disabled={control.isDisabled} aria-label={control.label}
        onChange={(event, value) => { if (value !== null && value !== control.value) control.set?.(value); }}>
        {control.choiceList.map((choice) => (
          <ToggleButton key={String(choice.value)} value={choice.value} title={choice.title} sx={{ py: 0.25, px: 1.25, textTransform: 'none' }}>{choice.label}</ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
  return why(control, group);
}

function ControlMenu({ control }) {
  const [anchor, anchorSet] = useState(null);
  const id = useId();
  const { Icon } = control;
  const itemList = control.itemList ?? [];
  const button = (
    <Button id={`${id}-button`} size="small" variant="outlined" startIcon={Icon ? <Icon size={14} aria-hidden="true" /> : undefined} endIcon={<ExpandMoreOutlined sx={{ fontSize: 16 }} />}
      aria-haspopup="menu" aria-expanded={Boolean(anchor)} aria-controls={anchor ? `${id}-menu` : undefined} disabled={control.isDisabled} title={control.isDisabled ? undefined : control.title}
      onClick={(event) => anchorSet(event.currentTarget)}>
      {control.label}
    </Button>
  );
  return (
    <>
      {why(control, button)}
      <Menu id={`${id}-menu`} anchorEl={anchor} open={Boolean(anchor)} onClose={() => anchorSet(null)} slotProps={{ list: { 'aria-labelledby': `${id}-button`, dense: true } }}>
        {itemList.length === 0 ? <MenuItem disabled>{control.emptyText || '—'}</MenuItem> : null}
        {itemList.map((item) => {
          const ItemIcon = item.Icon;
          return (
            <MenuItem key={item.id} disabled={item.isDisabled} title={item.isDisabled ? item.disabledWhy : item.title}
              onClick={() => { const anchorElement = anchor; anchorSet(null); item.act?.({ anchorElement }); }}>
              {ItemIcon ? <ListItemIcon><ItemIcon size={14} aria-hidden="true" /></ListItemIcon> : null}
              <ListItemText primary={item.label} />
              {(item.actionList ?? []).map((action) => {
                const ActionIcon = action.Icon;
                const actionButton = (
                  <IconButton size="small" edge="end" aria-label={action.label} color={action.isDanger ? 'error' : 'default'} disabled={action.isDisabled} sx={{ ml: 1 }}
                    onClick={(event) => { event.stopPropagation(); anchorSet(null); action.act?.(); }}>
                    {ActionIcon ? <ActionIcon size={14} aria-hidden="true" /> : action.label}
                  </IconButton>
                );
                return <Tooltip key={action.id} title={action.isDisabled ? action.disabledWhy || action.label : action.label} disableInteractive><span>{actionButton}</span></Tooltip>;
              })}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}
