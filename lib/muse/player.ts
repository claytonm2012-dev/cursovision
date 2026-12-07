export function videoEmbed(source:string){
  if(!source.startsWith("https://"))return;
  const url=URL.parse(source);
  if(!url)return;
  const parts=url.pathname.split("/").filter(Boolean);
  const youtubeHosts=["youtube.com","www.youtube.com","m.youtube.com","www.youtube-nocookie.com"];
  const youtubeId=url.hostname==="youtu.be"?parts[0]:
    youtubeHosts.includes(url.hostname)?(url.searchParams.get("v")??parts[1]):undefined;
  if(youtubeId&&/^[\w-]{11}$/.test(youtubeId))return "https://www.youtube-nocookie.com/embed/"+youtubeId;
  if(["vimeo.com","www.vimeo.com","player.vimeo.com"].includes(url.hostname)){
    const index=parts[0]==="video"?1:0;
    const id=parts[index],hash=url.searchParams.get("h")??parts[index+1];
    if(id&&/^\d+$/.test(id))return "https://player.vimeo.com/video/"+id+(hash&&/^[\w-]+$/.test(hash)?"?h="+hash:"");
  }
}
