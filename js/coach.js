/* Words: how each mode works, and the Learn to play lessons. */
const COACH=(()=>{
  const MODES={
    journey:{name:'Journey',short:'Journey',desc:'48 walls of ice through six places',
      rules:['Break all the ice to let spring in and open the next wall.','You have three sparks for each wall. Lose none and you earn three stars.','The next three walls are always open, so you can skip a hard one.']},
    daily:{name:'Daily Thaw',short:'Daily',desc:'Today’s three walls, same for everyone',
      rules:['Everyone gets the same three walls each day.','Three sparks have to last for all of them. Every spark you still have at the end is worth 500 points.','Your first game each day is your score for the day. Play days in a row to build a streak.']},
    classic:{name:'Classic',short:'Classic',desc:'Three sparks. How far can you get?',
      rules:['Clear wall after wall. Each one is a little faster.','You earn an extra spark at 3,000 points, at 9,000, and every 12,000 after that.','The game ends when you lose your last spark.']},
    avalanche:{name:'Avalanche',short:'Avalanche',desc:'The ice keeps coming down',
      rules:['New ice slides in from the top and the whole wall creeps toward you.','Keep it above the dashed line. If it gets there, or you lose your last spark, the game is over.','Clear every brick on the screen for 500 points.']},
    volley:{name:'Volley',short:'Volley',desc:'Aim, let go, and plan your bounces',
      rules:['Drag to aim, then lift your finger to send out all your sparks.','The number on a brick is how many hits it needs.','After each turn the ice comes one row closer. Pick up +1 to get another spark.','The game ends when ice reaches the ground. Your score is how many turns you last.','Tap Bring back to end a long turn early.']},
    calm:{name:'Calm',short:'Calm',desc:'Slow and easy, and you can’t lose',
      rules:['A bank of snow bounces the spark back up, so you can’t lose it.','It never gets faster, and there’s always another wall.','Finish whenever you like from the pause menu.']}
  };
  const GENERAL=['Where the spark lands on the paddle sets where it goes: the middle sends it up, the ends send it out wide.','Every brick you break before the spark comes back to the paddle is worth a little more.','White-edged ice is thick and takes two or three hits. Snow-topped stone never breaks.','Glowing embers burst and melt everything around them.','Red presents always drop a gift, and other bricks sometimes do.','When only a few bricks are left and you haven’t hit one for a while, they melt by themselves.'];
  const HOW=['Drag anywhere to move the paddle. Your finger doesn’t have to be on it.','Lift your finger (or tap) to let the spark go.','On a keyboard: arrows move, Space lets go, P pauses.'];
  const GIFTS=[['multi','Each spark becomes three'],['wide','A longer paddle'],['heat','Sparks melt straight through ice'],['beam','The paddle fires beams of sun'],['catch','Sparks stick until you lift your finger'],['slow','Everything slows down'],['net','A snowbank stops sparks from falling'],['life','One more spark']];
  const LESSONS=[
    {k:'bounce',name:'Bounce the spark',about:'Move the paddle and break some ice',wall:['.....','aaaaa','bbbbb'],goal:g=>g.bricks>=6,tip:'Drag anywhere to move the paddle, then lift your finger to let the spark go. Break 6 bricks.'},
    {k:'aim',name:'Aim with the edges',about:'Send the spark out wide',wall:['.....','a........a','b........b','c........c','.....','.....'],goal:g=>g.bricks>=2,tip:'Catch the spark near an end of the paddle to send it out wide. Break 2 of the bricks at the sides.'},
    {k:'gift',name:'Catch a gift',about:'Presents drop something useful',wall:['.....','?????','aaaaa'],only:'multi',goal:g=>g.gifts>=1,tip:'Break a red present, then catch what falls out of it with the paddle.'},
    {k:'ember',name:'Set off an ember',about:'Melt a whole patch at once',wall:['22222','22*2*','22222'],goal:g=>g.bursts>=1,tip:'Hit a glowing ember. It bursts and melts everything around it.'}
  ];
  return{MODES,GENERAL,HOW,GIFTS,LESSONS};
})();
if(typeof module!=='undefined')module.exports=COACH;
