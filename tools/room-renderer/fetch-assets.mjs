import fs from 'fs';import path from 'path';
const out=process.argv[2];const H={headers:{'User-Agent':'asset-fetch/1.0'}};
const models=`vintage_grandfather_clock_01 GothicCabinet_01 GothicCommode_01 wooden_bookshelf_worn book_encyclopedia_set_01 decorative_book_set_01 mantel_clock_01 vintage_pocket_watch pocket_watch bench_vice_01 drill_press_01 fancy_picture_frame_01 fancy_picture_frame_02 vintage_oil_lamp Chandelier_01 ClassicConsole_01 vintage_cabinet_01 wooden_table_02 large_castle_door brass_candleholders ArmChair_01 magnifying_glass_01 vintage_wooden_drawer_01 seadogs_compass vintage_microscope brass_goblets round_spectacles hand_plane_no4 wooden_hammer_01 pliers screwdrivers_02 marble_bust_01 vintage_binocular chess_set brass_vase_01 brass_pot_01 industrial_wall_lamp vintage_telephone_wall_clock dutch_ship_medium antique_ceramic_vase_01 wooden_stool_01 small_oil_can_01 treasure_chest horse_statue_01 standing_picture_frame_01 vintage_hand_drill postcard_set_01 vintage_suitcase WoodenTable_01 cigarette_case`.split(/\s+/);
const tex=`dark_paneled_wood herringbone_parquet decrepit_wallpaper wooden_panels metal_plate brown_leather velour_velvet dark_wooden_planks patterned_plaster_wall metal_plate_02`.split(' ');
const jobs=[];
async function get(u,f){if(fs.existsSync(f))return;for(let i=0;i<4;i++){try{const r=await fetch(u,H);if(!r.ok)throw r.status;fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));return}catch(e){if(i==3)console.log('FAIL',u,e)}}}
async function info(id){const r=await fetch('https://api.polyhaven.com/files/'+id,H);return r.ok?r.json():(console.log('noinfo',id),null)}
await Promise.all(models.map(async id=>{const j=await info(id);if(!j?.gltf)return;const g=(j.gltf['1k']).gltf;const d=path.join(out,'models',id);
 jobs.push([g.url,path.join(d,'model.gltf')]);for(const[k,v]of Object.entries(g.include)){if(!path.normalize(k).startsWith('..'))jobs.push([v.url,path.join(d,k)])}}));
await Promise.all(tex.map(async id=>{const j=await info(id);if(!j)return;for(const[m,n]of[['Diffuse','diff'],['Rough','rough'],['nor_gl','nor']]){const u=j[m]?.['2k']?.jpg?.url;if(u)jobs.push([u,path.join(out,'tex',id,n+'.jpg')])}}));
console.log(jobs.length,'files');let i=0;await Promise.all(Array.from({length:16},async()=>{while(i<jobs.length){const j=jobs[i++];await get(...j)}}));
console.log('done');
