import s2 from "../../studio.module.css"
import React, { useEffect, useRef, useState } from "react";
import { createUseStyles } from "react-jss";
import { getBaseUrl, getFullUrl } from "../../../../lib/request";
import { getCreatedItems, uploadAsset } from "../../../../services/develop";
import AuthenticationStore from "../../../../stores/authentication";
import ActionButton from "../../../actionButton";
import AssetList from "../assetList";

const detailsMap = {
  2: {
    name: 'T-Shirt',
    namePlural: 'T-Shirts',
    title: 'a T-Shirt',
    templateUrl: '',
    fileLabel: 'image',
  },
  4: {
    name: 'Mesh',
    namePlural: 'meshes',
    title: 'Mesh',
    fileLabel: '.mesh',
  },
  40: {
    name: 'Mesh Part',
    namePlural: 'mesh parts',
    title: 'Mesh Part',
    fileLabel: '.rbxm',
  },
  10: {
    name: 'Model',
    namePlural: 'models',
    title: 'Model',
    fileLabel: '.rbxm',
  },
  11: {
    name: 'Shirt',
    namePlural: 'Shirts',
    title: 'a Shirt',
    templateUrl: `${getFullUrl('rbxcdn', `/static/images/Template-Shirts-R15_07262019.png`)}`,
    fileLabel: 'image',
  },
  12: {
    name: 'Pants',
    namePlural: 'pants',
    title: 'Pants',
    templateUrl: `${getFullUrl('rbxcdn', `/static/images/Template-Shirts-R15_07262019.png`)}`,
    fileLabel: 'image',
  },
  3: {
    name: 'Audio',
    namePlural: 'audio',
    title: 'Audio',
    fileLabel: '.mp3 or .ogg file',
    subtext: `Audio uploads cost 100 Rikbux regardless of size. Audio uploads must be less than 7 minutes and smaller than 19.5 MB.`,
  },
  1: {
    name: 'Image',
    namePlural: 'images',
    title: 'Image',
    fileLabel: '.png or .jpeg',
  },
  24: {
    name: 'Animation',
    namePlural: 'animations',
    title: 'Animation',
    fileLabel: '.rbxm or rbxmx',
  },
  62: {
    name: 'Video',
    namePlural: 'videos',
    title: 'Video',
    fileLabel: '.webm',
    subtext: `Video uploads cost 100 Rikbux regardless of size.`,
  },
}

const useStyles = createUseStyles({
  subtext: {
    color: '#d2d2d2',
    fontSize: '14px',
    marginLeft: '8px',
  },
  inputItemName: {
    width: 'calc(100% - 200px)',
    marginLeft: '28px',
  },
})

const Clothing = props => {
  const { id, groupId } = props;
  const details = detailsMap[id];

  const auth = AuthenticationStore.useContainer();

  const [fileName,setFile]=useState("")
  const [page,setPage]=useState(0)
  useEffect(()=>setPage(0),[props.query])
  const [feedback, setFeedback] = useState(null);
  const [locked, setLocked] = useState(false);
  const [assetList, setAssetList] = useState(null);
  const nameRef = useRef(null);
  /**
   * @type {React.Ref<HTMLInputElement>}
   */
  const fileRef = useRef(null);

  const onSubmit = e => {
    e.preventDefault();
    if (locked) return;
    if (!fileRef.current.files.length) return setFeedback('You must select a file');
    if (!nameRef.current.value) return setFeedback('You must specify a name');
    let image = fileRef.current.files[0];
    if (image.size >= 8e+7) return setFeedback('The file is too large');
    if (image.size === 0) return setFeedback('The file is empty');

    setLocked(true);
    uploadAsset({
      name: nameRef.current.value,
      assetTypeId: id,
      file: image,
      groupId,
    }).then(() => {
      window.location.reload();
    }).catch(e => {
      setFeedback(e.message);
      setLocked(false);
    })
  }

  useEffect(() => {
    setAssetList(null);
    if (!auth.userId && !groupId) return;
    getCreatedItems({
      limit: 100,
      cursor: '',
      assetType: id,
      groupId,
    }).then(asset => {
      asset.data = asset.data.map(data => ({
        ...data,
        assetType: id
      }))
      setAssetList(asset);
    });
  }, [auth.userId, id, groupId]);

  const s = useStyles();

  if (!details) return null;
  if(props.modern){
    const items=(assetList?.data||[]).filter(i=>!props.query||i.name?.toLowerCase().includes(props.query.toLowerCase()))
    const current=items.slice(page*30,page*30+30)
    function choose(files){
      setFeedback(null)
      const file=files[0]
      if(files.length!==1||!file?.size||(props.avatar&&(!/\.(png|jpe?g)$/i.test(file.name)||file.size>6291456))){
        fileRef.current.value=''
        setFile('')
        return setFeedback('Select one valid file within the size limit.')
      }
      fileRef.current.files=files
      setFile(file.name)
      nameRef.current.value=file.name.replace(/\.[^.]+$/,'')
    }
    return <>
    <div className={s2.panel}>
    <svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2"><rect x="7" y="7" width="50" height="50" rx="3" opacity=".2" transform="rotate(-15 32 32)"/><path d={props.avatar?'M25 19l-11 6 5 10 5-3v14h16V32l5 3 5-10-11-6q-7 10-14 0Z':'M18 22l14-7 14 7v19l-14 8-14-8Zm0 0 14 8 14-8M32 30v19'}/></svg>
    <h2>{props.avatar?'Add avatar items':id===10?'Create Models and Packages':'Create '+details.title}</h2>
    {props.avatar?'Publish and sell avatar items.':id===10?'Models and packages help you reuse assets across experiences.':details.subtext}
    <div className={s2.drop} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();choose(e.dataTransfer.files)}}>
    <input hidden ref={fileRef} type="file" accept={props.avatar?'.jpg,.jpeg,.png':undefined} onChange={e=>choose(e.target.files)}/>
    <button onClick={()=>fileRef.current.click()}>Upload Asset</button>
    <p>Drag and drop media here to upload</p>
    <b>Max number of files: 1</b>
    {props.avatar&&<p>Format: *.jpg, *.png<br/>Max size per file: 6 MB</p>}
    {details.templateUrl&&<a href={details.templateUrl}>Download template</a>}
    <div hidden={!fileName}>{fileName}<br/><input aria-label="Asset name" ref={nameRef}/><button disabled={locked} onClick={onSubmit}>Publish</button></div>
    {feedback&&<p role="alert">{feedback}</p>}</div></div>
    {props.grid?<div className={s2.grid}>{current.map(i=><a key={i.assetId} href={'/My/Item.aspx?id='+i.assetId}><img alt="" src={'/asset-thumbnail/image?assetId='+i.assetId+'&width=150&height=150&format=png'}/>{i.name}</a>)}</div>:current.length>0&&<AssetList assets={current}/>}
    {items.length>0&&<div className={s2.pager}>Rows per page: 30　{page*30+1}–{page*30+current.length} of {items.length} <button disabled={!page} onClick={()=>setPage(page-1)}>‹</button><button disabled={(page+1)*30>=items.length} onClick={()=>setPage(page+1)}>›</button></div>}
    </>
  }
  return <div className='row'>
    <div className='col-12'>
      <h2>Create {details.title} {!details.subtext ? <span className={s.subtext}>Don't know how? <a href='https://developer.roblox.com/articles/How-to-Make-Shirts-and-Pants-for-Roblox-Characters'>Click Here</a></span> : null}

      </h2>

      {details.subtext ? <p>{details.subtext}</p> : null}
    </div>
    <div className='col-12'>
      <div className='ms-4 me-4 mt-4'>
        {details.templateUrl ? <p>Did you use the template? If not, <a href={details.templateUrl}>download it here</a>.</p> : null}
        <p>Find your {details.fileLabel}: <input ref={fileRef} type='file' /> {feedback && <span className='text-danger'>{feedback}</span>}</p>
        <p>{details.name} Name: <input ref={nameRef} type='text' className={s.inputItemName} /></p>
        <div className='float-left'>
          <ActionButton disabled={locked} label='Upload' onClick={onSubmit} />
        </div>
      </div>
    </div>
    <div className='col-12 mt-4'>
      {assetList ? (
        assetList.data.length === 0 ?
          <p>You haven't created any {details.namePlural.toLowerCase()}.</p>
          : <AssetList assets={assetList.data} />
      ) : null}
    </div>
  </div>
}

export default Clothing;