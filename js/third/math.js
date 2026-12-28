// Grade 3 • math. Stable item indices allow delayed review with a different example.
(function(A){
  'use strict';
  const units=A.ThirdUnits=[];
  function unit(id,name,standard,teach,generate,count=24){
    units.push({id,subject:'Math',name,standard,teach,generate,count});
  }
  function q(text,key,why,model='',wrong=[]){
    const answer=String(key), choices=[...new Set([answer,...wrong.map(String)])];
    for(let d=1;choices.length<4 && d<10 && Number.isFinite(+key);d++){
      for(const n of [+key+d,+key-d]) if(n>=0&&!choices.includes(String(n))) choices.push(String(n));
    }
    return {text,answer,choices:choices.slice(0,4),why,model};
  }
  function grid(w,h) {return Array(h).fill('▢ '.repeat(w).trim()).join('\n');}
  function strip(n,d){return '■'.repeat(n)+'□'.repeat(d-n);}
  unit('groups','Equal groups','3.OA.1–3','A product counts all the objects. Share the total by the number of groups to find the size of one group.',i=>{
    const a=2+i%5,b=3+Math.floor(i/5)%5,n=a*b;
    return i%2?q('Share '+n+' plums equally among '+a+' friends. How many per friend?',b,a+' × '+b+' = '+n+'. Make '+a+' equal groups.', '',[a,n-a]):
      q(a+' baskets hold '+b+' apples each. How many apples in all?',n,Array(a).fill(b).join(' + ')+' = '+n,grid(b,a),[a+b,b]);
  });
  unit('facts','Fact families','3.OA.4, 6–7','Use a known product to divide. If 6 × 4 = 24, then 24 ÷ 6 = 4.',i=>{
    const j=(Math.floor(i/3)+17*(i%3))%100,a=1+(j+2)%10,b=1+(Math.floor(j/10)+j*3+3)%10,n=a*b;
    const text=[a+' × '+b+' = ?',n+' ÷ '+a+' = ?',a+' × ? = '+n][i%3];
    return q(text,i%3===0?n:b,a+' groups of '+b+' make '+n+'. Divide by '+a+' to undo the multiplication.');
  },300);
  unit('split','Break apart a product','3.OA.5','Split one factor into easier parts. 7 × 4 = (5 × 4) + (2 × 4).',i=>{
    const a=6+i%4,b=2+Math.floor(i/4);
    return q(a+' × '+b+' = (5 × '+b+') + (? × '+b+')',a-5,'Split '+a+' into 5 and '+(a-5)+'. Both parts have groups of '+b+'.');
  });
  unit('steps','Two-step stories','3.OA.8','Write the first step, then use its result. Check that giving things away makes your answer smaller.',i=>{
    // Preserve the original 24 indices for saved examples.
    const j=i%24,a=3+j%6,b=4+Math.floor(j/6),c=2+j%4;
    if(i<24)return q('We picked '+a+' bags of '+b+' pears, then gave away '+c+' pears. How many remain?',a*b-c,a+' × '+b+' = '+a*b+'. Subtract '+c+' to get '+(a*b-c)+'.','',[a*b,a*b+c]);
    if(i<48){
      const total=a*b+c;
      return q('Pip sets aside '+c+' of '+total+' muffins. The rest go equally onto '+a+' plates. How many on each plate?',b,
        total+' − '+c+' = '+a*b+' muffins to share. '+a*b+' ÷ '+a+' = '+b+' per plate.','',[a*b,b+c]);
    }
    const extra=2+j%3,total=a*(b+extra);
    return q('Each of '+a+' baskets holds '+b+' apples and '+extra+' peaches. How many pieces of fruit in all?',total,
      b+' + '+extra+' = '+(b+extra)+' in one basket. '+a+' × '+(b+extra)+' = '+total+' in all.','',[a*b+extra,b+extra,a*b]);
  },72);
  // Rotate through the three strategies before changing the quantities.
  const steps=units.find(u=>u.id==='steps');
  steps.nextIndex=i=>(i<48?i+24:(i+1)%24);
  // Keep the same pair of operations for one example with new amounts.
  steps.followUp=(i,recent)=>{
    const start=i-i%24;
    for(let offset=7;offset<24;offset++){
      const j=start+(i+offset)%24;
      if(!recent.includes(j) && steps.generate(j).answer!==steps.generate(i).answer)return j;
    }
  };
  steps.coach=(i,choice)=>{
    const j=i%24,a=3+j%6,b=4+Math.floor(j/6),c=2+j%4;
    if(i<24){
      if(choice===a*b)return 'You found all the pears. How many did we give away?';
      if(choice===a*b+c)return 'Giving pears away makes the total smaller. Subtract the gift.';
      return 'Find the pears in all the bags first. Then take away '+c+'.';
    }
    if(i<48){
      if(choice===a*b)return 'That counts all the muffins left. Share them equally among '+a+' plates.';
      return 'Set aside '+c+' muffins first. Divide the rest by '+a+'.';
    }
    const extra=2+j%3;
    if(choice===b+extra)return 'That counts one basket. How many baskets are there?';
    if(choice===a*b)return 'That counts just the apples. Each basket also has peaches.';
    if(choice===a*b+extra)return 'Each basket gets '+extra+' peaches. Count peaches in all '+a+' baskets.';
    return 'Add the fruit in one basket. Multiply by the number of baskets.';
  };
  unit('patterns','Patterns in products','3.OA.9','Moving one row down a multiplication table adds one more group.',i=>{
    const n=i%8+2,k=1+Math.floor(i/8);
    return q('Each row adds '+n+'. What comes next?',(k+3)*n,'One more group adds '+n+' to '+(k+2)*n+'.', [k,k+1,k+2].map(j=>j*n).join('   →   ')+'   →   ?');
  });
  unit('round','Round on a number line','3.NBT.1','Find the two neighboring tens or hundreds. Choose the closer one. At the midpoint, round up.',i=>{
    const step=i%2?100:10,n=113+(i*37)%765,lo=Math.floor(n/step)*step;
    return q('Round '+n+' to the nearest '+(step===10?'ten':'hundred')+'.',Math.round(n/step)*step,'The halfway point is '+(lo+step/2)+'. Compare '+n+' with that point.',lo+' ───── '+(lo+step),[lo,lo+step,lo-step,lo+2*step]);
  });
  unit('hundreds','Calculate within 1,000','3.NBT.2','Line up the place values. Trade a hundred for ten tens or a ten for ten ones when needed.',i=>{
    const a=413+i*11,b=128+i*5;
    return q(a+(i%2?' − ':' + ')+b,i%2?a-b:a+b,'Handle '+Math.floor(b/100)*100+' first, then '+b%100+'. Check with the opposite operation.','',[(i%2?a-b:a+b)+10,(i%2?a-b:a+b)-100]);
  });
  unit('tens','Multiply tens','3.NBT.3','Think in tens. Three groups of 20 are six tens.',i=>{
    const a=i%8+2,b=2+Math.floor(i/8);
    return q(a+' × '+b+'0 = ?',10*a*b,a+' × '+b+' = '+a*b+' tens. Each ten is worth 10.','',[a*b,10*(a+b)]);
  });
  const den=[2,3,4,6,8];
  unit('parts','Fraction strips','3.NF.1, 3.G.2','Equal pieces matter. The bottom number counts all equal parts. The top counts the shaded parts.',i=>{
    const d=den[i%5],n=1+Math.floor(i/5)%d;
    if([10,15,16,20,21,22].includes(i)){
      const k=[10,15,16,20,21,22].indexOf(i)+1;
      return q('What fraction of the strip is NOT shaded?',(8-k)+'/8','Count the empty squares. There are '+(8-k)+' out of 8.',strip(k,8),
        [k+'/8',(7-k)+'/8',(9-k)+'/8','8/8']);
    }
    return q('What fraction of this strip is shaded?',n+'/'+d,'There are '+d+' equal pieces and '+n+' shaded.',strip(n,d),[(n-1)+'/'+d,n+'/'+(d+1),(n+1)+'/'+d]);
  });
  unit('line','Fractions on a line','3.NF.2','Count spaces from zero. The number of equal spaces in one whole gives the denominator.',i=>{
    const d=den[i%5],n=1+Math.floor(i/5)%(d-1);
    const back=[5,10,11,15,16,17,20,21,22].indexOf(i);
    if(back>=0){
      const size=back<5?6:8, jumps=1+back%5, left=size-jumps;
      return q('How far is it from the dot to 1?',left+'/'+size,
        'Count the '+left+' spaces to the right. Each is 1/'+size+'.',
        '0'+'─┊'.repeat(jumps-1)+'─●'+'─┊'.repeat(left-1)+'─1',
        [jumps+'/'+size,(left-1)+'/'+size,(left+1)+'/'+size,'0/'+size,'1/'+size]);
    }
    return q('Which number is at the dot?',n+'/'+d,'Move '+n+' jumps of 1/'+d+' from zero.', '0'+'─┊'.repeat(n-1)+'─●'+'─┊'.repeat(d-n-1)+'─1',[(n-1)+'/'+d,(n+1)+'/'+d,n+'/'+(d+1)]);
  });
  unit('whole','Past one whole','3.NF.2b, 3c','A full trip from 0 to 1 is one whole. Keep counting equal jumps past 1.',i=>{
    const d=i===6?4:[2,3,4][i%3], extra=i===6?4:1+Math.floor(i/3)%d;
    return q('How far is the dot from zero in jumps of 1/'+d+'?',(d+extra)+'/'+d,'One whole is '+d+'/'+d+'. Add '+extra+' more jumps.', '0'+'─┊'.repeat(d-1)+'─1'+'─┊'.repeat(extra-1)+'─●',[extra+'/'+d,(d+extra-1)+'/'+d,(d+extra+1)+'/'+d]);
  },9);
  unit('equal','Equivalent fractions','3.NF.3a–c','Use equal-sized wholes. Split each part into two smaller parts. The shaded amount stays the same.',i=>{
    const d=2+i%3,n=1+Math.floor(i/3)%d;
    if([6,9,10].includes(i)){
      const k=[6,9,10].indexOf(i)+1;
      return q('Which fraction equals '+2*k+'/8?',k+'/4','Pair the eighths. Two eighths make one fourth.',strip(2*k,8),
        [k+'/8',(k+1)+'/4',(k-1)+'/4']);
    }
    return q('Which fraction equals '+n+'/'+d+'?',2*n+'/'+(2*d),'Split each part in two. Double both counts to keep the same amount.',strip(n,d).split('').map(x=>x+x).join(''),[n+'/'+(2*d),(2*n-1)+'/'+(2*d),(2*n+1)+'/'+(2*d)]);
  },12);
  unit('compare','Compare fractions','3.NF.3d','For the same whole, more equal pieces means smaller pieces. With equal denominators, count shaded pieces.',i=>{
    const j=[8,12,13,16,17,20,21,22].indexOf(i);
    if(j>=0){
      const [a,b]=[[2,1],[3,2],[4,1],[5,5],[6,4],[7,3],[8,7],[1,6]][j];
      return q(a+'/8  ?  '+b+'/8',a===b?'=':a>b?'>':'<','Each piece is one eighth. Compare '+a+' pieces with '+b+'.',strip(a,8)+'\n'+strip(b,8),['=','<','>']);
    }
    const d=[3,4,6,8][i%4],a=1+Math.floor(i/4)%(d-1), b=i%6===5?a:i%2?a+1:a, e=i%2?d:8;
    return q(a+'/'+d+'  ?  '+b+'/'+e,a*e===b*d?'=':a*e>b*d?'>':'<',d===e?'Both have the same size parts. Compare the top numbers.':'Both take '+a+' pieces. Eighths are smaller.','',['=','<','>']);
  });
  unit('time','Time to the minute','3.MD.1','Count forward to the next hour and then add the remaining minutes.',i=>{
    const m=36+i,n=25+i%8;
    return q('A walk starts at 2:'+m+' and lasts '+n+' minutes. How many minutes after 3 does it end?',m+n-60,'It takes '+(60-m)+' minutes to reach 3. Subtract that from '+n+'.');
  });
  unit('measure','Mass and liquid volume','3.MD.2','Grams and kilograms measure mass. Liters measure liquid volume. Combine like units.',i=>{
    const a=2+i%6,b=2+Math.floor(i/6),u=['liters','grams','kilograms'][i%3];
    return q(a+' equal '+(i%3?'bags weigh '+b+' '+u:'jugs hold '+b+' liters')+' each. How many '+u+' altogether?',a*b,'Add '+b+' '+u+' a total of '+a+' times.');
  });
  unit('graphs','Scaled graphs','3.MD.3','Read the key first. Subtract the bar lengths, then multiply the difference by the scale.',i=>{
    const n=2+i%4,a=5+Math.floor(i/4)%3,b=1+Math.floor(i/12);
    return q('Each square means '+n+' votes. How many more votes for pears?',(a-b)*n,(a-b)+' extra squares × '+n+' votes.', 'Pears  '+'■'.repeat(a)+'\nPlums  '+'■'.repeat(b));
  });
  unit('plot','Measure and plot','3.MD.4','Each dot is one measurement. Each step on this ruler is a quarter inch.',i=>{
    const k=1+i%4,n=1+Math.floor(i/4);
    return q('How many ribbons measure '+['¼','½','¾','1'][k-1]+' inch?',n,'Count only the dots beside that length.', ['¼','½','¾','1'].map((v,j)=>v+' in  '+ '●'.repeat(j+1===k?n:1+(j+i)%5)).join('\n'));
  });
  unit('area','Area and perimeter','3.MD.5–8','Area counts square tiles inside. Perimeter is the distance around all four edges.',i=>{
    const w=3+i%6,h=2+Math.floor(i/6);
    return q('Each tile is one unit wide. Find the '+(i%2?'perimeter in units.':'area in square units.'),i%2?2*(w+h):w*h,'Area is '+w+' × '+h+'. Perimeter is '+w+' + '+h+' + '+w+' + '+h+'.',grid(w,h),[w+h,w*h,2*(w+h)]);
  });
  unit('join','Add areas','3.MD.7d','Split an L-shaped garden into rectangles without overlap. Add their areas.',i=>{
    const a=3+i%5,b=1+Math.floor(i/5);
    return q('What is the area in square units?',a*2+b*2,'Two rows of '+a+' plus '+b+' rows of two.',grid(a,2)+'\n'+grid(2,b));
  });
  unit('properties','Turn and regroup','3.OA.5','Turning an array swaps rows and columns. Regrouping factors changes which pair you multiply first, while the product stays the same.',i=>{
    const a=2+i%4,b=3+Math.floor(i/4),c=2+i%3;
    return i%2?q('('+a+' × '+b+') × '+c+' = '+a+' × ('+b+' × ?)',c,'The same three factors appear on both sides. Only the parentheses move.'):
      q(a+' × '+b+' = '+b+' × ?',a,'Rotate the rectangle a quarter turn and count the columns.',grid(b,a));
  },12);
  unit('shape','Quadrilateral families','3.G.1','A quadrilateral has four straight sides. Rectangles have four right angles. Rhombuses have four equal sides. Squares have both properties.',i=>{
    const [clue,key]=[['four equal sides and four right angles','Square'],['four right angles but unequal side lengths','Rectangle'],['four equal sides but no right angles','Rhombus'],['exactly three straight sides','Triangle']][i];
    return q('Which shape can have '+clue+'?',key,'Check both the angles and side lengths. A square is both a rectangle and a rhombus.','',['Square','Rectangle','Rhombus','Triangle']);
  },4);
})(window.Arcade);
