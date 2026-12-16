// How a page, or what a place holds, is shown, at its top right (README.md#pieces): general
// purpose. A page of a
// resource in two modes, its overview and its details (pageModeListOf); many things as icons or as a
// list (viewModeListOf, the desk's view of a place); things read or changed where they are shown
// (editModeListOf: View / Edit, a state with both its sides in sight, never one button whose words
// could be the state or the action). The caller keeps the mode (and remembers it as it likes).
//
//   <PageModeSwitch value onChange label modeList isIconOnly? />
//   modeList    [{ value, label, icon, tip, disabledWhy }]: each a button with its icon and its words; tip what it
//               shows; disabledWhy: it cannot be chosen now, and why (under the pointer and to a screen reader)
//   label       what the switch is about, for a screen reader (How the thing is shown)
//   isIconOnly  each button its icon alone, its words its tooltip and its name (a bar with little room:
//               the view switch of a desk)
import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import HubOutlined from '@mui/icons-material/HubOutlined';
import ViewAgendaOutlined from '@mui/icons-material/ViewAgendaOutlined';
import GridViewOutlined from '@mui/icons-material/GridViewOutlined';
import ViewListOutlined from '@mui/icons-material/ViewListOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import { t } from './host.js';

// the two modes of a page, with what each shows of the resource said by its page
export const pageModeListOf = (overviewTip, detailTip) => [
  { value: 'overview', label: 'Overview', icon: HubOutlined, tip: overviewTip },
  { value: 'detail', label: 'Details', icon: ViewAgendaOutlined, tip: detailTip },
];

// the two ways of showing many things: each as an icon (ItemGallery, the tiles of a desk) or one a row
export const viewModeListOf = (iconTip = 'Each as an icon', listTip = 'One a row, in columns') => [
  { value: 'icon', label: 'Icons', icon: GridViewOutlined, tip: iconTip },
  { value: 'list', label: 'List', icon: ViewListOutlined, tip: listTip },
];

// the two ways of being in a place of things: reading them (nothing that changes them is shown) or
// changing them (an edit mode: making, naming, filing, ordering, removing). Its values 'view' and 'edit'
export const editModeListOf = (viewTip = 'Read: nothing is changed', editTip = 'Change things: make, rename, move, remove') => [
  { value: 'view', label: 'View', icon: VisibilityOutlined, tip: viewTip },
  { value: 'edit', label: 'Edit', icon: EditOutlined, tip: editTip },
];

export function PageModeSwitch({ value, onChange, label, modeList, isIconOnly = false, className }) {
  return (
    <ToggleButtonGroup exclusive size="small" className={className} value={value} onChange={(event, next) => { if (next) onChange(next); }} aria-label={t(label)}>
      {modeList.map(({ value: one, label: words, icon: Icon, tip, disabledWhy }) => {
        // a mode that cannot be chosen says why, as a greyed button does (WhyDisabled): the tooltip stands on a
        // span, since a disabled button takes no pointer
        if (disabledWhy && one !== value) {
          return (
            <Tooltip key={one} title={t(disabledWhy)} disableInteractive>
              <Box component="span" sx={{ display: 'inline-flex' }}>
                <ToggleButton value={one} disabled aria-label={`${t(words)}: ${t(disabledWhy)}`} sx={{ px: isIconOnly ? 1 : 1.25, py: isIconOnly ? undefined : 0.375, gap: 0.75, textTransform: 'none', fontSize: 13 }}>
                  <Icon sx={{ fontSize: 17 }} />{isIconOnly ? null : t(words)}
                </ToggleButton>
              </Box>
            </Tooltip>
          );
        }
        return isIconOnly ? (
          <Tooltip key={one} title={t(words)} disableInteractive>
            <ToggleButton value={one} aria-label={t(words)} sx={{ px: 1 }}><Icon sx={{ fontSize: 17 }} /></ToggleButton>
          </Tooltip>
        ) : (
          <ToggleButton key={one} value={one} title={t(tip)} sx={{ px: 1.25, py: 0.375, gap: 0.75, textTransform: 'none', fontSize: 13 }}><Icon sx={{ fontSize: 17 }} />{t(words)}</ToggleButton>
        );
      })}
    </ToggleButtonGroup>
  );
}
