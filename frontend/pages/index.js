import { useEffect } from "react"
import AuthenticationStore from "../stores/authentication"

const IndexPage = props => {
  const auth = AuthenticationStore.useContainer();
  useEffect(() => {
    if (auth.isAuthenticated) {
      window.location.href = '/home';
    } else if (!auth.isPending) {
      window.location.href = '/login';
    }
  }, [auth.isAuthenticated, auth.isPending]);

  return null;
}

export default IndexPage;