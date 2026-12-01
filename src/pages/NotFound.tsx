import { Link } from 'react-router';
import { useUi } from '../app/ui-state.tsx';
import { Sheet } from '../components/Sheet.tsx';

export function NotFound() {
  const ui = useUi();
  return (
    <div className="page">
      <Sheet tb={{ title: 'Page not found', desc: 'The address does not match a page', number: 'ERR-404' }}>
        <header className="phead"><h1>Page not found</h1>
          <p className="lead">There is no page at this address. It may have been moved, or the link may be mistyped.</p></header>
        <div className="btnrow">
          <Link className="btn" to="/">Go to the home page</Link>
          <button type="button" className="btn ghost" onClick={() => ui.setSearchOpen(true)}>Search the site</button>
        </div>
      </Sheet>
    </div>
  );
}
