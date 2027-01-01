/** Optional development-only download of nine CC0 JPGs from the official CDN.
 * No network requests are made to Poly Haven during a flight or from Hostinger.
 * The simulator always works with original procedural fallback textures.
 */
import { mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const output = fileURLToPath(new URL('../public/textures/terrain/', import.meta.url));
const assetList = [
    { kind: 'grass', id: 'leafy_grass', author: 'Charlotte Baglioni' },
    { kind: 'dirt', id: 'dirt', author: 'Charlotte Baglioni' },
    { kind: 'rock', id: 'rock_ground', author: 'Rob Tuytel' },
];
const maps = ['diff','nor_gl','rough'];
const jobs = assetList.flatMap(asset => maps.map(map => ({
    ...asset, map, filename: `${asset.kind}_${map}.jpg`,
    source: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${asset.id}/${asset.id}_${map}_1k.jpg`,
    page: `https://polyhaven.com/a/${asset.id}`,
    license: 'CC0-1.0', licenseUrl: 'https://polyhaven.com/license',
})));
if(process.argv.includes('--dry-run')) {
    console.log(JSON.stringify(jobs, null, 2));
    process.exit(0);
}
const maxBytes=15*1024*1024, perFile=4*1024*1024;
const stage=join(output,`.stage-${randomUUID()}`);
await mkdir(stage,{recursive:true});
try {
    let total=0; const files=[];
    for (const job of jobs) {
        console.log(`Descargando ${job.filename}…`);
        const response=await fetch(job.source,{signal:AbortSignal.timeout(30000),headers:{'User-Agent':'BushFlight/0.4.0 (local development asset installer)'}});
        if(!response.ok||!response.body)throw new Error(`${job.filename}: HTTP ${response.status}`);
        const declared=Number(response.headers.get('content-length')||0);
        if(declared>perFile)throw new Error('Archivo demasiado grande');
        const chunks=[];let count=0;
        for await(const chunk of response.body){
            count+=chunk.length;
            if(count>perFile||total+count>maxBytes)throw new Error('Presupuesto de texturas excedido');
            chunks.push(Buffer.from(chunk));
        }
        const bytes=Buffer.concat(chunks);
        if(bytes.length<128||bytes[0]!==0xff||bytes[1]!==0xd8||bytes[2]!==0xff)throw new Error(`${job.filename}: no es un JPEG válido`);
        total+=count;await writeFile(join(stage,job.filename),bytes);
        files.push({...job,bytes:count,sha256:createHash('sha256').update(bytes).digest('hex')});
    }
    // Publish manifest only after all assets are present. No external scripts are executed.
    for(const file of files)await rename(join(stage,file.filename),join(output,file.filename));
    const manifest={ready:true,license:'CC0-1.0',resolution:1024,downloadedAt:new Date().toISOString(),bytes:total,files};
    await writeFile(join(stage,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
    await rename(join(stage,'manifest.json'),join(output,'manifest.json'));
    console.log(`Texturas listas (${(total/1024/1024).toFixed(2)} MiB). El simulador las cargará desde su carpeta local.`);
}catch(error){
    console.error('No se pudieron instalar todas las texturas:',error.message);
    console.error('Puedes ejecutar npm run dev igualmente; el terreno procedural sigue incluido.');
    process.exitCode=1;
}finally{await rm(stage,{recursive:true,force:true});}
