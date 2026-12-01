import { createBrowserRouter, useParams } from 'react-router';
import { Layout } from './Layout.tsx';
import { UiProvider } from './ui-state.tsx';
import { PageFor } from './pages.tsx';

function RouteParam() {
  const { id = 'home' } = useParams();
  return <PageFor route={id} />;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <UiProvider><Layout /></UiProvider>,
    children: [
      { index: true, element: <PageFor route="home" /> },
      { path: ':id', element: <RouteParam /> },
      { path: '*', element: <PageFor route="404" /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' });
