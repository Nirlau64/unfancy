export const palettes = {
    dusk: ['#16182c', '#38385c', '#695b88', '#ab7498', '#f7be96'],
    moss: ['#142526', '#294341', '#496a58', '#7b9866', '#e3d99c'],
    neon: ['#14162d', '#262a58', '#514888', '#a35499', '#83f1da'],
    amber: ['#261e20', '#4b3031', '#784a39', '#b56e44', '#ffd08a']
};

// Demo sprites, viewed from above. Facing down is the common drawing convention.
const cow = [
    [5,2,6,2,3],[4,4,8,7,4],[4,4,3,3,0],[6,7,3,2,0],[10,8,2,3,0],
    [3,5,1,2,1],[12,5,1,2,1],[3,9,1,2,1],[12,9,1,2,1],
    [5,11,6,3,3],[5,11,1,1,0],[10,11,1,1,0],[4,11,1,1,2],[11,11,1,1,2],
    [6,14,4,1,2],[7,14,1,1,0],[9,14,1,1,0],[7,1,1,2,0]
];
const calf = [
    [6,4,5,6,4],[6,4,2,3,0],[9,8,2,2,0],[5,5,1,2,2],[11,5,1,2,2],
    [5,8,1,2,2],[11,8,1,2,2],[7,10,3,3,3],[6,10,1,1,0],[10,10,1,1,0],[7,12,3,1,2]
];
// Original pixel redraws. Millie follows the model; Darrow follows the ground-floor map.
const millieInk = [
    '#211e1d','#554033','#825a3f','#b58f68','#92544a','#d3a68e','#ebc1a6','#9a514d',
    '#b47165','#c59b7e','#425960','#63767b','#788a89','#9faaa3','#976951','#ab967e'
];
const daughter = [
    // boots, weathered denim and knee patches
    [9,20,7,10,0],[17,20,7,10,0],[10,20,5,7,11],[18,20,5,7,11],[11,21,3,6,12],[18,21,4,6,12],
    [10,23,4,2,14],[18,25,3,2,10],[9,27,6,4,1],[18,27,6,4,1],[10,27,5,2,15],
    [18,27,5,2,15],[9,30,6,1,3],[18,30,6,1,3],
    // bare arms and frayed plaid shirt
    [7,11,19,9,0],[5,13,4,7,5],[24,13,4,7,5],[5,18,3,4,4],[25,18,3,4,4],
    [6,21,3,2,6],[24,21,3,2,5],[7,12,4,2,6],[22,12,4,2,5],[9,11,14,9,7],
    [9,13,13,1,8],[9,16,13,1,8],[10,11,1,9,9],[13,11,1,9,8],[16,12,1,8,9],[19,12,1,8,8],
    [10,11,2,1,9],[21,11,2,1,9],[13,11,7,2,5],[15,11,4,3,6],
    // one fastened strap, slanted denim bib, buckle and rag at hip
    [20,11,2,6,12],[20,12,1,2,13],[15,15,7,5,10],[13,16,9,4,11],[11,18,11,3,12],
    [12,18,4,1,13],[16,17,5,1,13],[17,18,4,2,10],[20,15,2,2,15],
    [10,20,13,1,14],[15,20,2,1,15],[22,20,2,4,7],[23,21,2,2,8],
    // uncovered, centre-parted brown hair, face and the single side braid
    [11,3,12,8,0],[12,2,10,3,1],[11,4,4,6,2],[19,3,4,7,2],[13,2,4,2,3],
    [16,3,3,2,3],[15,5,5,5,5],[14,6,6,3,6],[14,9,5,2,5],[15,10,3,1,9],
    [14,7,1,1,4],[18,7,1,1,4],[15,9,3,1,4],[11,7,2,4,2],[11,10,2,3,1],
    [10,12,2,3,2],[10,14,1,2,1],[9,15,2,1,3],[9,16,1,1,9]
];
const darrowInk=['#292b25','#404436','#514534','#69513b','#886c4d','#a48561','#be9d6c','#827e5c','#b09d74','#d2b686','#715d47','#52615a'];
// Northwest pen and angular perimeter, main building with its stepped northeast wing,
// then the separated long southern structure. Coordinates preserve the plan's north-up layout.
const darrow = [
    [11,17,15,8,0],[10,18,14,6,2],[12,17,6,1,2],[18,14,5,4,2],[23,17,5,5,2],[7,20,4,4,2],
    [10,23,12,2,3],[12,25,9,1,3],[10,18,11,4,4],[11,18,11,2,5],[11,20,11,1,9],
    [11,21,11,2,3],[12,24,7,1,5],[20,17,6,5,4],[19,14,4,4,5],[20,15,2,2,8],
    [22,18,5,1,5],[22,19,5,1,9],[22,20,4,2,3],[7,20,4,1,5],[7,23,3,1,5],
    [8,21,1,2,6],[13,22,1,1,8],[16,22,1,1,8],[20,22,1,1,6],
    [17,27,9,5,0],[17,27,9,4,4],[18,27,7,2,5],[18,29,7,1,9],[18,30,7,1,3],[18,26,2,1,6],
    [6,10,5,1,6],[5,11,1,1,6],[4,12,1,1,6],[3,13,1,1,6],[4,14,1,1,6],[5,15,1,1,6],[6,16,1,1,6],
    [10,11,1,1,6],[11,12,1,1,6],[12,13,1,1,6],[11,14,1,1,6],[10,15,1,1,6],
    [6,12,3,2,3],[7,12,2,1,5],[8,14,1,1,7],[6,14,1,1,8],
    [8,8,1,1,8],[9,7,1,1,8],[10,6,1,1,8],[11,5,1,1,8],[12,4,1,1,8],[13,3,2,1,8],[15,2,3,1,8],
    [18,3,2,1,8],[20,4,2,1,8],[22,5,2,1,8],[24,6,2,1,8],[26,7,2,1,8],[28,8,1,1,8],
    [29,11,1,2,8],[30,13,1,9,8],[30,24,1,4,8],[3,23,1,1,7],[4,22,2,1,7],
    [2,26,1,2,7],[5,27,3,1,7],[7,26,1,1,7],
    [10,3,1,1,11],[27,3,1,1,11],[28,3,1,1,1],[27,4,2,1,11],[6,28,2,2,11],[27,28,2,2,11]
];
// Redraw the silhouette by row; leave head, braid and the original source palette intact.
function narrowMillie(rectangles) {
    const grid=32;
    const source=Array.from({length:grid},()=>Array(grid).fill(-1));
    for (const [x,y,w,h,ink] of rectangles) for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) source[j][i]=ink;
    const out=[];
    for(let y=0;y<grid;y++){
        const ratio=y<10?1:y<13?.86:y<19?.78:y<23?.8:y<28?.85:.91;
        const center=y<10?15.5:16.4;
        for(let x=0;x<grid;x++){
            const sx=Math.round(center+(x-center)/ratio);
            const ink=source[y][sx];
            if(ink>=0)out.push([x,y,1,1,ink]);
        }
    }
    return out;
}
// Inventory silhouette traced by eye from the base-game icon; most shapes stay on the 32 grid.
const vetterliInk=['#201d1a','#393735','#555750','#8b8b7b','#4a332a','#72503c','#956c51','#574b3e','#786952','#b0aa93'];
const vetterli=[
    [1,11,7,4,0],[2,12,5,2,7],[7,12,2,3,1],[7,12,1,2,8],
    [9,12,10,3,0],[9,13,9,1,5],[9,14,9,1,4],[9,12,9,1,1],
    [18,12,6,2,1],[18,13,5,1,2],[18,14,3,1,1],[21,14,4,2,5],
    [24,15,3,2,5],[25,16,4,2,5],[27,16,4,3,4],[29,16,2,4,4],[30,16,1,4,1],
    [22,15,2,1,4],[25,16,1,1,4],[26,16,4,1,5],[27,17,3,1,5],[29,18,1,1,5]
];
// [x,y,w,h,ink] on the 64 grid, overlaid only where a half-pixel makes the icon clearer.
const vetterliDetail=[
    // Thin silhouette accents and mottled surface.
    [3,23,11,1,8],[4,24,3,1,8],[9,25,2,1,8],[5,26,2,1,0],[11,26,2,1,1],
    [14,23,2,1,8],[15,24,1,5,7],[17,24,1,6,7],[18,25,1,4,2],[19,25,14,1,2],
    [25,24,1,5,1],[26,29,1,2,0],[28,27,6,1,6],
    // Muted, nearly level steel line above the beginning of the wood.
    [34,24,14,1,2],[36,25,10,1,3],[39,23,2,1,2],[40,22,1,1,2],
    [38,26,8,1,1],[36,27,6,1,2],[37,28,4,1,7],[45,24,2,1,3],[47,25,1,1,2],
    // One continuous wooden neck with a shallow slope into the existing stock.
    [42,27,4,1,5],[46,28,2,1,5],[48,29,2,1,5],[50,30,2,1,5],[52,31,2,1,5],
    [43,28,3,1,6],[46,29,2,1,6],[48,30,3,1,6],[51,31,3,1,6],
    [44,30,3,1,4],[47,31,2,1,4],[49,32,3,1,4],[52,33,2,1,4],
    [43,30,1,2,1],[44,32,3,1,2],[47,32,1,2,1],
    [54,32,3,1,6],[57,33,3,1,6],[53,34,4,1,4],[58,35,2,1,6],[60,33,1,5,2],[59,39,2,1,1]
];
const huntGroup=[
    { pixels:darrow,size:1.55,colors:darrowInk,grid:32,fixed:true,role:'compound' },
    { pixels:narrowMillie(daughter),size:1,colors:millieInk,grid:32,role:'hunter' },
    { pixels:vetterli,detail:vetterliDetail,size:.9,colors:vetterliInk,grid:32,role:'relic',offset:[19,-13],tilt:-19 }
];

export const scenes = {
    hunt: { label: 'The Redneck’s Daughter, Darrow Livestock und Vetterli 71 Silencer', sprites: huntGroup },
    meadow: { label: 'Kleine Kühe aus der Vogelperspektive', sprites: [{pixels:cow,size:1},{pixels:calf,size:.76}] },
    pasture: { label: 'Eine Kuh aus der Vogelperspektive', sprites: [{pixels:cow,size:1}] },
};
export const steamScenes = { '594650': 'hunt' };
