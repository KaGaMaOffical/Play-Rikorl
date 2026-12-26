import NewTradePage from "../../../components/newTradePage";

const UserTradeRoute = () => {
  return <NewTradePage />;
};

UserTradeRoute.getInitialProps = () => {
  return {
    title: "Trade - Rikorl",
  };
};

export default UserTradeRoute;
