import {useLayoutYear} from '../../../lib/layoutYear'
import auth from '../../../stores/authentication'
import { useEffect } from "react";
import UserInventoryStore from "../stores/userInventoryStore"
import {createUseStyles} from "react-jss";
import CategorySelection from "./categorySelection";
import InventoryGrid from "./inventoryGrid";
import {getUserInfo} from "../../../services/users";

const useStyles = createUseStyles({
  title: {
    fontSize: '48px',
    fontWeight: 300,
    color: 'var(--text-color-primary)',
  },
  container: {
    background: 'var(--background-color)',
  }
})

const Container = props => {
  const store = UserInventoryStore.useContainer();
  const s = useStyles();
  const [year]=useLayoutYear()
  const modern=+year>=2021
  const own=Number(auth.useContainer().userId)===Number(props.userId)
  useEffect(() => {
    store.setMode(props.mode);
    store.setUserId(props.userId);

    if (!props.userId) return;
    getUserInfo({userId: props.userId}).then(data => store.setUserInfo(data));
    store.requestInventory(props.mode, props.userId, store.category.value, '');
  }, [props]);

  return <div className={'container ' + s.container+(modern?' rk-inventory':'')}>
    <div className='row'>
      <div className='col-12'>
        <h1 className={s.title}>{modern&&own?'My':(store.userInfo?.name||'')+"'s"} {props.mode}</h1>
      </div>
      <CategorySelection modern={modern}/>
      <InventoryGrid modern={modern}/>
    </div>
  </div>
}

export default Container;