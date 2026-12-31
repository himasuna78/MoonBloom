const uuid=()=>crypto.randomUUID()
const PERSONAL_PHOTO_LIMIT=100
const PERSONAL_PHOTO_MAX_LENGTH=180000
const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error,status=400)=>reply({error},status)
async function api(request,env,uid){
 if(!uid)return fail('Sign in first.',401)
 if(request.method!=='POST'||request.headers.get('X-Moon')!=='1'||request.headers.get('content-type')!=='application/json')return fail('Invalid request.')
 const db=env.DB,now=Date.now(),m=await request.json(),q=(s,...args)=>db.prepare(s).bind(...args)
 const op=m.op
 if(op==='profile'){
  const name=String(m.name||'').trim().slice(0,18)
  const category=m.category==='female'?'female':'male'
  if(!name)return fail('Choose a display name.')
  await q('INSERT INTO profiles(uid,nickname,category) VALUES (?,?,?) ON CONFLICT(uid) DO UPDATE SET nickname=excluded.nickname,category=excluded.category',uid,name,category).run()
 }
 const user=await q('SELECT nickname,category FROM profiles WHERE uid=?',uid).first()
 if(op==='list'||op==='profile'){
  const rooms=await q('SELECT id,title,owner=? AS own FROM islands WHERE owner=? OR guest=? ORDER BY created DESC LIMIT 40',uid,uid,uid).all()
  return reply({name:user?.nickname||'',characterCategory:user?.category||'male',rooms:rooms.results})
 }
 if(!user)return fail('Choose your player name first.')
 if(op==='create'){
  const id=uuid(),token=uuid()
  let row=await q("INSERT INTO islands(id,owner,token,expires,title,note,version,created) SELECT ?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM islands WHERE owner=?)<12 RETURNING id",id,uid,token,now+86400000,String(m.title||'Moonlit island').trim().slice(0,32)||'Moonlit island','My favourite place is wherever we meet.',uuid(),now,uid).first()
  return row?reply({id}):fail('You have 12 islands. Delete one to create another.')
 }
 if(op==='join'){
  const room=await q('SELECT id FROM islands WHERE token=? AND expires>? AND guest IS NULL AND owner<>?',String(m.token),now,uid).first()
  if(!room)return fail('Invite expired, used or invalid.')
  await q('INSERT INTO requests VALUES(?,?,?,?) ON CONFLICT(room) DO NOTHING',room.id,uid,String(m.token),now).run()
  const pending=await q('SELECT uid FROM requests WHERE room=?',room.id).first()
  return pending?.uid===uid?reply({pending:true,id:room.id}):fail('Another request is pending.')
 }
 const id=String(m.id),room=await q('SELECT * FROM islands WHERE id=? AND (owner=? OR guest=?)',id,uid,uid).first()
 if(!room)return fail('Room unavailable.',403)
 const i=room.owner===uid?0:1,j=1-i
 if(op==='chat-send'){
  const text=typeof m.text==='string'?m.text.trim().slice(0,500):''
  if(!text)return fail('Write a message first.')
  if(!room.guest)return fail('Waiting for your partner.')
  await q('INSERT INTO chat_messages(room,uid,text,created) VALUES(?,?,?,?)',id,uid,text,now).run()
  return reply({ok:true})
 }
 if(op==='chat-load'){
  if(!room.guest)return reply({messages:[]})
  const messages=await q('SELECT c.id,c.uid,c.text,c.created,p.nickname,c.uid=? AS mine FROM chat_messages c LEFT JOIN profiles p ON p.uid=c.uid WHERE c.room=? ORDER BY c.created DESC,c.id DESC LIMIT 100',uid,id).all()
  return reply({messages:messages.results.reverse()})
 }
 if(op==='approval'&&!i){
  const pending=await q('SELECT r.uid,p.nickname FROM requests r JOIN profiles p ON p.uid=r.uid WHERE r.room=? AND r.token=? AND r.created>?',id,room.token,now-86400000).first()
  return reply({pending:pending?.nickname||null})
 }
 if(op==='decide'&&!i){
  if(m.accept)await q('UPDATE islands SET guest=(SELECT uid FROM requests WHERE room=? AND token=?),token=NULL WHERE id=? AND guest IS NULL AND expires>? AND EXISTS(SELECT 1 FROM requests WHERE room=? AND token=?)',id,room.token,id,now,id,room.token).run()
  await q('DELETE FROM requests WHERE room=?',id).run();return reply({ok:true})
 }
 if(op==='sync'){
  const pos=m.pos
  if(!Array.isArray(pos)||pos.length!==4||!pos.slice(0,3).every(Number.isFinite))return fail('Invalid position.')
  const live=room['t'+j]>now-9000,other=JSON.parse(room['p'+j]||'null')
  let a=JSON.parse(room.action||'null'),cmd=m.cmd||{},before=room.action
  if(a&&(!live||a.until<now))a=null
  if(cmd.stop)a=null
  if(live&&other){
   const kind=cmd.ask,near=Math.hypot(other[0]-pos[0],other[1]-pos[1])<3.6
   if(!a&&(['swing','fire','cinema','wheel'].includes(kind)||near&&['hands','hug','ring','dance'].includes(kind)))
    a={type:'invite',lead:i,kind,at:now,until:now+18000}
   if(cmd.accept&&a?.type==='invite'&&a.lead===j)
    a={...a,type:'start',x:(pos[0]+other[0])/2,z:(pos[1]+other[1])/2,at:now,until:now+1800000}
   if(cmd.ready&&pos[1]<-13){
    if(!a)a={type:'ready',lead:i,at:now,until:now+120000}
    else if(a.type==='ready'&&a.lead===j)a={type:'go',at:now,until:now+15000}
   }
  }
  const after=a?JSON.stringify(a):null
  if(after!==before)await q('UPDATE islands SET action=? WHERE id=? AND action IS ?',after,id,before).run()
  let playback=JSON.parse(room.playback||'null'),songPlayback=JSON.parse(room.song_playback||'null')
  if(m.film!==undefined&&m.film!==null){
   if(typeof m.film.version!=='string'||typeof m.film.playing!=='boolean'||!Number.isFinite(m.film.time)||m.film.time<0||m.film.time>86400)return fail('Invalid movie playback state.')
   if(room.film_version&&m.film.version===room.film_version){
    playback={version:room.film_version,time:m.film.time,playing:m.film.playing,at:now,by:i}
    await q('UPDATE islands SET playback=? WHERE id=?',JSON.stringify(playback),id).run()
   }
  }
  if(m.music!==undefined&&m.music!==null){
   if(typeof m.music.version!=='string'||typeof m.music.playing!=='boolean'||!Number.isFinite(m.music.time)||m.music.time<0||m.music.time>86400)return fail('Invalid music playback state.')
   if(room.song_version&&m.music.version===room.song_version){
    songPlayback={version:room.song_version,time:m.music.time,playing:m.music.playing,at:now,by:i}
    await q('UPDATE islands SET song_playback=? WHERE id=?',JSON.stringify(songPlayback),id).run()
   }
  }
  const state=JSON.stringify([...pos.slice(0,3),!!pos[3]])
  if(room['p'+i]!==state||now-room['t'+i]>2500)
   await q('UPDATE islands SET p'+i+'=?,t'+i+'=? WHERE id=?',state,now,id).run()
  return reply({live,other:live?other:null,a,now,version:room.version,joined:!!room.guest,filmVersion:room.film_version||'',hallVersion:room.hall_version||'',songVersion:room.song_version||'',playback,songPlayback})
 }
 if(op==='load'){
  const names=await q('SELECT a.nickname AS host,a.category AS hostCategory,b.nickname AS guest,b.category AS guestCategory FROM profiles a LEFT JOIN profiles b ON b.uid=? WHERE a.uid=?',room.guest,room.owner).first()
  const pics=room.haspics?await env.BUCKET.get(id+'/'+room.version):null
  const hall=await env.BUCKET.get(id+'/hall'),film=await env.BUCKET.get(id+'/film'),characters=await env.BUCKET.get(id+'/characters/'+room.version),savedNames=await env.BUCKET.get(id+'/names/'+room.version)
  let filmVersion=room.film_version||''
  if(film&&!filmVersion){filmVersion=uuid();await q('UPDATE islands SET film_version=? WHERE id=? AND film_version IS NULL',filmVersion,id).run()}
  let hallVersion=room.hall_version||''
  if(hall&&!hallVersion){hallVersion=uuid();await q('UPDATE islands SET hall_version=? WHERE id=? AND hall_version IS NULL',hallVersion,id).run()}
  const savedCharacterTypes=characters?await characters.json():null
  const savedCharacterNames=savedNames?await savedNames.json():null
  const profileNames=[names.host,names.guest||'Guest']
  const profileTypes=[names.hostCategory==='female'?'female':'male',names.guestCategory==='female'?'female':'male']
  const characterNames=Array.isArray(savedCharacterNames)&&savedCharacterNames.length===2&&savedCharacterNames.every(name=>typeof name==='string'&&name.trim())?savedCharacterNames:profileNames
  const characterTypes=Array.isArray(savedCharacterTypes)&&savedCharacterTypes.length===2?savedCharacterTypes:profileTypes
  return reply({id,seat:i,players:characterNames,version:room.version,token:!i&&room.expires>now?room.token:null,joined:!!room.guest,data:{names:room.title,note:room.note,photos:pics?await pics.json():[],hallPhotos:hall?await hall.json():[],characterTypes,characterNames,video:film?await film.json():'',filmVersion,hallVersion,songVersion:room.song_version||''}})
 }
 if(op==='song-load'){
  const song=await env.BUCKET.get(id+'/song')
  let songVersion=room.song_version||''
  if(song&&!songVersion){songVersion=uuid();await q('UPDATE islands SET song_version=? WHERE id=? AND song_version IS NULL',songVersion,id).run()}
  let savedSong=song?await song.json():''
  if(typeof savedSong==='string'&&savedSong.startsWith('youtube:')){
   await env.BUCKET.delete(id+'/song')
   songVersion=uuid()
   await q('UPDATE islands SET song_version=?,song_playback=NULL WHERE id=?',songVersion,id).run()
   savedSong=''
  }
  return reply({song:savedSong,version:songVersion})
 }
 if(op==='hall-load'){
  const hall=await env.BUCKET.get(id+'/hall')
  let hallVersion=room.hall_version||''
  if(hall&&!hallVersion){hallVersion=uuid();await q('UPDATE islands SET hall_version=? WHERE id=? AND hall_version IS NULL',hallVersion,id).run()}
  return reply({photos:hall?await hall.json():[],version:hallVersion})
 }
 if(op==='film-load'){
  const film=await env.BUCKET.get(id+'/film')
  let filmVersion=room.film_version||''
  if(film&&!filmVersion){filmVersion=uuid();await q('UPDATE islands SET film_version=? WHERE id=? AND film_version IS NULL',filmVersion,id).run()}
  return reply({video:film?await film.json():'',version:filmVersion})
 }
 if(op==='hall-save'){
  const photos=m.photos
  if(!Array.isArray(photos)||photos.length>12||!photos.every(p=>typeof p==='string'&&p.length<=180000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p)))return fail('Choose up to 12 smaller JPEG photos for the hall.')
  if(photos.length)await env.BUCKET.put(id+'/hall',JSON.stringify(photos))
  else await env.BUCKET.delete(id+'/hall')
  const hallVersion=uuid()
  await q('UPDATE islands SET hall_version=? WHERE id=?',hallVersion,id).run()
  return reply({ok:true,version:hallVersion})
 }
 if(op==='film-save'){
  const video=m.video
  if(typeof video!=='string'||video.length>280000000||!/^data:video\/(?:mp4|webm|ogg|quicktime|mpeg);base64,[A-Za-z0-9+/=]+$/i.test(video))return fail('Choose an MP4, WebM, Ogg, MOV or MPEG video up to 200 MB.')
  const filmVersion=uuid()
  await env.BUCKET.put(id+'/film',JSON.stringify(video))
  await q('UPDATE islands SET film_version=?,playback=NULL WHERE id=?',filmVersion,id).run()
  return reply({ok:true,version:filmVersion})
 }
 if(op==='song-save'){
  const song=m.song
  if(song===''){
   await env.BUCKET.delete(id+'/song')
   const songVersion=uuid()
   await q('UPDATE islands SET song_version=?,song_playback=NULL WHERE id=?',songVersion,id).run()
   return reply({ok:true,version:songVersion})
  }
  if(typeof song!=='string'||song.length>21000000||!/^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(song))return fail('Choose an audio file up to 15 MB.')
  await env.BUCKET.put(id+'/song',JSON.stringify(song))
  const songVersion=uuid()
  await q('UPDATE islands SET song_version=?,song_playback=NULL WHERE id=?',songVersion,id).run()
  return reply({ok:true,version:songVersion})
 }
 if(i)return fail('Only the owner can edit this room.',403)
 if(op==='link'&&!room.guest){
  const token=uuid()
  await q('DELETE FROM requests WHERE room=?',id).run()
  await q('UPDATE islands SET token=?,expires=? WHERE id=? AND guest IS NULL',token,now+86400000,id).run()
  return reply({token})
 }
 if(op==='remove'){
  await q('DELETE FROM requests WHERE room=?',id).run()
  await q('DELETE FROM islands WHERE id=?',id).run()
  if(room.haspics)await env.BUCKET.delete(id+'/'+room.version)
  await env.BUCKET.delete(id+'/hall')
  await env.BUCKET.delete(id+'/film')
  await env.BUCKET.delete(id+'/song')
  await env.BUCKET.delete(id+'/characters/'+room.version)
  await env.BUCKET.delete(id+'/names/'+room.version)
  return reply({ok:true})
 }
 if(op==='save'){
  const d=m.data,photos=d?.photos
  if(!Array.isArray(photos)||photos.length>PERSONAL_PHOTO_LIMIT||!photos.every(p=>typeof p==='string'&&p.length<=PERSONAL_PHOTO_MAX_LENGTH&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p)))return fail('Choose up to 100 smaller JPEG photos.')
  const savedCharacters=d.characterTypes===undefined?await env.BUCKET.get(id+'/characters/'+room.version):null
  const characterTypes=d.characterTypes===undefined?(savedCharacters?await savedCharacters.json():['male','female']):d.characterTypes
  if(!Array.isArray(characterTypes)||characterTypes.length!==2||!characterTypes.every(type=>type==='male'||type==='female'))return fail('Choose male or female for each character.')
  const savedNames=d.characterNames===undefined?await env.BUCKET.get(id+'/names/'+room.version):null
  const existingNames=savedNames?await savedNames.json():null
  const characterNames=d.characterNames===undefined&&Array.isArray(existingNames)&&existingNames.length===2?existingNames:d.characterNames
  if(!Array.isArray(characterNames)||characterNames.length!==2||!characterNames.every(name=>typeof name==='string'&&name.trim()&&name.trim().length<=18))return fail('Choose a name for each character.')
  const version=uuid()
  if(photos.length)await env.BUCKET.put(id+'/'+version,JSON.stringify(photos))
  await env.BUCKET.put(id+'/characters/'+version,JSON.stringify(characterTypes))
  await env.BUCKET.put(id+'/names/'+version,JSON.stringify(characterNames.map(name=>name.trim().slice(0,18))))
  const result=await q('UPDATE islands SET title=?,note=?,version=?,haspics=? WHERE id=? AND version=? RETURNING id',String(d.names||'Our island').slice(0,32),String(d.note||'').slice(0,400),version,photos.length?1:0,id,m.version).first()
  if(!result){if(photos.length)await env.BUCKET.delete(id+'/'+version);await env.BUCKET.delete(id+'/characters/'+version);await env.BUCKET.delete(id+'/names/'+version);return fail('Reload the island to get the latest changes.')}
  if(room.haspics)await env.BUCKET.delete(id+'/'+room.version)
  await env.BUCKET.delete(id+'/characters/'+room.version)
  await env.BUCKET.delete(id+'/names/'+room.version)
  return reply({version})
 }
 return fail('Request unavailable.')
}
export {api}
