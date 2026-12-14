import { observer } from 'mobx-react-lite';
import AccountMenu from './AccountMenu.jsx';

// The account control of the token sign-in flow (createAuthStore, comp_auth.md#authstatusbutton):
// AccountMenu with that flow's one entry of its own, going back to the sign-in page while the token
// is kept. Its events are the flow's words: 'go-login', 'sign-out'.
const AuthStatusButton = observer(function AuthStatusButton({
  data = {},
  config = {},
  onEvent,
}) {
  const username = `${data?.username ?? ''}`.trim();
  const isLoggedIn = data?.isLoggedIn === true;
  return (
    <AccountMenu
      data={{
        status: isLoggedIn ? 'signedIn' : 'signedOut',
        name: username || 'user',
        itemList: [{ id: 'go-login', label: 'Go to the sign-in page' }],
      }}
      config={{
        minWidth: 170,
        ...config,
      }}
      onEvent={(eventType, eventData) => {
        if (eventType === 'signIn') onEvent?.('go-login', {});
        if (eventType === 'signOut') onEvent?.('sign-out', {});
        if (eventType === 'itemClick') onEvent?.(`${eventData?.itemId ?? ''}`, eventData);
      }}
    />
  );
});

export default AuthStatusButton;
