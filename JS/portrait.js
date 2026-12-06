/* 手机竖屏：重新排布原图层，保持每个角色和按钮的原始比例。 */
window.DogRacePortrait = (() => {
 const query=matchMedia('(max-width: 900px) and (orientation: portrait)');
 const patterns=new WeakMap(),dogs=new Map(),originalStyles=new Map();
 const $=id=>document.getElementById(id);
 function viewport(canvas){const rect=canvas.parentElement.getBoundingClientRect(),w=480,h=Math.round(rect.height/Math.max(1,rect.width)*w),dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);return{w,h,c};}
 function crop(c,image,box,x,y,w){const [sx,sy,sw,sh]=box;c.drawImage(image,sx,sy,sw,sh,x,y,w,w*sh/sw);return w*sh/sw;}
 function place(el,x,y,w,h,W,H){if(!originalStyles.has(el))originalStyles.set(el,el.getAttribute('style'));Object.assign(el.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});}
 function paper(c,source,w,h,box){let tile=patterns.get(source);if(!tile){tile=document.createElement('canvas');tile.width=box[2];tile.height=box[3];tile.getContext('2d').drawImage(source,...box,0,0,box[2],box[3]);patterns.set(source,tile);}c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,w,h);}
 function homeDog(source,box,key){if(dogs.has(key))return dogs.get(key);const cv=document.createElement('canvas');cv.width=box[2];cv.height=box[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(source,...box,0,0,cv.width,cv.height);const d=c.getImageData(0,0,cv.width,cv.height),mask=new Uint8Array(cv.width*cv.height),seen=mask.slice();for(let i=0;i<mask.length;i++){const n=i*4,r=d.data[n],g=d.data[n+1],b=d.data[n+2];mask[i]=!(r>180&&r-g>27&&b-g>9)&&!(g>r*.95&&g>b*1.15)?1:0;}
  let best=[];for(let n=0;n<mask.length;n++){if(!mask[n]||seen[n])continue;const q=[n];seen[n]=1;for(let j=0;j<q.length;j++){const a=q[j],x=a%cv.width,y=Math.floor(a/cv.width);for(const b of[x?a-1:-1,x<cv.width-1?a+1:-1,y?a-cv.width:-1,y<cv.height-1?a+cv.width:-1])if(b>=0&&mask[b]&&!seen[b]){seen[b]=1;q.push(b);}}if(q.length>best.length)best=q;}mask.fill(0);best.forEach(i=>mask[i]=1);
  // 填补轮廓内部，白色毛发也完整保留。
  const outside=seen.fill(0),q=[];for(let x=0;x<cv.width;x++)q.push(x,(cv.height-1)*cv.width+x);for(let y=0;y<cv.height;y++)q.push(y*cv.width,y*cv.width+cv.width-1);for(let j=0;j<q.length;j++){const a=q[j];if(mask[a]||outside[a])continue;outside[a]=1;const x=a%cv.width,y=Math.floor(a/cv.width);if(x)q.push(a-1);if(x<cv.width-1)q.push(a+1);if(y)q.push(a-cv.width);if(y<cv.height-1)q.push(a+cv.width);}for(let i=0;i<mask.length;i++)if(outside[i])d.data[i*4+3]=0;c.putImageData(d,0,0);dogs.set(key,cv);return cv;
 }
 function drawHome(canvas,{source,layers,sunRays,sunBody,time,animated}){const{w,h,c}=viewport(canvas);c.clearRect(0,0,w,h);paper(c,source,w,h,[650,460,320,80]);
  // 原太阳和原光芒独立旋转，太阳脸保持正向。
  c.save();c.translate(60,Math.max(70,h*.09));c.scale(.34,.34);c.rotate(time*.12);c.drawImage(sunRays.image,-159,-163);c.restore();c.drawImage(sunBody.image,6,Math.max(70,h*.09)-55,116,113);
  for(let i=0;i<3;i++){const l=layers.filter(l=>l.type==='cloud')[i];if(!l)continue;const x=[w*.48,-25,w*.65][i]+Math.sin(time*.28+i)*20,y=[h*.05,h*.34,h*.48][i];c.drawImage(l.image,x,y,[140,100,130][i],l.h/l.w*[140,100,130][i]);}
  crop(c,source,[585,25,510,160],w*.23,h*.12,w*.54);
  crop(c,source,[350,188,975,200],w*.035,h*.27,w*.93);
  const ground=h-65,dh=Math.min(270,h*.30),dw=dh,positions=[w*.26,w*.74];
  // 原生角色像素抠层，坐姿保持固定；眼睛仍来自首页实时动画画布。
  for(let i=0;i<2;i++){const box=i?[1060,520,315,340]:[270,520,350,340],dog=homeDog(source,box,'home'+i),width=dh*dog.width/dog.height,dx=positions[i]-width/2,dy=ground-dh;c.drawImage(dog,dx,dy,width,dh);
   const eyes=i?[[1176,613],[1243,611]]:[[425,607],[490,604]];for(const [ex,ey]of eyes){const sw=38,sh=46;c.drawImage(animated,ex-sw/2,ey-sh/2,sw,sh,dx+(ex-box[0]-sw/2)/box[2]*width,dy+(ey-box[1]-sh/2)/box[3]*dh,sw/box[2]*width,sh/box[3]*dh);}
   const name=layers.filter(l=>l.type==='name')[i];if(name){c.save();c.translate(positions[i],dy-40);c.rotate(Math.sin(time*1.12+i)*.018);c.drawImage(name.image,-85,-42,170,170*name.h/name.w);c.restore();}}
  crop(c,source,[0,850,1672,91],0,ground,w);crop(c,source,[0,730,260,210],-25,ground-65,120);crop(c,source,[1410,730,262,210],w-95,ground-65,120);
  const buttonW=w*.76,buttonH=buttonW*105/398,buttonY=h*.50;crop(c,source,[637,663,398,105],(w-buttonW)/2,buttonY,buttonW);place($('start-game'),(w-buttonW)/2,buttonY,buttonW,buttonH,w,h);
  for(const [i,item]of layers.filter(l=>l.type==='item').entries()){const s=55,x=i?w-70:25,y=h*.43+Math.sin(time*1.2+i)*4;c.drawImage(item.image,x,y,s,s*item.h/item.w);}
 }
 function drawCharacters(canvas,{a,selected,progress,motion,reduce}){const{w,h,c}=viewport(canvas);c.clearRect(0,0,w,h);paper(c,a.base,w,h,[750,165,160,40]);
  const backW=104;crop(c,a.base,[26,28,250,82],18,22,backW);place(document.querySelector('#character-screen .back'),18,22,backW,44,w,h);
  c.fillStyle='#542638';c.font='27px Daruma';c.textAlign='center';c.fillText('CHOOSE YOUR DOG',w/2,106);
  const avatarY=h*.15,avatarSize=Math.min(132,h*.16);for(let i=0;i<2;i++){const x=w*(i?.72:.28)-avatarSize/2;c.save();c.beginPath();c.arc(x+avatarSize/2,avatarY+avatarSize/2,avatarSize/2,0,Math.PI*2);c.clip();const box=i?[25,518,250,250]:[36,204,232,232];c.drawImage(a.base,...box,x,avatarY,avatarSize,avatarSize);c.restore();if((selected==='milk')===!!i)crop(c,a.base,[216,514,74,68],x+avatarSize-34,avatarY-2,36);c.font='23px Daruma';c.fillText(i?'Milk Tea':'Seven',x+avatarSize/2,avatarY+avatarSize+27);place(document.querySelector('[data-character="'+(i?'milk':'seven')+'"]'),x,avatarY,avatarSize,avatarSize+34,w,h);}
  const heroW=Math.min(w*.86,h*.28*a.hero.w/a.hero.h),heroH=heroW*a.hero.h/a.hero.w,heroY=h*.35,m=reduce?motion(1):motion(progress);c.save();c.globalAlpha=m.alpha;c.translate(w/2+m.x*.32,heroY+heroH*.8+m.y);c.rotate(m.angle);c.drawImage(a.hero.image,-heroW/2,-heroH*.8,heroW,heroH);c.restore();
  const toyW=selected==='seven'?76:42,toyP=Math.min(1,progress*1.15),tm=reduce?motion(1):motion(toyP);c.save();c.globalAlpha=tm.alpha;c.translate(w*.84+tm.x*.22,heroY+30-Math.sin(toyP*Math.PI)*(selected==='seven'?55:30));c.rotate(selected==='seven'?(1-toyP)*Math.PI*2:0);c.drawImage(a.toy.image,-toyW/2,-toyW/2,toyW,toyW*a.toy.h/a.toy.w);c.restore();
  const nameY=h*.66;crop(c,a.base,[1100,160,550,200],w*.19,nameY,w*.62);
  c.fillStyle='#542638';c.font='21px Daruma';const lines=selected==='seven'?['Catch the fun.','Born to chase the sky.']:['Small ball, big adventures.','Always ready to play.'];lines.forEach((s,i)=>c.fillText(s,w/2,h*.80+i*26));
  const goW=w*.72,goH=goW*145/470,goY=h*.90-goH*.35;crop(c,a.base,[1150,730,470,145],(w-goW)/2,goY,goW);place($('go'),(w-goW)/2,goY,goW,goH,w,h);
 }
 function restore(){if(query.matches)return;for(const[el,style]of originalStyles){if(style===null)el.removeAttribute('style');else el.setAttribute('style',style);}originalStyles.clear();}
 function resize(){restore();window.DogRaceHome?.resume();if(window.DogRaceSelect?.ready)window.DogRaceSelect.renderAt(Math.max(950,window.DogRaceSelect.state.elapsed));}
 query.addEventListener('change',resize);window.addEventListener('resize',resize);
 return{get active(){return query.matches},drawHome,drawCharacters};
})();
/* 手机竖屏布局：重新排布原有素材，保持素材比例。 */
window.DogRacePortrait = (() => {
  const query = matchMedia(
    '(max-width: 900px) and (orientation: portrait)'
  );

  const patterns = new WeakMap();
  const dogs = new Map();
  const originalStyles = new Map();

  const $ = id => document.getElementById(id);

  function viewport(canvas) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = 480;
    const h = Math.round(
      rect.height / Math.max(1, rect.width) * w
    );

    const dpr = Math.min(devicePixelRatio || 1, 2);

    if (
      canvas.width !== Math.round(w * dpr) ||
      canvas.height !== Math.round(h * dpr)
    ) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    return { w, h, c };
  }

  function crop(c, image, box, x, y, w) {
    const [sx, sy, sw, sh] = box;

    c.drawImage(
      image,
      sx, sy, sw, sh,
      x, y, w, w * sh / sw
    );

    return w * sh / sw;
  }

  function place(el, x, y, w, h, W, H) {
    if (!originalStyles.has(el)) {
      originalStyles.set(el, el.getAttribute('style'));
    }

    Object.assign(el.style, {
      left: x / W * 100 + '%',
      top: y / H * 100 + '%',
      width: w / W * 100 + '%',
      height: h / H * 100 + '%'
    });
  }

  function paper(c, source, w, h, box) {
    let tile = patterns.get(source);

    if (!tile) {
      tile = document.createElement('canvas');
      tile.width = box[2];
      tile.height = box[3];

      tile.getContext('2d').drawImage(
        source,
        ...box,
        0, 0, box[2], box[3]
      );

      patterns.set(source, tile);
    }

    c.fillStyle = c.createPattern(tile, 'repeat');
    c.fillRect(0, 0, w, h);
  }

  function homeDog(source, box, key) {
    if (dogs.has(key)) return dogs.get(key);

    const cv = document.createElement('canvas');
    cv.width = box[2];
    cv.height = box[3];

    const c = cv.getContext('2d', {
      willReadFrequently: true
    });

    c.drawImage(
      source,
      ...box,
      0, 0, cv.width, cv.height
    );

    const d = c.getImageData(0, 0, cv.width, cv.height);
    const mask = new Uint8Array(cv.width * cv.height);
    const seen = mask.slice();

    for (let i = 0; i < mask.length; i++) {
      const n = i * 4;
      const r = d.data[n];
      const g = d.data[n + 1];
      const b = d.data[n + 2];

      const pinkSky =
        r > 180 && r - g > 27 && b - g > 9;

      const greenGround =
        g > r * .95 && g > b * 1.15;

      mask[i] = !pinkSky && !greenGround ? 1 : 0;
    }

    let best = [];

    for (let n = 0; n < mask.length; n++) {
      if (!mask[n] || seen[n]) continue;

      const q = [n];
      seen[n] = 1;

      for (let j = 0; j < q.length; j++) {
        const a = q[j];
        const x = a % cv.width;
        const y = Math.floor(a / cv.width);

        const neighbors = [
          x ? a - 1 : -1,
          x < cv.width - 1 ? a + 1 : -1,
          y ? a - cv.width : -1,
          y < cv.height - 1 ? a + cv.width : -1
        ];

        for (const b of neighbors) {
          if (b >= 0 && mask[b] && !seen[b]) {
            seen[b] = 1;
            q.push(b);
          }
        }
      }

      if (q.length > best.length) best = q;
    }

    mask.fill(0);
    best.forEach(i => mask[i] = 1);

    // 填补轮廓内部，完整保留白色毛发。
    const outside = seen.fill(0);
    const q = [];

    for (let x = 0; x < cv.width; x++) {
      q.push(x, (cv.height - 1) * cv.width + x);
    }

    for (let y = 0; y < cv.height; y++) {
      q.push(
        y * cv.width,
        y * cv.width + cv.width - 1
      );
    }

    for (let j = 0; j < q.length; j++) {
      const a = q[j];
      if (mask[a] || outside[a]) continue;

      outside[a] = 1;

      const x = a % cv.width;
      const y = Math.floor(a / cv.width);

      if (x) q.push(a - 1);
      if (x < cv.width - 1) q.push(a + 1);
      if (y) q.push(a - cv.width);
      if (y < cv.height - 1) q.push(a + cv.width);
    }

    for (let i = 0; i < mask.length; i++) {
      if (outside[i]) d.data[i * 4 + 3] = 0;
    }

    c.putImageData(d, 0, 0);
    dogs.set(key, cv);

    return cv;
  }

  function drawHome(
    canvas,
    { source, layers, sunRays, sunBody, time, animated }
  ) {
    const { w, h, c } = viewport(canvas);

    c.clearRect(0, 0, w, h);

    // 首页背景：只取不包含文字的粉色区域。
    paper(c, source, w, h, [650, 460, 320, 80]);

    c.save();
    c.translate(60, Math.max(70, h * .09));
    c.scale(.34, .34);
    c.rotate(time * .12);
    c.drawImage(sunRays.image, -159, -163);
    c.restore();

    c.drawImage(
      sunBody.image,
      6,
      Math.max(70, h * .09) - 55,
      116,
      113
    );

    const clouds = layers.filter(
      layer => layer.type === 'cloud'
    );

    for (let i = 0; i < 3; i++) {
      const cloud = clouds[i];
      if (!cloud) continue;

      const x = [w * .48, -25, w * .65][i] +
        Math.sin(time * .28 + i) * 20;

      const y = [h * .05, h * .34, h * .48][i];
      const width = [140, 100, 130][i];

      c.drawImage(
        cloud.image,
        x, y,
        width,
        cloud.h / cloud.w * width
      );
    }

    // 旗子与标题。
    crop(
      c, source,
      [585, 25, 510, 160],
      w * .23, h * .12, w * .54
    );

    crop(
      c, source,
      [350, 188, 975, 200],
      w * .035, h * .27, w * .93
    );

    const ground = h - 65;
    const dogHeight = Math.min(270, h * .30);
    const positions = [w * .26, w * .74];

    for (let i = 0; i < 2; i++) {
      const box = i
        ? [1060, 520, 315, 340]
        : [270, 520, 350, 340];

      const dog = homeDog(source, box, 'home' + i);
      const width = dogHeight * dog.width / dog.height;
      const dx = positions[i] - width / 2;
      const dy = ground - dogHeight;

      c.drawImage(
        dog, dx, dy, width, dogHeight
      );

      // 眼睛取自首页实时动画画布，保留眨眼。
      const eyes = i
        ? [[1176, 613], [1243, 611]]
        : [[425, 607], [490, 604]];

      for (const [ex, ey] of eyes) {
        const sw = 38;
        const sh = 46;

        c.drawImage(
          animated,
          ex - sw / 2, ey - sh / 2, sw, sh,
          dx + (ex - box[0] - sw / 2) / box[2] * width,
          dy + (ey - box[1] - sh / 2) / box[3] * dogHeight,
          sw / box[2] * width,
          sh / box[3] * dogHeight
        );
      }

      const name = layers.filter(
        layer => layer.type === 'name'
      )[i];

      if (name) {
        c.save();
        c.translate(positions[i], dy - 40);
        c.rotate(Math.sin(time * 1.12 + i) * .018);

        c.drawImage(
          name.image,
          -85, -42,
          170,
          170 * name.h / name.w
        );

        c.restore();
      }
    }

    // 地面和两侧花草。
    crop(
      c, source,
      [0, 850, 1672, 91],
      0, ground, w
    );

    crop(
      c, source,
      [0, 730, 260, 210],
      -25, ground - 65, 120
    );

    crop(
      c, source,
      [1410, 730, 262, 210],
      w - 95, ground - 65, 120
    );

    // 原 START GAME 按钮素材与真实点击区域一起移动。
    const buttonW = w * .76;
    const buttonH = buttonW * 105 / 398;
    const buttonY = h * .50;

    crop(
      c, source,
      [637, 663, 398, 105],
      (w - buttonW) / 2,
      buttonY,
      buttonW
    );

    place(
      $('start-game'),
      (w - buttonW) / 2,
      buttonY,
      buttonW,
      buttonH,
      w,
      h
    );

    const items = layers.filter(
      layer => layer.type === 'item'
    );

    for (const [i, item] of items.entries()) {
      const size = 55;
      const x = i ? w - 70 : 25;
      const y = h * .43 + Math.sin(time * 1.2 + i) * 4;

      c.drawImage(
        item.image,
        x, y,
        size,
        size * item.h / item.w
      );
    }
  }

  function drawCharacters(
    canvas,
    { a, selected, progress, motion, reduce }
  ) {
    const { w, h, c } = viewport(canvas);

    c.clearRect(0, 0, w, h);

    // 这里是修正后的背景取样坐标，不包含任何标题文字。
    paper(c, a.base, w, h, [750, 165, 160, 40]);

    const backW = 104;

    crop(
      c, a.base,
      [26, 28, 250, 82],
      18, 22, backW
    );

    place(
      document.querySelector('#character-screen .back'),
      18, 22, backW, 44, w, h
    );

    c.fillStyle = '#542638';
    c.font = '27px Daruma';
    c.textAlign = 'center';
    c.fillText('CHOOSE YOUR DOG', w / 2, 106);

    const avatarY = h * .15;
    const avatarSize = Math.min(132, h * .16);

    for (let i = 0; i < 2; i++) {
      const x = w * (i ? .72 : .28) - avatarSize / 2;

      c.save();
      c.beginPath();

      c.arc(
        x + avatarSize / 2,
        avatarY + avatarSize / 2,
        avatarSize / 2,
        0,
        Math.PI * 2
      );

      c.clip();

      const box = i
        ? [25, 518, 250, 250]
        : [36, 204, 232, 232];

      c.drawImage(
        a.base,
        ...box,
        x, avatarY, avatarSize, avatarSize
      );

      c.restore();

      if ((selected === 'milk') === !!i) {
        crop(
          c, a.base,
          [216, 514, 74, 68],
          x + avatarSize - 34,
          avatarY - 2,
          36
        );
      }

      c.font = '23px Daruma';

      c.fillText(
        i ? 'Milk Tea' : 'Seven',
        x + avatarSize / 2,
        avatarY + avatarSize + 27
      );

      place(
        document.querySelector(
          '[data-character="' + (i ? 'milk' : 'seven') + '"]'
        ),
        x,
        avatarY,
        avatarSize,
        avatarSize + 34,
        w,
        h
      );
    }

    const heroW = Math.min(
      w * .86,
      h * .28 * a.hero.w / a.hero.h
    );

    const heroH = heroW * a.hero.h / a.hero.w;
    const heroY = h * .35;

    const m = reduce ? motion(1) : motion(progress);

    c.save();
    c.globalAlpha = m.alpha;

    c.translate(
      w / 2 + m.x * .32,
      heroY + heroH * .8 + m.y
    );

    c.rotate(m.angle);

    c.drawImage(
      a.hero.image,
      -heroW / 2,
      -heroH * .8,
      heroW,
      heroH
    );

    c.restore();

    const toyW = selected === 'seven' ? 76 : 42;
    const toyP = Math.min(1, progress * 1.15);
    const tm = reduce ? motion(1) : motion(toyP);

    c.save();
    c.globalAlpha = tm.alpha;

    c.translate(
      w * .84 + tm.x * .22,
      heroY + 30 -
        Math.sin(toyP * Math.PI) *
        (selected === 'seven' ? 55 : 30)
    );

    c.rotate(
      selected === 'seven' ? (1 - toyP) * Math.PI * 2 : 0
    );

    c.drawImage(
      a.toy.image,
      -toyW / 2,
      -toyW / 2,
      toyW,
      toyW * a.toy.h / a.toy.w
    );

    c.restore();

    // 名字牌只截名字，不把下面的描述重复截进来。
    crop(
      c, a.base,
      [1100, 160, 550, 200],
      w * .19,
      h * .66,
      w * .62
    );

    c.fillStyle = '#542638';
    c.font = '21px Daruma';

    const lines = selected === 'seven'
      ? ['Catch the fun.', 'Born to chase the sky.']
      : ['Small ball, big adventures.', 'Always ready to play.'];

    lines.forEach((text, i) => {
      c.fillText(text, w / 2, h * .80 + i * 26);
    });

    const goW = w * .72;
    const goH = goW * 145 / 470;
    const goY = h * .90 - goH * .35;

    crop(
      c, a.base,
      [1150, 730, 470, 145],
      (w - goW) / 2,
      goY,
      goW
    );

    place(
      $('go'),
      (w - goW) / 2,
      goY,
      goW,
      goH,
      w,
      h
    );
  }

  function restore() {
    if (query.matches) return;

    for (const [el, style] of originalStyles) {
      if (style === null) el.removeAttribute('style');
      else el.setAttribute('style', style);
    }

    originalStyles.clear();
  }

  function resize() {
    restore();
    window.DogRaceHome?.resume();

    if (window.DogRaceSelect?.ready) {
      window.DogRaceSelect.renderAt(
        Math.max(950, window.DogRaceSelect.state.elapsed)
      );
    }
  }

  query.addEventListener('change', resize);
  window.addEventListener('resize', resize);

  return {
    get active() {
      return query.matches;
    },
    drawHome,
    drawCharacters
  };
})();