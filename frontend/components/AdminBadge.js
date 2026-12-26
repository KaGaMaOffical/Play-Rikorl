export default function AdminBadge({userId,size=17}){
 if(![1,2].includes(Number(userId)))return null
 return <img src="/img/rikorl-admin.png" alt="Rikorl administrator" title="Rikorl administrator" width={size} height={size} style={{verticalAlign:'middle',marginLeft:5,objectFit:'contain',filter:'drop-shadow(0 0 1px #1119)'}}/>
}
