// Stone, inlay and undercroft materials remain simple colour blocks.
// The floor still reads when all scenery is hidden in the review.
import { H } from '../hours/kit.js';

function palette(name,surface,tiles,stone,pale,marble,base,shade,brass,bronze,extra={}){
  return {...H,name,surface,tiles,stone,pale,marble,base,shade,brass,bronze,slate:base,seam:shade,...extra};
}

export const palettes={
  ivory:palette('Ivory · pearl and charcoal','marble',[0xe2e1de,0x7b808a],
    0xa1a6b0,0xd4d2d2,0xf1eadd,0x767c89,0x464956,0xc59e68,0x926744,
    {checkers:true,dx:3.8,dz:3.8,treads:[0xc9ccd3,0xdddce0]}),
  foundry:palette('Foundry · iron and firebrick','stone',[0x898078,0x847972,0x91847a,0x807974],
    0x624b42,0x8a7770,0xaf957f,0x403b3c,0x2e2e34,0xdc8f49,0x9d5831,
    {dx:3.2,dz:3.2,treads:[0x6a6260,0x776c62]}),
  archive:palette('Archive · walnut and old bronze','wood',[0x84604a,0x785440,0x825e47,0x795942,0x906e52],
    0x694936,0x956e50,0xb08e64,0x48352f,0x372a27,0xb18250,0x784023,
    {dx:1.37,dz:5.2,treads:[0x74513a,0x896a4e]}),
  winter:palette('Winter · snow and cold stone','stone',[0xdce3ec,0xd4dfea,0xe6ebf1,0xe5e8ee],
    0x8591a5,0xbcc9d6,0xf0f3f5,0x657287,0x435367,0xb4c2d2,0x626e83),
  garden:palette('Garden · limestone and greenstone','stone',[0xd2ccad,0xc7c2a4,0xc6cbaa,0xdbd1b9],
    0x989580,0xc7c6a5,0xf0dfc1,0x707f72,0x345554,0xcfa55d,0x98663b),
  unsetting:palette('Unsetting · alabaster and gold','marble',[0xf1dcb6,0xead2b1,0xe5cda6,0xdec39f],
    0x9b7861,0xd8bd92,0xf4e7c9,0x806551,0x50424a,0xf8c762,0xb07c38),
};
