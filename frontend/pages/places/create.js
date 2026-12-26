import GameRules from "../../components/GameRules";
import CreateGame from "../../components/createGame";

const CreateGamePage = () => {
    return <><GameRules /><CreateGame /></>
}

export const getStaticProps = () => {
    return {
        props: {
            title: 'Create Game - Rikorl',
        },
    };
};

export default CreateGamePage;