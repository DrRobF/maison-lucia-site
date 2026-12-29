export default function JewelrySitemap(){return null;}

export async function getServerSideProps({res}){
 const {database}=require('../../lib/portal-db');
 const base='https://www.maisonluciallc.com/celeste-et-maison';
 const {rows}=await database().query('SELECT id,updated_at FROM ap_products WHERE published=true ORDER BY id LIMIT 500');
 const urls=[base,base+'/shop'].map(url=>'<url><loc>'+url+'</loc></url>');
 for(const row of rows){
  urls.push('<url><loc>'+base+'/shop?piece='+encodeURIComponent(row.id)+'</loc><lastmod>'+new Date(row.updated_at).toISOString()+'</lastmod></url>');
 }
 res.setHeader('Content-Type','application/xml; charset=utf-8');
 res.end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('')+'</urlset>');
 return {props:{}};
}
