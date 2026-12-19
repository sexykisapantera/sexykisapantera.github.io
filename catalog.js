const seq=(from,n)=>Array.from({length:n},(_,i)=>from+i)
const baseGroups={
 Gambling:{video:[1,12,2,3,0,6,4,11,10,7,5],pwa:[34,37,36,35,38,39,40,41],image:[25,23,31,27,22,24,26,29,30,32,33,28,20,21]},
 Health:{video:seq(13,6),image:seq(42,9)},
 SMM:{video:[19],image:seq(52,7)}
}
const names=['Sweet Bonanza','3D Slots','Book of Ra','Chicken Eraser','Christmas Chicken','Christmas Plinko','Coin Volcano','Jerry Run',null,null,'Plinko Retrowave','Roulette','Sweet Bonanza Wheel','Chaos Inside','On the Outside','Intelligence Types','Social Anxiety','Mindset','Brain Puzzle','SEXYKISAPANTERA']
if(typeof module!=="undefined")module.exports={baseGroups,names}
