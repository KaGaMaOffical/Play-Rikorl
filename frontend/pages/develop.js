import {useLayoutYear} from "../lib/layoutYear";
import GameRules from "../components/GameRules";
import { useRouter } from "next/router";
import Develop from "../components/develop";
import t from "../lib/t";
import LibraryStore from "../stores/libraryPage";

const DevelopPage = props => {
  const router = useRouter();
  const [year]=useLayoutYear();
  const id = t.string(router.query['View']);

  return <LibraryStore.Provider>
    <GameRules onEntry={!router.query.View && !router.query.classic} />
    <Develop modern={+year>=2021 && !router.query.classic} id={parseInt(id, 10) || 0} />
  </LibraryStore.Provider>
}

DevelopPage.getInitialProps = () => {
  return {
    title: 'Develop - Rikorl',
  }
}

export default DevelopPage;
