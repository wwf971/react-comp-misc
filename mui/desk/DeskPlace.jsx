import { Breadcrumbs, Chip, Link, Typography } from '@mui/material';
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined';
import CommitOutlined from '@mui/icons-material/CommitOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';

// What stands at the top of a place shown in a desk (../README.md#a-place): the way down to it,
// every step a click away; whether git keeps what it holds; how what it holds is drawn (a list or
// icons). A grid of cards (class desk-kit-card-grid) and the table and the icons of what a place
// holds are beside it (DeskTable.jsx, DeskIconGrid.jsx).

// the way down to the place: every step but the last a link (and a place to drop on)
//   stepList        [{ path, label, dropProps? }], the place shown last; dropProps: what makes a step take
//                   what is dragged (deskDropPropsGet), worked out in the caller's render
export function DeskPath({ stepList, onGo, label }) {
	return (
		<Breadcrumbs className="desk-kit-path" separator={<ChevronRightOutlined sx={{ fontSize: 15 }} />} aria-label={label}>
			{stepList.map((step, index) => (index === stepList.length - 1
				? <Typography key={step.path} variant="body2" color="text.primary" sx={{ fontWeight: 600 }}>{step.label}</Typography>
				: <Link key={step.path} className="desk-kit-drop" component="button" type="button" variant="body2" underline="hover" color="text.secondary" onClick={() => onGo(step.path)} {...(step.dropProps ?? {})}>{step.label}</Link>))}
		</Breadcrumbs>
	);
}

// whether git keeps a place: a lock for what it keeps out, a branch for what it tracks (the words
// are the caller's)
export function DeskGitChip({ isGitIgnored, label }) {
	return <Chip icon={isGitIgnored ? <LockOutlined sx={{ fontSize: 12 }} /> : <CommitOutlined sx={{ fontSize: 12 }} />} label={label} />;
}

// how what a place holds is drawn, rows of a table or tiles with large icons, is PageModeSwitch of the
// kit (../PageModeSwitch.jsx) with isIconOnly and its modes viewModeListOf
