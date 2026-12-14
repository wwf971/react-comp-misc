import { useEffect, useRef, useState } from 'react';
import CopyIcon from '../../icon/CopyIcon.jsx';
import './CopyButton.css';

// A button that copies a text, and says for a moment that it did: a check and "Copied" in its own
// place, or "Not copied" (its title saying why) where the browser refused. It never shows the text.
//
//   <CopyButton data={{ text }} config={{ label, className, title }} onEvent={(type, data) => …} />
//
//   data.text           the text copied
//   config.textGet      async () -> the text, asked at the click instead of data.text: a value the
//                       page does not keep (a key asked of a service when it is copied). '' or
//                       nothing: nothing is copied and nothing is said (the caller says why)
//   config.label        what the button says ('Copy'); labelDone ('Copied'), labelFail ('Not copied')
//   config.isLabelShown false: the icon alone (its label is its title and its name for a reader)
//   config.title        what it says under the pointer
//   config.isDisabled   it cannot be pressed; config.title says why
//   config.className    the host's look of a button, beside copy-button
//   config.holdMs       how long "Copied" stays (1400)
//   onEvent             ('copyDone', { text }) | ('copyFail', { message })
//
// A click on it is its own: it never reaches what the button stands in (a row of a table).
// The clipboard of the browser is asked first; where there is none (a page over plain http),
// a selection is copied the older way.

const STATE_IDLE = 'idle';
const STATE_DONE = 'done';
const STATE_FAIL = 'fail';

async function clipboardWrite(text) {
	if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
		await navigator.clipboard.writeText(text);
		return;
	}
	const area = document.createElement('textarea');
	area.value = text;
	area.setAttribute('readonly', '');
	area.style.position = 'fixed';
	area.style.opacity = '0';
	area.style.pointerEvents = 'none';
	document.body.appendChild(area);
	area.select();
	try {
		if (!document.execCommand('copy')) throw new Error('this browser lets no page write the clipboard here');
	} finally {
		area.remove();
	}
}

function CheckMark({ size }) {
	return (
		<svg className="icon copy-button-check" width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
			<path d="M3 8.5l3.2 3.2L13 4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

const CopyButton = ({ data = {}, config = {}, onEvent }) => {
	const {
		textGet, label = 'Copy', labelDone = 'Copied', labelFail = 'Not copied', isLabelShown = true,
		title = '', isDisabled = false, className = '', holdMs = 1400, iconSize = 13,
	} = config;
	const [state, stateSet] = useState({ status: STATE_IDLE, message: '' });
	const timerRef = useRef(0);
	useEffect(() => () => clearTimeout(timerRef.current), []);

	const say = (status, message = '') => {
		clearTimeout(timerRef.current);
		stateSet({ status, message });
		timerRef.current = setTimeout(() => stateSet({ status: STATE_IDLE, message: '' }), holdMs);
	};

	const copy = async (event) => {
		event.stopPropagation();
		let text = data.text;
		try {
			if (typeof textGet === 'function') text = await textGet();
			if (text === undefined || text === null || text === '') return;
			await clipboardWrite(String(text));
			say(STATE_DONE);
			onEvent?.('copyDone', { text: String(text) });
		} catch (error) {
			const message = error?.message || String(error);
			say(STATE_FAIL, message);
			onEvent?.('copyFail', { message });
		}
	};

	const labelNow = state.status === STATE_DONE ? labelDone : state.status === STATE_FAIL ? labelFail : label;
	const titleNow = state.status === STATE_FAIL ? `${labelFail}: ${state.message}` : title || label;
	return (
		<button
			type="button"
			className={`copy-button${className ? ` ${className}` : ' is-plain'}`}
			data-state={state.status}
			title={titleNow}
			aria-label={isLabelShown ? undefined : labelNow}
			disabled={isDisabled}
			onClick={(event) => void copy(event)}
			onMouseDown={(event) => event.stopPropagation()}
		>
			{state.status === STATE_DONE ? <CheckMark size={iconSize} /> : <CopyIcon size={iconSize} />}
			{isLabelShown ? (
				<span className="copy-button-label">
					{/* every word it may say, in one place: the button keeps the width of the longest */}
					{[[STATE_IDLE, label], [STATE_DONE, labelDone], [STATE_FAIL, labelFail]].map(([status, text]) => (
						<span key={status} data-shown={state.status === status ? '' : undefined} aria-hidden={state.status === status ? undefined : 'true'}>{text}</span>
					))}
				</span>
			) : null}
			{/* said to a screen reader as it happens */}
			<span className="copy-button-live" aria-live="polite">{state.status === STATE_IDLE ? '' : labelNow}</span>
		</button>
	);
};

export default CopyButton;
