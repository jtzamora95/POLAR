import { useEffect } from 'react';
import { TabBar } from './components/TabBar';
import { GameProvider } from './hooks/useGame';
import { useRoute } from './router';
import Admin from './screens/Admin';
import Friends from './screens/Friends';
import Guess from './screens/Guess';
import Home from './screens/Home';
import Live from './screens/Live';
import Modes from './screens/Modes';
import Party from './screens/Party';
import Play from './screens/Play';
import Ranking from './screens/Ranking';
import Room from './screens/Room';
import Stats from './screens/Stats';
import Summary from './screens/Summary';

function Shell() {
  const { path, params, key } = useRoute();
  useEffect(() => { window.scrollTo(0, 0); }, [path]);

  let view;
  if (path === '/play') view = <Play params={params} routeKey={key} />;
  else if (path === '/party') view = <Party />;
  else if (path === '/live') view = <Live params={params} />;
  else if (path === '/guess') view = <Guess params={params} />;
  else if (path === '/modes') view = <Modes />;
  else if (path === '/summary') view = <Summary />;
  else if (path === '/ranking') view = <Ranking />;
  else if (path === '/stats') view = <Stats />;
  else if (path === '/friends') view = <Friends />;
  else if (path.startsWith('/friends/')) view = <Room code={path.split('/')[2]?.toUpperCase() ?? ''} params={params} />;
  else if (path === '/admin') view = <Admin />;
  else view = <Home />;

  return (
    <>
      {view}
      {path !== '/play' && path !== '/summary' && path !== '/guess' && path !== '/party' && path !== '/live' && <TabBar />}
    </>
  );
}

export default function App() {
  return (
    <GameProvider>
      <Shell />
    </GameProvider>
  );
}
