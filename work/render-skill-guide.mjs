import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const lines=fs.readFileSync(path.join(root,'docs/BOXER_SKILL_EXPANSION_80.md'),'utf8').split(/\r?\n/);
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const inline=text=>escape(text)
 .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2">$1</a>')
 .replace(/`([^`]+)`/g,'<code>$1</code>');
const blocks=[];
for(let i=0;i<lines.length;i++){
 const line=lines[i].trim();
 if(!line)continue;
 if(line.startsWith('|')){
  const rows=[];
  while(i<lines.length&&lines[i].trim().startsWith('|')){
   const cells=lines[i].trim().slice(1,-1).split('|').map(cell=>cell.trim());
   if(!cells.every(cell=>/^:?-+:?$/.test(cell)))rows.push(cells);
   i++;
  }
  i--;
  const [head,...body]=rows;
  blocks.push('<div class="tableScroll"><table><thead><tr>'+head.map(cell=>'<th>'+inline(cell)+'</th>').join('')+'</tr></thead><tbody>'+body.map(row=>'<tr>'+row.map(cell=>'<td>'+inline(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');
 }else if(line.startsWith('# ')){
  blocks.push('<h1>'+inline(line.slice(2))+'</h1>');
 }else if(line.startsWith('## ')){
  blocks.push('<h2>'+inline(line.slice(3))+'</h2>');
 }else if(/^\d+\. /.test(line)){
  const items=[];
  while(i<lines.length&&/^\d+\. /.test(lines[i].trim())){items.push('<li>'+inline(lines[i].trim().replace(/^\d+\. /,''))+'</li>');i++}
  i--;blocks.push('<ol>'+items.join('')+'</ol>');
 }else{
  blocks.push('<p>'+inline(line)+'</p>');
 }
}
const html=`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Boxer Rush 스킬 80종 기획 목록</title><style>
*{box-sizing:border-box}body{margin:0;background:#f5f6f8;color:#22272e;font:15px/1.75 system-ui,sans-serif}main{max-width:1120px;margin:auto;padding:24px 26px 80px;background:white}a{color:#245da6}h1{font-size:30px;line-height:1.3;margin:26px 0}h2{font-size:22px;margin:38px 0 12px;color:#293e55}p{max-width:85ch}li{padding:4px 0}.tableScroll{overflow-x:auto;margin:18px 0}table{border-collapse:collapse;min-width:650px;width:100%;font-size:13px;line-height:1.6}th{background:#263e54;color:white;text-align:left;padding:10px}td{padding:10px;border-bottom:1px solid #d8dfe7;vertical-align:top}tr:nth-child(even){background:#f3f6fa}code{font-size:12px;background:#edf1f5;padding:2px 4px;overflow-wrap:anywhere}.back{display:inline-block;padding:8px 12px;border:1px solid #b5c6d7;border-radius:5px;text-decoration:none}@media(max-width:600px){main{padding:16px}h1{font-size:24px}}
</style><main><a class="back" href="/boxer-rush.html">게임 실행</a>${blocks.join('\n')}</main></html>`;
fs.writeFileSync(path.join(root,'outputs/boxer-skill-guide.html'),html);
console.log('Rendered full skill guide with '+(html.match(/<td>[AP]\d{2}<\/td>/g)||[]).length+' skills');
