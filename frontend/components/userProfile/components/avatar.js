import m from "../modern.module.css";
import {getItemDetails} from "../../../services/catalog";
import { useEffect, useRef, useState } from "react";
import { createUseStyles } from "react-jss"
import { getAvatar } from "../../../services/avatar";
import { getItemUrl } from "../../../services/catalog";
import ItemImage from "../../itemImage";
import PlayerImage from "../../playerImage"
import Subtitle from "./subtitle"
import Link from "../../link";
import { getAssetRestrictions } from "../../../services/develop";
import { Thumbnail3DHandler } from "../../thumbnail3D";
import UserProfileStore from "../stores/UserProfileStore";
import ActionButton from "../../actionButton";
import useButtonStyles from "../../../styles/buttonStyles";
import FeedbackStore from "../../../stores/feedback";
import { FeedbackType } from "../../../models/feedback";

const useAvatarStyles = createUseStyles({
    avatarImageWrapper: {
        maxWidth: '300px',
        margin: '0 auto',
        display: 'block',
    },
    assetContainerCard: {
        background: '#3b7599',
        height: '100%',
        borderRadius: 0,
        border: '0!important'
    },
    avatarImageCard: {
        borderRadius: 0,
        border: 0,
        position: "relative",
        minHeight: 300,
        backgroundColor: 'var(--white-color)',
    },
    pagination: {
        textAlign: 'center',
        marginBottom: 0,
        color: 'white',
        fontSize: '28px',
        fontFamily: 'serif',
        '&>span': {
            cursor: 'pointer',
        }
    },
    disabledPagination: {},
    restrictionsContainer: {
        position: 'absolute',
        bottom: -3,
        left: -3,
        overflow: 'hidden',
        borderBottomLeftRadius: 10.5,
    },
    
    thumbnail3DButtonContainer: {
        display: 'flex',
        position: 'absolute',
        top: 15,
        right: 15,
        zIndex: 3,
    },
    thumbnail3DButton: {
        padding: 9,
        fontSize: "18px!important",
        lineHeight: "100%!important",
        minHeight: 32,
    },
    avatarImageSpinner: {
        display: 'flex',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        top: 0,
        height: '100%',
        width: '100%',
        zIndex: 2,
    },
});

const Avatar = props => {
    const s = useAvatarStyles();
    const buttonStyles = useButtonStyles();
    const { userId } = props;
    const rail = useRef(null);
    const assetsLimit = 8;
    const [assets, setAssets] = useState(null);
    const [selectedAssets, setSelectedAssets] = useState(null);
    const [assetPages, setAssetPages] = useState(1);
    const [assetPage, setAssetPage] = useState(1);
    
    const store = UserProfileStore.useContainer();
    const feedback = FeedbackStore.useContainer();
    
    const [thumbType, setThumbType] = useState(0);
    const [is3DReady, set3DReady] = useState(false);
    /** @type RefObject<HTMLElement> */
    const canvasParentRef = useRef(null);
    const [thumb3D, setThumb3D] = useState(new Thumbnail3DHandler());
    
    useEffect(() => {
        let cancelled = false;

        async function run() {
            let avatar = await getAvatar({ userId });
            if (!Array.isArray(avatar?.assets)) { if(!cancelled) setAssets([]); return; }
            let assetIds = avatar.assets.map(d => d.id);
            if (props.modern) {
                if (cancelled) return;
                setAssets(avatar.assets);
                const result = await getItemDetails(assetIds).catch(()=>null);
                if (!cancelled && result?.data?.data) setAssets(avatar.assets.map(v=>({...v,...result.data.data.find(item=>item.id===v.id)})));
                return;
            }
            let assetRestrictions = await getAssetRestrictions(assetIds);
            if (cancelled) return;

            let avatarAssets = avatar.assets.map(asset => {
                let restriction = assetRestrictions.find(d => d.assetId === asset.id);
                return {
                    ...asset,
                    isLimited: restriction?.isLimited,
                    isLimitedUnique: restriction?.isLimitedUnique,
                };
            });
            setAssets(avatarAssets);
            setSelectedAssets(avatarAssets.slice(0, assetsLimit));
            setAssetPage(1);
            setAssetPages(Math.ceil(avatarAssets.length / assetsLimit));
        }

        run().catch(()=>{ if(!cancelled) setThumbType(0); });

        return () => {
            cancelled = true;
        };
    }, [userId]);
    
    useEffect(() => {
        let cancelled = false;
        const set3DReadyIfActive = value => {
            if (!cancelled) set3DReady(value);
        };

        async function run() {
            if (thumbType === 1 && !store?.userAv3D?.camera) {
                await thumb3D.Stop();
                if (cancelled) return;

                feedback.addFeedback("3D Render not available, please try again later", FeedbackType.ERROR);
                setThumbType(0);
                return;
            }

            if (thumbType !== 1) {
                await thumb3D.Stop();
            } else if (thumbType === 1 && !thumb3D.isLoadingThumbnail) {
                await thumb3D.LoadThumbnail(store.userAv3D, canvasParentRef.current, set3DReadyIfActive);
            }
        }

        run().catch(()=>{ if(!cancelled) setThumbType(0); });

        return () => {
            cancelled = true;
        };
    }, [thumbType, store.userId, userId]);
    
    useEffect(() => {
        if (typeof THREE !== "undefined" && thumb3D.scene === null) {
            thumb3D.Init(300);
        }
        return () => {
            thumb3D.Dispose();
            setThumb3D(new Thumbnail3DHandler());
            setThumbType(0);
        };
    }, [store.userId]);
    
    if (props.modern) return <>
        <div className={m.hero}>
          <div ref={canvasParentRef}><PlayerImage id={userId} invisible={thumbType===1} name={store.username}/></div>
          <button onClick={()=>setThumbType(thumbType===1?0:1)}>{thumbType===1?"2D":"3D"}</button>
        </div>
        {props.children}
        {props.wearing && <section className={m.wearing}><h2>Currently Wearing</h2>
          <div className={m.rail} ref={rail}>{assets?.map(asset=>
            <a key={asset.id} href={getItemUrl({name:asset.name,assetId:asset.id})}>
              <div><ItemImage id={asset.id}/></div>
              <b>{asset.name}</b>
              <span>{asset.isForSale===false?"Off Sale":asset.price===0?"Free":asset.price!=null?asset.price.toLocaleString()+" Rikbux":""}</span>
            </a>)}</div>
          {assets?.length===0 && <p>No items equipped.</p>}
          {assets?.length>0 && <button aria-label="More items" onClick={()=>{
            const el=rail.current;
            el.scrollBy({left:el.scrollLeft+el.clientWidth>=el.scrollWidth-2?-el.scrollWidth:el.clientWidth*.8,behavior:"smooth"});
          }}>›</button>}
        </section>}
    </>;
    return <div className='flex marginStuff'>
        <div className='col-12'>
            <Subtitle>Currently Wearing</Subtitle>
        </div>
        <div className='col-12 col-lg-6 pe-0'>
            <div className={'card ' + s.avatarImageCard}>
                <div className={s.avatarImageWrapper} ref={canvasParentRef}>
                    <PlayerImage id={userId} invisible={thumbType === 1} />
                    {
                        thumbType === 1 && !is3DReady ?
                        <div className={s.avatarImageSpinner}>
                            <span className="spinner" style={{ height: "100%", backgroundSize: "auto 36px" }}/>
                        </div>
                        : null
                    }
                </div>
                <div className={s.thumbnail3DButtonContainer}>
                    <ActionButton
                        label={thumbType === 1 ? "2D" : "3D"}
                        buttonStyle={buttonStyles.newCancelButton}
                        className={s.thumbnail3DButton}
                        onClick={() => setThumbType(thumbType === 1 ? 0 : 1)}
                    />
                </div>
            </div>
        </div>
        <div className='col-12 col-lg-6 ps-0'>
            <div className={'card ' + s.assetContainerCard}>
                <div className='flex ps-4 pe-4 pt-4 pb-4'>
                    {selectedAssets && selectedAssets.map(v => {
                        return <div className='col-3 pt-2 ps-1 pe-1' key={v.id}>
                            <div className='card' title={v.name}>
                                <Link href={getItemUrl({ name: v.name, assetId: v.id })}>
                                    <a title={v.name} href={getItemUrl({ name: v.name, assetId: v.id })}>
                                        <ItemImage id={v.id} className='pt-0'/>
                                    </a>
                                </Link>
                                <div className={s.restrictionsContainer}>
                                    {
                                        v.isLimitedUnique ?
                                        <span className="icon-limited-unique-label"/>
                                        : v.isLimited ?
                                        <span className="icon-limited-label"/>
                                        : null
                                    }
                                </div>
                            </div>
                        </div>
                    })}
                </div>
                <div className='flex'>
                    <div className='col-12'>
                        {
                            assetPages > 1 && <p className={s.pagination}>
                                {
                                    [...new Array(assetPages)].map((_, v) => {
                                        const disabled = (v + 1) === assetPage;
                                        if (disabled) {
                                            return <span className={s.disabledPagination}>●</span>
                                        }
                                        return <span onClick={() => {
                                            setAssetPage(v + 1);
                                            let offset = (v + 1) * assetsLimit - assetsLimit;
                                            setSelectedAssets(assets.slice(offset, offset + assetsLimit));
                                        }}>○</span>
                                    })
                                }
                            </p>
                        }
                    </div>
                </div>
            </div>
        </div>
    </div>
}

export default Avatar;
