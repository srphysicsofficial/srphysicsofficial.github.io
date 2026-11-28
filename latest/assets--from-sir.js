'use strict';
(async function load(){
  const feed=document.getElementById('feed');
  try{
    const {items}=await SR.api('/api/motivations');
    feed.replaceChildren();
    for(const item of items) {
      const id=String(item.tiktok_url||'').match(/\/video\/(\d+)/)?.[1];
      if(!id)continue;
      const card=document.createElement('article');card.className='feed-item';
      const video=document.createElement('div');video.className='feed-video';
      const frame=document.createElement('iframe');frame.src='https://www.tiktok.com/embed/v2/'+id;
      frame.title=item.title||'From Sir';frame.loading='lazy';frame.allowFullscreen=true;video.append(frame);
      const meta=document.createElement('div');meta.className='feed-meta';
      const name=document.createElement('strong'); name.textContent=frame.title;
      const open=document.createElement('a');open.textContent='Open on TikTok ↗';open.href='https://www.tiktok.com/@shamilrathnayake_physics/video/'+id;open.target='_blank';open.rel='noopener noreferrer';
      meta.append(name,open);card.append(video,meta);feed.append(card);
    }
    if(!feed.children.length)feed.textContent='Nothing here yet. Sir is filming — check back.';
  }catch(error){SR.failure(feed,error,load);}
})();
