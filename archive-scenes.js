// Each plate carries its own engraving, palette, particle motion and a prop
// painted in archive-motifs.js. The collection sets the paper and border.
const collection=style=>(colors,motion,glyph,points)=>({
  style,colors:colors.split(' ').map(v=>'#'+v),motion,glyph,points
})
const sunset=collection('sunset'),poem=collection('poem'),signal=collection('signal')
const fern=collection('fern'),paint=collection('paint'),cat=collection('cat'),daisy=collection('daisy')

export const archiveScenes={
  eight:sunset('261331 97424a ffa36f ffe8ab','glow','M-10 0L10-8L4 9L-1 3L-5 7L-4 2ZM-4 2L10-8',8),

  unlucky:poem('111338 36448c 9fb9ff ffd7a1','confetti','M-7-8H7V8H-7ZM-4-5v2M0-1v2M4 3v2',6),
  'the-visitor':poem('081633 15527a 7ee4ef ffd59d','paper','M-7 8V-2A7 7 0 0 1 7-2V8ZM0-8V8M3 0V2',7),
  blueming:poem('07163e 1f53bf 80cfff f2bcff','petal','M0 9V0M0 5Q8 5 8 0Q1 0 0 5M0 0Q-9 1-8-9L-3-5L0-10L3-5L8-9Q9 1 0 0Z',5),
  'above-the-time':poem('101032 3f438f c5c4ff ffd698','cosmos','M-7-9H7M-7 9H7M-5-9C-5 1 5-1 5 9M5-9C5 1-5-1-5 9',12),
  lullaby:poem('101332 3a3775 c8b2ff ffe4ce','snow','M-9-3Q0 15 8-4Q9 5 1 7Q-7 9-9-3ZM0-10V-2M-4-6H4',9),
  'love-poem':poem('04122e 184681 85caff f6e5bf','glow','M-8 9L-5-2L4-7L8-3L3 6ZM-8 9L0 1M-1 0L1 2M3-8L9-2',10),

  bbibbi:signal('22170e a46112 ffd329 fffff0','meter','M-9-6H9V6H-9ZM-6-3H3V1H-6ZM6-3V-2M4 3H6',16),

  'autumn-morning':fern('13241f 716334 ffc47c ffe7ad','leaf','M-10 5H10M-6 5A6 6 0 0 1 6 5M0-5V-9M-6-3L-9-6M6-3L9-6M-5 8H5',9),
  'secret-garden':fern('07241e 286547 aae697 f6dc89','leaf','M-1-4A4 4 0 1 0-9-4A4 4 0 1 0-1-4M-2-1L8 9M6 7L9 4M3 4L5 2',6),
  'sleepless-rainy-night':fern('0a1d2a 245767 8ce1d2 c2caff','foam','M-9 0A9 7 0 1 1 9 0Q5-3 0 0Q-5-3-9 0ZM0-9V6Q0 11 4 7',8),
  'last-night-story':fern('142329 496053 ffa878 c4e6af','meter','M9 0A9 9 0 1 0-9 0A9 9 0 1 0 9 0M3 0A3 3 0 1 0-3 0A3 3 0 1 0 3 0M-6 0Q-6-5-1-6',12),
  'by-the-stream':fern('052630 25726a 8ce3ce fbc981','foam','M-9 0Q-1-10 6 0Q-1 10-9 0ZM6 0L10-4V4ZM-4-1V1',7),
  'everyday-with-you':fern('122727 5b7650 c4ee94 ffc6b3','petal','M-2 4A4 4 0 1 0-10 4A4 4 0 1 0-2 4M10 4A4 4 0 1 0 2 4A4 4 0 1 0 10 4M-6 4L-2-4H4L6 4M-2-4L0 4H-6M4-4V-7H7',10),

  dlwlrma:paint('102634 197481 ffd58d ffb697','confetti','M8 1A8 8 0 1 0-8 1A8 8 0 1 0 8 1M0-7V9M-6-4L6 6M-6 6L6-4',8),
  palette:paint('131934 465ba2 85dcff ffa8bf','paint','M1 8C-11 10-13-7-1-9C10-10 13 2 6 2Q-1 0 1 8ZM-5-3v1M0-6v1M5-4v1',5),
  'ending-scene':paint('121728 555277 fdb7c1 b6d6f1','paper','M-9 0H3V8H-9ZM3 3L9 0V8L3 5M-3-4A3 3 0 1 0-9-4A3 3 0 1 0-3-4M3-4A3 3 0 1 0-3-4A3 3 0 1 0 3-4',6),
  'cant-love-you-anymore':paint('1d1833 854661 ff90ad 89e9ea','glow','M-1-5C-7-13-15-2-1 8L-3 2L0 0ZM2-5C7-13 15-2 2 8V4L4 1Z',4),
  'jam-jam':paint('29102a 98264e ff8496 ffe39c','petal','M-7-5H7V8H-7ZM-8-8H8V-5H-8ZM-7-2H7M-7 5H7',9),
  'black-out':paint('0c1028 443280 88e3ff f29cff','meter','M-9-6H9L0 3ZM0 3V9M-5 9H5M2-2L6-10',11),
  'full-stop':paint('151928 425371 b7cbff ffcc9c','paper','M-6-2V-9H6V-2M-8-2H8L10 6H-10ZM-5 2H5M-3 9H3',8),
  'through-the-night':paint('071632 264171 ffd592 afbfff','glow','M-6 6V-5H6V6ZM-8 8H8M-7-5L0-10L7-5M0 2V-1',7),
  'love-alone':paint('251629 824d70 f4b7c7 d5c8fb','leaf','M-6 9V2H6V9M-5 2V-8H5V2M-8 5H8',6),
  'dear-name':paint('0c1638 36508e a2bdff ffe0dc','cosmos','M-10-5L-3-2L2-9L4-1L10-5L4 4L-3 7ZM-3-2L4 4',10),

  shoes:cat('220f35 673378 ff9ac7 fbd67f','confetti','M-5-9H3V-2L9 4V7H-6V4L-4 1ZM-4-5H3M-4-2H3',8),
  zeze:cat('0d1f2c 376058 a4e489 e8afff','leaf','M0 9V-2Q0-9 8-9Q9-1 0-1M0 5Q-10 4-9-5Q0-5 0 5',5),
  'twenty-three':cat('24102f 793271 ff96d2 9cebd3','confetti','M-9-1H9V8H-9ZM-9 3H9M0-1V-5M0-9L1-7M-5-4V-1M5-4V-1',12),
  'the-shower':cat('13162f 484889 a6bfff 95ede1','foam','M-7 2C-12 1-11-5-6-5C-4-11 4-11 5-5C11-6 11 2 7 2ZM-5 5L-7 8M1 5L-1 8M7 5L5 8',7),
  'red-queen':cat('240c20 812240 ff677e ffe0a1','confetti','M-7 8H7L3 4L5-5L0-1L-5-5L-3 4ZM0-9V-5M-2-7H2',6),
  knees:cat('17142b 624368 eac0eb ffe2ae','glow','M-8 5Q0 12 8 5M-5 6L-3 0H5L7 6M-3 0L-7-6L-3-9L1 0',9),
  glasses:cat('12152d 444284 87e5ff f7b0da','paint','M-1 1A4.5 4.5 0 1 0-10 1A4.5 4.5 0 1 0-1 1M10 1A4.5 4.5 0 1 0 1 1A4.5 4.5 0 1 0 10 1M-1 0H1',10),
  heart:cat('250f32 943a73 ff9fc9 f8cdc7','glow','M0 9C-13-4-6-8 0-3C6-8 13-4 0 9ZM-5-3L-10-6L-7 1M5-3L10-6L7 1',8),

  'my-old-story':daisy('211312 7d4531 f7b889 fce3ac','paper','M-9-4H9V7H-9ZM-6-4L4-10M-5 0H1M-5 3H1M5 0V3',8),
  flower:daisy('201916 775039 ffcfa3 fff1bd','petal','M0-4C-6-14-13-4-4 0C-14 4-6 14 0 4C6 14 14 4 4 0C14-4 6-14 0-4ZM0-1V1',12),
  'pierrot-smiles-at-us':daisy('28191a 934038 ff9c79 fbd776','confetti','M-8-2L0-10L8-2Q10 7 0 9Q-10 7-8-2ZM-5 0H-2M2 0H5M-3 4Q0 7 3 4',6),
  'when-love-passes-by':daisy('241622 874e49 f7afae f9dfab','paper','M-9-6H8V6H-9ZM-9-6L0 2L8-6M-8 5L-3 0M8 6L3 1',5),
  'meaning-of-you':daisy('211813 715735 fad383 aae1c4','meter','M-4 0Q-2-5 1-2L7-9L9-7L2 0Q5 3 0 4Q-4 13-9 7Q-12 2-4 0ZM-4 3L-2 5',10),
  'dreams-in-summer-night':daisy('141c26 4b5262 fbdca6 96dbc1','cosmos','M0-10L2-2L9 0L2 2L0 10L-2 2L-9 0L-2-2ZM-9-7L-6-4',7),
  'boom-ladi-dadi':daisy('28171c 933f38 ff955b f7eb98','meter','M9 0A9 9 0 1 0-9 0A9 9 0 1 0 9 0M-9 0H9M0-9V9M-7-5H7M-7 5H7',16)
}
for(const [slug,scene] of Object.entries(archiveScenes))scene.mark='archive-'+slug
