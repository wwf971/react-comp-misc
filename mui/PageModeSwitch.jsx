// How a page, or what a place holds, is shown, at its top right (README.md#pieces): general
// purpose. A page of a
// resource in two modes, its overview and its details (pageModeListOf); many things as icons or as a
// list (viewModeListOf, the desk's view of a place). The caller keeps the mode (and
// remembers it as it likes).
//
//   <PageModeSwitch value onChange label modeList isIconOnly? />
//   modeList    [{ value, label, icon, tip }]: each a button with its icon and its words; tip what it shows
//   label       what the switch is about, for a screen reader (How the thing is shown)
//   isIconOnly  each button its icon alone, its words its tooltip and its name (a bar with little room:
//               the view switch of a desk)
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import HubOutlined from '@mui/icons-material/HubOutlined';
import ViewAgendaOutlined from '@mui/icons-material/ViewAgendaOutlined';
import GridViewOutlined from '@mui/icons-material/GridViewOutlined';
import ViewListOutlined from '@mui/icons-material/ViewListOutlined';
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

export function PageModeSwitch({ value, onChange, label, modeList, isIconOnly = false, className }) {
  return (
    <ToggleButtonGroup exclusive size="small" className={className} value={value} onChange={(event, next) => { if (next) onChange(next); }} aria-label={t(label)}>
      {modeList.map(({ value: one, label: words, icon: Icon, tip }) => (isIconOnly ? (
        <Tooltip key={one} title={t(words)} disableInteractive>
          <ToggleButton value={one} aria-label={t(words)} sx={{ px: 1 }}><Icon sx={{ fontSize: 17 }} /></ToggleButton>
        </Tooltip>
      ) : (
        <ToggleButton key={one} value={one} title={t(tip)} sx={{ px: 1.25, py: 0.375, gap: 0.75, textTransform: 'none', fontSize: 13 }}><Icon sx={{ fontSize: 17 }} />{t(words)}</ToggleButton>
      )))}
    </ToggleButtonGroup>
  );
}
