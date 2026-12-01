// Which order a list is shown in (README.md#order), beside the switch of its view: the person's own
// order (given by dragging, kept as ranks) or sorted by one of its columns, either way up. General
// purpose: the caller offers the orders of its list (list-order.js), keeps the one chosen and sorts by
// it (orderApply).
//
//   <OrderSwitch value={order} onChange={orderSet} modeList label className? menuClassName? />
//   value       { mode, isDescending }
//   modeList    [{ id, label, tip? }] in the caller's words; ORDER_RANK is the person's own order
//   label       what is put in order, for a screen reader (How the figures are ordered)
import { useState } from 'react';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import Check from '@mui/icons-material/Check';
import SwapVert from '@mui/icons-material/SwapVert';
import { ORDER_RANK, orderOf } from './list-order.js';
import { t } from './host.js';

export function OrderSwitch({ value, onChange, modeList, label = 'How the list is ordered', className, menuClassName }) {
	const [anchor, anchorSet] = useState(null);
	const order = orderOf(value, modeList);
	const mode = modeList.find((one) => one.id === order.mode);
	const isRank = order.mode === ORDER_RANK;
	const choose = (next) => {
		anchorSet(null);
		onChange(orderOf(next, modeList));
	};
	const tip = mode?.tip ? t(mode.tip) : t('Ordered by {mode}', { mode: t(mode?.label ?? '') });
	return (
		<>
			<Tooltip title={tip} disableInteractive>
				<Button variant="text" className={className} onClick={(event) => anchorSet(event.currentTarget)} aria-haspopup="menu" aria-label={`${t(label)}: ${t(mode?.label ?? '')}`}
					startIcon={<SwapVert sx={{ fontSize: 17 }} />}
					endIcon={isRank ? undefined : order.isDescending ? <ArrowDownward sx={{ fontSize: 14 }} /> : <ArrowUpward sx={{ fontSize: 14 }} />}
					sx={{ textTransform: 'none', color: 'text.secondary' }}>
					{t(mode?.label ?? '')}
				</Button>
			</Tooltip>
			<Menu open={Boolean(anchor)} anchorEl={anchor} onClose={() => anchorSet(null)} slotProps={{ paper: { className: menuClassName } }}>
				{modeList.map((one) => (
					<MenuItem key={one.id} selected={one.id === order.mode} onClick={() => choose({ mode: one.id, isDescending: one.id === order.mode ? order.isDescending : false })}>
						<ListItemIcon>{one.id === order.mode ? <Check sx={{ fontSize: 16 }} /> : null}</ListItemIcon>
						<ListItemText primary={t(one.label)} secondary={one.tip ? t(one.tip) : undefined} slotProps={{ secondary: { sx: { fontSize: 11 } } }} />
					</MenuItem>
				))}
				<Divider />
				{[false, true].map((isDescending) => (
					<MenuItem key={String(isDescending)} disabled={isRank} selected={!isRank && order.isDescending === isDescending} onClick={() => choose({ mode: order.mode, isDescending })}>
						<ListItemIcon>{isDescending ? <ArrowDownward sx={{ fontSize: 16 }} /> : <ArrowUpward sx={{ fontSize: 16 }} />}</ListItemIcon>
						<ListItemText primary={t(isDescending ? 'Descending' : 'Ascending')}
							secondary={isRank && isDescending ? t('The order given by dragging has no other way up') : undefined} slotProps={{ secondary: { sx: { fontSize: 11 } } }} />
					</MenuItem>
				))}
			</Menu>
		</>
	);
}
