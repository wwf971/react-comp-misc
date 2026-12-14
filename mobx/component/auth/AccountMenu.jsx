import { observer } from 'mobx-react-lite';
import ButtonWithDropDown from '../button/ButtonWithDropDown.jsx';
import './AccountMenu.css';

// Who is signed in, as ONE control (comp_auth.md#accountmenu): never a word of the state, a name and
// a button side by side.
//
//   signed in              [ (A) alice ⌄ ]   a click opens the menu:
//                            ┌───────────────────────┐
//                            │ alice                 │  who it is
//                            │ alice@example.com     │  detail: a line under the name
//                            ├───────────────────────┤
//                            │ the host's entries    │  itemList
//                            ├───────────────────────┤
//                            │ Sign out              │
//                            └───────────────────────┘
//   nobody signed in       [ Sign in ]        the same button, the same size: a click signs in
//   the session ended      [ Sign in again ]
//   being read             [ Reading… ]       greyed out
//
// The two states take the same place, in the same shape, so a bar does not change its layout when
// somebody signs in or out.
//
//   data     { status, name, detail, itemList }
//              status     'signedIn' | 'signedOut' | 'expired' (the session ended) | 'loading'
//              name       who is signed in, as the person signs in (a user name, an email)
//              detail     a line under the name in the menu (an email, where the account is); optional
//              itemList   the host's entries, between who it is and Sign out: [{ id, label, isDisabled?,
//                         title? }], label words or a node in the host's look
//   config   signInLabel ('Sign in'), signInAgainLabel ('Sign in again'), signOutLabel ('Sign out': words
//            or a node), loadingLabel ('Reading…'), isSignOutOffered (true), isDisabled, title (the tooltip
//            of the button; default: the name and the detail), minWidth of the menu (200), menuAlign
//            ('right'), className, buttonClassName (the host's button look in place of the default),
//            menuClassName, itemClassName
//   onEvent  ('signIn')                         the button of nobody signed in, or of a session that ended
//            ('signOut')                        Sign out chosen
//            ('itemClick', { itemId, item })    an entry of the host's chosen
//            ('openChange', { isOpen })
const ID_HEAD = 'account-menu-head';
const ID_RULE = 'account-menu-rule';
const ID_SIGN_OUT = 'account-menu-sign-out';

// the default look of the button: the one of ButtonWithDropDown (the shadcn/ui Button port, outline)
const BUTTON_CLASS_DEFAULT = 'button-with-dropdown-button-base shadcn-button shadcn-theme-scaled button-with-dropdown-button';

// the first letter of the name, whatever its script
export function accountInitialGet(name) {
  const first = Array.from(`${name ?? ''}`.trim())[0] ?? '';
  return first.toUpperCase();
}

function AccountMenuHead({ name, detail }) {
  return (
    <span className="account-menu-head">
      <span className="account-menu-head-name">{name}</span>
      {detail ? <span className="account-menu-head-detail">{detail}</span> : null}
    </span>
  );
}

function AccountMenuRule() {
  return <span className="account-menu-rule" role="separator" />;
}

function ChevronDown() {
  return (
    <svg className="account-menu-chevron" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3 4.5L6 7.5L9 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const AccountMenu = observer(function AccountMenu({ data = {}, config = {}, onEvent }) {
  const status = ['signedIn', 'signedOut', 'expired', 'loading'].includes(data?.status) ? data.status : 'signedOut';
  const name = `${data?.name ?? ''}`.trim();
  const detail = `${data?.detail ?? ''}`.trim();
  const itemList = Array.isArray(data?.itemList) ? data.itemList : [];
  const buttonClassName = `${config?.buttonClassName ?? ''}`.trim() || BUTTON_CLASS_DEFAULT;
  const className = `account-menu ${config?.className ?? ''}`.trim();
  const isDisabled = Boolean(config?.isDisabled);

  if (status !== 'signedIn') {
    const label = status === 'expired' ? config?.signInAgainLabel ?? 'Sign in again'
      : status === 'loading' ? config?.loadingLabel ?? 'Reading…'
        : config?.signInLabel ?? 'Sign in';
    return (
      <span className={className} data-status={status}>
        <button
          type="button"
          className={`${buttonClassName} account-menu-button`}
          data-variant="outline"
          data-size="default"
          data-sign-in={status === 'loading' ? undefined : ''}
          title={`${config?.title ?? ''}`.trim() || undefined}
          disabled={isDisabled || status === 'loading'}
          onClick={() => onEvent?.('signIn', {})}
        >
          {label}
        </button>
      </span>
    );
  }

  const isSignOutOffered = config?.isSignOutOffered !== false;
  const items = [
    { id: ID_HEAD, isContainer: true, comp: AccountMenuHead, compProps: { name: name || '—', detail } },
    ...(itemList.length > 0 ? [{ id: `${ID_RULE}-before`, isContainer: true, comp: AccountMenuRule }, ...itemList] : []),
    ...(isSignOutOffered ? [{ id: `${ID_RULE}-sign-out`, isContainer: true, comp: AccountMenuRule }, { id: ID_SIGN_OUT, label: config?.signOutLabel ?? 'Sign out' }] : []),
  ];
  const title = `${config?.title ?? ''}`.trim() || [name, detail].filter(Boolean).join(' · ');
  return (
    <ButtonWithDropDown
      data={{
        label: (
          <>
            <span className="account-menu-avatar" aria-hidden="true">{accountInitialGet(name) || '?'}</span>
            <span className="account-menu-name">{name || '—'}</span>
            <ChevronDown />
          </>
        ),
        items,
      }}
      config={{
        className,
        buttonClassName: `${buttonClassName} account-menu-button`,
        menuClassName: `account-menu-panel ${config?.menuClassName ?? ''}`.trim(),
        itemClassName: config?.itemClassName,
        menuAlign: config?.menuAlign === 'left' ? 'left' : 'right',
        minWidth: config?.minWidth ?? 200,
        isDisabled,
        title,
      }}
      onEvent={(eventType, eventData) => {
        if (eventType === 'openChange') {
          onEvent?.('openChange', eventData);
          return;
        }
        if (eventType !== 'itemClick') return;
        if (eventData?.itemId === ID_SIGN_OUT) {
          onEvent?.('signOut', {});
          return;
        }
        onEvent?.('itemClick', eventData);
      }}
    />
  );
});

export default AccountMenu;
