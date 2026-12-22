/* The 48 walls of the Journey, eight for each place. Rows are written as the left half and mirrored,
   or in full when the two sides differ. a-f ice colours, 2 and 3 thicker ice, ? gift, * ember, # stone,
   ~ at the start: the row slides from side to side. */
const LEVELS=[
  /* ---- Meadow: plain ice, then gifts ---- */
  ['aaaaa','bb?bb','ccccc','dddd?'],
  ['..aaa','.abbb','abb?b','.abbb','..aaa'],
  ['ab.ab','ab.ab','ab?ab','ab.ab','ab.ab','ab.ab'],
  ['a....','ba...','cba..','dcba.','edc?a','dcba.','cba..'],
  ['.ccc.','c...c','c.f.c','c.?.c','c...c','.ccc.','....e','...ee'],
  ['eeeee','e....','e.bbb','e.b?b','e.bbb','e....','eeeee'],
  ['22222','.....','aa.aa','b?.bb','aa.aa','.....','ddddd'],
  ['.a.a.','ababa','bcbcb','cdcdc','.d?d.','..e.e','...e.','....e'],
  /* ---- Orchard: embers that burst, thicker ice ---- */
  ['bbbbb','bb*bb','bbbbb','.....','ccccc','cc*cc','ccccc'],
  ['...cc','..c*c','.cccc','c?ccc','.cccc','..ccc','....2','....2','....2'],
  ['2a2a2','a2a2a','2a*a2','a2a2a','2a?a2'],
  ['a.b.c','a.b.c','*.?.*','a.b.c','a.b.c','a.b.c','2.2.2'],
  ['..222','.2ccc','2cc*c','2c?cc','2cc*c','.2ccc','..222'],
  ['ee..e','eee..','*eee.','.eee?','..eee','*..ee','ee..e','eee..'],
  ['bbbb.','b*b.d','bbb.d','bb.dd','b.d*d','.dddd','?dddd'],
  ['33333','ababa','.*.*.','babab','.....','c?c?c','22222'],
  /* ---- Pond: rows that slide ---- */
  ['aaaaa','aaaaa','.....','~..ddd','.....','fffff','ff?ff'],
  ['~...22','bbbbb','b...b','b.?.b','b...b','bbbbb','~..222'],
  ['aa.aa','.....','~.bbbb','.....','~.c?cc','.....','~.dddd','.....','ee.ee'],
  ['..f..','.fff.','ff?ff','.fff.','..f..','.....','~..2*2','.....','aa..a'],
  ['....a','~..aaa','...aa','.....','bbb?b','b*bbb','bbbbb','.....','~...cc'],
  ['~.2222','~..222','~...22','.....','ddddd','d?d*d','ddddd'],
  ['a.a.a','.....','~..b*b','.....','a?a.a','.....','~..b*b','.....','a.a.a','22222'],
  ['33.33','.....','~.*aa*','~..aaa','.....','eeeee','e?e*e','.....','~...33'],
  /* ---- Birch wood: stone, which never breaks ---- */
  ['bbbbb','bb?bb','b#bbb','bbbbb','.....','ccccc','#..cc'],
  ['a#a#a','a.a.a','a.a?a','a.a.a','a.a.a','a.a.a','2.2.2'],
  ['ccccc','c#..c','c#.*c','c#..c','c##.c','ccccc','?ccc?'],
  ['..#..','.a#b.','aa#bb','a*#?b','aa#bb','aa.bb','22.22'],
  ['fffff','f###.','f#?#.','f#ff.','f#fff','f.fff','ff*ff'],
  ['~..e*e','#....','ddddd','d?ddd','#....','bbbbb','b*bbb','#....','~..222'],
  ['2.2.2','#.#.#','aaaaa','a*a?a','aaaaa','#.#.#','2.2.2'],
  ['....#','...a?','..a*a','.aaaa','aa33a','.....','##...','.b.bb','bbbbb'],
  /* ---- High pass: thick ice and long slides ---- */
  ['22222','2...2','2.*.2','2.?.2','2...2','22222'],
  ['....3','...32','..321','..3*2','.32a2','32a?a','2aaaa'].map(r=>r.replace('1','a')),
  ['~.2?22','#....','~.3*33','....#','~.2222','.....','aaaaa','bbbbb'],
  ['3a3a3','a*a*a','3a3a3','.....','~..2?2','.....','f2f2f','2f2f2'],
  ['##.##','ccccc','c3c3c','c*c?c','ccccc','.....','2#2.2','aaaaa'],
  ['3.3.3','2.2.2','a.a.a','*.?.*','a.a.a','2.2.2','3.3.3','~..bbb'],
  ['..333','.3...','3..22','3.2*2','3..22','.3.?.','..333','.....','ddddd'],
  ['22222','3***3','2a?a2','22222','.....','~...##','.....','2b2b2','b2b2b'],
  /* ---- Shore: everything at once ---- */
  ['e...e','ee.ee','2e2e2','.2*2.','..?..','.2*2.','2f2f2','ff.ff','f...f'],
  ['~..333','aaaaa','a#a*a','aaaaa','~..333','bbbbb','b*b#b','b?bbb'],
  ['2222#','2..2#','2.*2.','2..2.','2222.','.....','#cccc','.c..c','.c*?c','.cccc'],
  ['~.3333','.....','~.2*22','.....','~.3?33','.....','~.2*22','.....','~.aaaa','#...#'],
  ['3#3#3','a.a.a','a*a*a','a.a.a','2?2?2','.....','#3#3.','b.b.b','bbbbb'],
  ['..3..','.323.','32*23','.323.','..3..','~..#..','aa..a','a?a.a','aa*aa','22.22'],
  ['22222','3#.#3','2.*.2','3#?.3','33.33','.....','~..2a2','~..a*a','.....','fffff'],
  ['....3','...33','3.3*3','33323','33?33','.3#33','..332','~...3*','.....','2a2a2','a*a*a']
];
if(typeof SM!=='undefined')SM.setLevels(LEVELS);
if(typeof module!=='undefined')module.exports=LEVELS;
