// Five models for the same cloud. A grain always has an address in every
// model. The shader only interpolates between those addresses, even if a
// second selection interrupts the first one.
window.AstraStudies=(()=>{
  'use strict';
  const tau=2*Math.PI;
  const {sin,cos,pow,abs,exp,sqrt}=Math;
  const inks=[[.9,.8,.61],[.50,.76,1],[1,.30,.053],[.23,.85,.77],[.85,.91,1],[.52,.72,1]];
  function seedStream(seed){
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  }
  function raster(){
    const page=document.createElement('canvas');
    page.width=800;page.height=610;
    const pen=page.getContext('2d',{willReadFrequently:true});
    pen.font='490px Georgia, "Times New Roman", serif';
    const box=pen.measureText('Aa');
    const width=box.actualBoundingBoxRight+box.actualBoundingBoxLeft;
    const height=box.actualBoundingBoxAscent+box.actualBoundingBoxDescent;
    pen.fillText('Aa',12+box.actualBoundingBoxLeft,12+box.actualBoundingBoxAscent);
    const pixels=pen.getImageData(0,0,800,610).data;
    const face=[],edge=[];
    for(let i=3;i<pixels.length;i+=4){
      if(pixels[i]<120)continue;
      const key=(i-3)/4;
      face.push(key);
      if(pixels[i-4]<120||pixels[i+4]<120||pixels[i-3200]<120||pixels[i+3200]<120)edge.push(key);
    }
    return {face,edge,width,height};
  }

  // Draw a folded sheet. The wide top line and narrow ink lines share the
  // same camber as the paper so they stay registered as it turns.
  function brief(rand){
    let x=rand(),y=rand(),v=rand(),light=.095+.065*cos(x*4.7+y);
    if(v<.22){
      if(v<.11)x=Math.round(x);else y=Math.round(y);
      light=.87;
    }else if(v<.55){
      const l=Math.floor(rand()*9);
      x=.13+x*[.46,.72,.67,.54,.74,.71,.44,.62,.27][l];
      y=.18+l*.075+(y-.5)*(l===0?.046:.009)+(l?.04:0)+(l>3?.043:0);
      light=l===0?.92:l===8?.98:.34;
    }
    // Turn the top corner toward the viewer.
    let fold=Math.max(0,x-1.33*y-.74);
    if(v>.935){fold=0;x=.74+.26*rand();y=(x-.74)/1.33;light=.92;}
    else {x-=fold;y+=fold*.75;}
    const z=.095*sin(y*5.1+x*1.2)+.26*(x-.48)*(x-.48)+.42*fold;
    return [(x-.5)*1.30,(y-.5)*1.77,z,light+fold*.8];
  }
  function type(rand,mask){
    const rim=rand()<.5;
    const src=rim?mask.edge:mask.face;
    const i=src[Math.floor(rand()*src.length)], d=2.08/mask.width;
    const z=rim?rand():rand()<.15?0:1;
    const x=(i%800-12+rand()-.5)*d-1.04;
    const y=(Math.floor(i/800)-12+rand()-.5-mask.height*.5)*d;
    return [x,y,(z-.5)*.29,rim?.29+1.1*pow(z,6):.32+.59*z+.19*cos(x*5+y*3)];
  }
  // Revolve one hand-drawn section. Offset inner and outer lips, heavier
  // foot, and two narrow reflections describe the hollow amber glass.
  function vase(rand){
    let t=rand(),a=tau*rand(),pick=rand();
    const lip=pick<.075,foot=pick>.94;
    if(lip)t=rand()*.024;
    if(foot)t=1-rand()*.026;
    const ramp=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
    let r=.271+.043*exp(-t*47)+.258*ramp((t-.129)/.264)
      +.033*sin(t*3.1)-.068*ramp((t-.903)/.097);
    if(lip)r-=.04*rand();
    if(foot)r*=.82+.18*rand();
    const flare=pow(abs(cos(a+t*.23)),12);
    const light=.14+.295*flare+.84*pow(.5+.5*sin(a*3-.8+t*.54),38)
       +.46*pow(.5+.5*cos(a*2-.4),29)+.32*pow(t,8);
    return [r*cos(a),1.89*(t-.5)+.007*sin(5*a),r*sin(a),light+(foot?.23:lip?.57:0)];
  }
  // One closed stroke travels in front of itself and then behind.
  function breath(rand){
    const t=rand()*tau, s=rand()*tau, r=.04+.10*rand();
    return [1.02*cos(t)+cos(s)*r,.53*sin(2*t)+sin(s)*r,.45*sin(t)+r*cos(s+t),.29+.57*pow(rand(),4)];
  }
  function jewel(rand){
    // Triangles between the table, crown and girdle meet at one culet.
    const j=Math.floor(rand()*10), p=j*tau/10, q=(j+1)*tau/10;
    const point=(a,r,y)=>[r*cos(a),y,r*sin(a)];
    const a=point(p,.59,-.65),b=point(q,.59,-.65);
    const c=point(p,1,-.18),d=point(q,1,-.18);
    const group=rand();
    const [one,two,three]=group<.54?[c,d,[0,.9,0]]:group<.72?[c,a,b]:group<.91?[c,d,b]:[a,b,[0,-.65,0]];
    const seam=rand()<.39;
    const u=seam?1:sqrt(rand()),v=rand();
    const w1=1-u,w2=u*(1-v),w3=u*v;
    const pointOnFace=one.map((x,k)=>w1*x+w2*two[k]+w3*three[k]);
    const lit=.135+.52*pow(.5+.5*cos(j*3.7+(group<.54?1.6:0)),2);
    return [...pointOnFace,seam?.61:lit];
  }
  function sampleHand(pixels,w,n,dot){
    // Outline the fingers, nib and sleeve in original 1122 px coordinates.
    const path=new Path2D('M395 445 L402 433 Q387 421 392 402 Q388 391 396 384 L404 377 Q398 358 417 356 C437 352 450 339 467 362 L495 334 L501 340 L472 370 Q490 385 500 399 Q543 420 579 443 L619 459 L616 546 Q584 554 547 517 Q502 460 479 456 Q456 454 437 442 Q421 445 413 432 Z');
    const c=document.createElement('canvas');c.width=236;c.height=222;
    const ctx=c.getContext('2d');
    ctx.translate(-387,-330);ctx.fill(path);
    const mask=ctx.getImageData(0,0,236,222).data,inside=[];
    for(let i=0;i<mask.length;i+=4)if(mask[i+3]>120)inside.push(i/4);
    const rand=seedStream(245);
    for(let j=0;j<n;j++){
      const pt=inside[Math.floor(rand()*inside.length)];
      const x=387+pt%236,y=330+Math.floor(pt/236),i=4*(x+w*y);
      const l=(.30*pixels[i]+.59*pixels[i+1]+.11*pixels[i+2])/255;
      const X=(x+rand()-397)/146,Y=(y+rand()-445)/146;
      const fall=Math.min(1,Math.max(0,(606-x)/96));
      const z=.14*exp(-7*((X-.33)**2+(Y+.31)**2))+.082*l;
      dot(j,X,Y,z,(.056+pow(l,1.16))*fall);
    }
  }
  // The same grain assignment serves the live envelope and native still.
  // Sample the existing wordmark in pen order instead of using a script font.
  function correspondence(n,put){
    const stroke=document.querySelector('.wordmark path'),length=stroke.getTotalLength();
    const sign=Array.from({length:256},(_,j)=>stroke.getPointAtLength(length*j/255));
    const rand=seedStream(257),jitter=()=>.007*(rand()+rand()-1);
    for(let j=0;j<n;j++){
      const a=rand(),b=rand(),pick=rand(),side=rand()<.5?-1:1;
      let x,y,type=0,l;
      if(pick<.41){
        // Side gussets over the lower triangle. Leave the V open for the note.
        x=1.65*(a-.5);
        const top=.418-.72*Math.abs(x);
        y=top+(.787-top)*b;
        l=(.068+.116*(1-b)+.054*a)*(y>.213+.66*Math.abs(x)?.55:1.);
        if(b<.058)l*=.37;
      }else if(pick<.55){
        const edge=rand();
        if(edge<.38){x=(a-.5)*1.65;y=.418-.72*Math.abs(x);l=.89;}
        else if(edge<.60){x=side*.825;y=a*.963-.176;l=.55;}
        else if(edge<.80){x=(a-.5)*1.65;y=.787;l=.51;}
        else{x=side*(.147+.678*a);y=.313+.474*a;l=.46;}
      }else if(pick<.625){
        type=1;
        x=(a-.5)*1.65;y=(.825-Math.abs(x))*.714*(b<.27?1:b);
        l=b<.27?.39:.09;
      }else if(pick<.865){
        type=2;x=1.318*(a-.5);y=b*1.22;
        l=.092+.064*a+.044*Math.cos(x*4.3);
        if(pick>.807){
          if(rand()<.48)x=.659*side;else y=0;
          l=.59;
        }
      }else if(pick<.935){
        type=3;
        const line=Math.floor(3*b);
        x=-.48+a*[.92,.83,.54][line];
        y=.157+line*.114+.013*Math.sin(13*x)+.016*Math.sin(64*x+line);
        l=(.22+.25*rand())*(Math.sin(21*x+line)<-.93?.05:1);
      }else{
        type=4;
        const s=sign[Math.floor(a*256)];
        x=(s.x-35)*.0067;y=.595+(s.y-18)*.0067;
        if(b>.914){x=.28+jitter()*4;y=.626+jitter()*4;}
        l=.67;
      }
      put(j,x+jitter(),y+jitter(),type,l*(.65+.70*rand()));
    }
  }
  // Native scrolling gets a composed frame per chapter. No RAF or GPU
  // dependency. The same crop, local drawing and nib registration are used.
  function stillNote(canvas,id){
    canvas.dataset.page=String(id);
    const source=document.querySelector(id===1?'.still-sketch':'.still-face');
    if(id!==2 && !source.complete){
      source.addEventListener('load',()=>{
        if(canvas.dataset.page===String(id))stillNote(canvas,id);
      },{once:true});
      return;
    }
    if(id!==2 && !source.naturalWidth)return;
    const ctx=canvas.getContext('2d'),rand=seedStream(209);
    const dark=document.documentElement.dataset.palette==='2';
    ctx.clearRect(0,0,820,700);
    ctx.save();ctx.translate(410,350);
    ctx.globalCompositeOperation=dark?'lighter':'source-over';
    function grain(x,y,color,opacity,size=2.35){
      ctx.globalAlpha=Math.min(1,opacity);
      ctx.fillStyle=dark?color:'#513e32';
      ctx.fillRect(x*311,y*311,size,size);
    }
    if(id!==2){
      const plate=document.createElement('canvas');
      plate.width=source.naturalWidth;plate.height=source.naturalHeight;
      const pen=plate.getContext('2d');pen.drawImage(source,0,0);
      const px=pen.getImageData(0,0,plate.width,plate.height).data;
      if(id===0){
        for(let j=0;j<122000;j++){
          const x=rand(),y=rand(),k=4*(Math.floor(x*plate.width)+plate.width*Math.floor(y*plate.height));
          const l=(px[k]+px[k+1]+px[k+2])/765;
          if(l>.02)grain((x-.5)*1.47,(y-.45)*1.84,x<.25?'#ffc379':'#e4edfd',l*.94);
        }
        for(let j=0;j<10200;j++){
          const q=j%4,a=q*Math.PI/2+.66-1.57*pow(rand(),6),b=rand()*tau;
          const r=.122*pow(rand(),4);
          grain(.93*cos(a)+r*cos(b),.90*sin(a)+r*sin(b),['#ff8e37','#6aeacf','#82bfff','#ffdda3'][q],.27);
        }
      }else{
        sampleHand(px,plate.width,42000,(i,x,y,z,value)=>{
          grain(-.044+.863*x+.505*y,.27-.505*x+.863*y,'#fff0de',.69*value);
        });
        for(let j=0;j<22000;j++){
          const t=rand(),a=2*tau*t-.65,r=.17+1.22*t+.18*rand()+.09*sin(3*a);
          grain(-.28+.43*r*cos(a),.382+.17*r*sin(a),sin(5*a+rand())>.5?'#ffc765':'#ff6317',.35);
        }
      }
    }else{
      correspondence(68000,(i,x,y,type,l)=>{
        if(type===1){
          // The open flap is behind the lifted paper in the still view.
          if(Math.abs(x)<.66)return;
          y=-.176-y;
        }
        if(type>=2){
          y-=.937;
          if(y>.407-.72*Math.abs(x))return;
        }
        const color=type<2?'#86c2ff':type===2?'#ffdda6':type===3?'#ffd282':'#ff7926';
        grain(.946*x+.115*y,.99*y-.117*x,color,l*(type===4?1.36:.87));
      });
    }
    ctx.restore();
  }
  const shapes=[brief,type,vase,breath,jewel];
  function bake(id,n){
    const rand=seedStream(7412+id*73),mask=id===1?raster():null;
    const model=new Float32Array(n*4);
    for(let i=0;i<n;i++)model.set(shapes[id](rand,mask),4*i);
    return model;
  }

  // A single static projected view per selection when animation is off.
  function print(canvas,id){
    const ctx=canvas.getContext('2d');
    const dark=document.documentElement.dataset.palette==='2';
    const n=43000,model=bake(id,n);
    const angle=[-.23,.08,-.32,.05,-.33,.76][id];
    const rgb=inks[id].map(v=>Math.round(v*255));
    ctx.clearRect(0,0,820,700);
    ctx.globalCompositeOperation=dark?'lighter':'multiply';
    ctx.fillStyle='rgb('+rgb.join(',')+')';
    for(let i=0;i<n*4;i+=4){
      const x=model[i],y=model[i+1],z=model[i+2];
      ctx.globalAlpha=Math.min(1,model[i+3]*.82);
      ctx.fillRect(410+313*(x+.13*z),350+313*(y*cos(angle)-z*sin(angle)),2.25,2.25);
    }
  }
  function attach(THREE,geometry,u){
    const n=geometry.attributes.seed.count;
    ['sheet','glyph','glassForm','breathPath','facet'].forEach((name,i)=>{
      geometry.setAttribute(name,new THREE.BufferAttribute(bake(i,n),4));
    });
    u.studyArrival={value:0};
    u.spread={value:0};
    u.choice={value:new THREE.Vector4(1,0,0,0)};
    u.jewelMix={value:0};
    u.pigmentInk={value:new THREE.Vector3(...inks[0])};
    const w=[1,0,0,0,0], from=w.slice();
    let selected=0,t=1;
    return (which,dt,studyArrival)=>{
      u.studyArrival.value=studyArrival;
      if(which!==selected){
        // Retarget the exact blend on screen. Adjacent and distant stages
        // take the same time and never visit an intermediate study.
        for(let i=0;i<5;i++)from[i]=w[i];
        selected=which;t=0;
      }
      if(t>=1)return;
      t=Math.min(1,t+dt/.88);
      const f=t*t*(3-2*t),color=u.pigmentInk.value.set(0,0,0);
      for(let i=0;i<5;i++){
        const gain=w[i]=from[i]*(1-f)+(i===which?f:0);
        color.x+=inks[i][0]*gain;color.y+=inks[i][1]*gain;color.z+=inks[i][2]*gain;
      }
      u.choice.value.set(w[0],w[1],w[2],w[3]);
      u.jewelMix.value=w[4];
      u.spread.value=Math.sin(Math.PI*f);
    };
  }

  // Use the same face relief and drawing pixels as the introductory scenes.
  // The two optional samples are filled once and never advance the hero RNG.
  function sitter(T,geometry){
    const n=geometry.attributes.seed.count;
    const head=new T.BufferAttribute(new Float32Array(4*n),4);
    const grip=new T.BufferAttribute(new Float32Array(4*n),4);
    geometry.setAttribute('sitter',head);
    geometry.setAttribute('grip',grip);
    const reply=new T.BufferAttribute(new Float32Array(4*n),4);
    correspondence(n,(i,x,y,part,l)=>reply.setXYZW(i,x,y,part,l));
    geometry.setAttribute('reply',reply);
    return {
      face(xyz,tint,count){
        const rand=seedStream(779);
        for(let j=0;j<n;j++){
          const i=Math.floor(rand()*count);
          const x=xyz[i*3],y=xyz[i*3+1],z=xyz[i*3+2];
          const light=tint[i*4+1]*Math.max(0,Math.min(1,(.659-y)*4.8));
          head.setXYZW(j,x*1.48,(y-.056)*1.48,z*1.69,light);
        }
        head.needsUpdate=true;
      },
      hand(pixels,w){
        sampleHand(pixels,w,n,(i,x,y,z,l)=>grip.setXYZW(i,x,y,z,l));
        grip.needsUpdate=true;
      }
    };
  }
  // The orbit, paint and messages all travel on the original studio grains.
  const notes=`
    attribute vec4 sitter,grip,reply;
    uniform float replyTime;
    vec3 noteHue;
    float noteLight, noteSize;
    vec3 biography(float a,float b,float c,float t){
      vec3 v=vec3(0.);
      noteSize=1.;
      noteLight=0.;
      noteHue=vec3(1.);
      float blend=smoothstep(.0,1.,bio), link=smoothstep(1.,2.,bio);
      if(blend<1.){
        // Four commissions pass the light around a portrait of Elio.
        float q=seed.y*4., id=floor(q), u=fract(q);
        float angle=.135*t+.76+id*1.570796;
        float beat=pow(.5+.5*cos(.96*t-id*1.570796),6.);
        vec3 lamp=id<.5?vec3(1.,.48,.11):id<1.5?vec3(.29,.95,.78):id<2.5?vec3(.48,.7,1.):vec3(1.,.82,.52);
        if(u<.22){
          float trail=smoothstep(.115,.22,u);
          float orbit=angle-trail*1.57;
          vec3 source=vec3(.932*cos(orbit),.884*sin(orbit),.294*sin(orbit+.21));
          float r=(.012+.046*pow(c,2.)+.092*pow(c,12.))*(1.-.75*trail);
          v=source+vec3(cos(a),sin(a),.37*sin(b*59.))*r*(.77+.43*beat);
          noteHue=mix(lamp,vec3(1.,.964,.82),.67*(1.-c)*beat);
          noteLight=(.94+1.08*beat)*mix(.48,.044,trail)*(.13+.87*(1.-c));
          noteSize=1.21+beat*.61;
        }else{
          v=sitter.xyz;
          v.xz=tilt(v.xz,.09*sin(t*.29)+aim.x*.15);
          v.yz=tilt(v.yz,-.04*aim.y);
          noteHue=mix(vec3(.59,.77,1.),vec3(1.,.72,.43),smoothstep(-.42,.37,-v.x-.36*v.y));
          noteHue=mix(noteHue,vec3(.98,.96,.91),.57*smoothstep(-.48,.04,v.x));
          noteLight=sitter.w*(.78+.43*c);
          noteSize=1.39;
        }
      }
      if(blend>0. && link<1.){
        // The brush pivot and the wet edge follow the same ellipse. Yellow
        // and vermilion fold together into the orange of Maison Verre.
        float theta=t*1.34+.43*sin(t*.71);
        vec2 centre=vec2(-.284,.352);
        vec2 rad=vec2(.41,.173);
        vec2 nib=centre+rad*vec2(cos(theta),sin(theta));
        vec3 brush,dye;
        float l,s;
        if(seed.y<.638){
          vec2 offsetGrip=grip.xy+vec2(.093,-.098);
          // Reserve the lowest grains for the brush hair and the ferrule.
          float ferrule=seed.y/.032;
          if(ferrule<1.)offsetGrip=vec2(.135,-.145)*ferrule+
            vec2(.018,.016)*(c-.5)*(.3+.7*sin(ferrule*3.14));
          vec2 d=tilt(offsetGrip,-.52+.084*sin(theta));
          // The wrist travels less than the tip.
          vec2 offset=(centre-nib)*.58*smoothstep(.63,1.6,length(d));
          brush=vec3(d+nib+offset,grip.z);
          dye=mix(vec3(.85,.88,.97),vec3(1.,.713,.39),smoothstep(-.59,.25,d.y));
          l=grip.w*(.74+.49*c);
          if(ferrule<1.){
            dye=mix(vec3(1.,.42,.04),vec3(1.,.87,.55),smoothstep(.38,.7,ferrule));
            l=.164+.21*c;
          }
          s=1.35;
        }else{
          float lane=(seed.y-.638)/.362;
          float age=seed.x, turns=age*TAU*1.88;
          float bristle=fract(lane*18.)-.5;
          float phi=theta-turns+.027*bristle;
          float fold=sin(.5*turns)*sin(3.*phi+lane*4.+t*.28);
          float r=1.+.45*age+(.09+.51*sqrt(age))*(lane-.52)+.13*fold;
          // Drag some of the wet pigment back through the centre. Long
          // curved striations retain the two parent colours near their tails.
          float inside=1.-smoothstep(.41,.48,lane);
          r=mix(r,1.-.95*age+.11*sin(3.*phi+6.*lane)+.33*(lane-.36),inside);
          phi+=inside*(.21*sin(12.*lane)+.44*age);
          r+=.083*sin(3.*phi+lane*2.)*age;
          float grain=.028*bristle+.13*(c-.5)*age;
          brush=vec3(centre+rad*(r+grain)*vec2(cos(phi),sin(phi)),.04*sin(b*17.)*age);
          brush.y+=.044*sin(3.*phi)*age+.042*age;
          float yellow=.5+.5*sin(8.*lane+3.*fold+.74*turns);
          dye=mix(vec3(.98,.118,.018),vec3(1.,.836,.26),yellow);
          dye=mix(vec3(1.,.395,.059),dye,smoothstep(.025,.59,age));
          dye=mix(dye,vec3(1.,.90,.68),inside*.89*smoothstep(.23,.30,lane));
          l=(.18+.56*c*c+.33*abs(bristle))*(1.-smoothstep(.76,1.,age));
          l*=mix(1.,.69,inside)*(.59+.55*smoothstep(.2,.84,fract(lane*19.)));
          s=1.14;
        }
        v=mix(v,brush,blend);
        noteHue=mix(noteHue,dye,blend);
        noteLight=mix(noteLight,l,blend);
        noteSize=mix(noteSize,s,blend);
      }
      if(link>0.){
        // The reply lifts through the mouth of the envelope. The cover
        // pivots on a real hinge and the front fold masks the moving note.
        float cycle=fract(.133*replyTime+.086);
        float unfold=smoothstep(.0,.136,cycle)*(1.-smoothstep(.896,1.,cycle));
        float lift=smoothstep(.092,.327,cycle)*(1.-smoothstep(.755,.907,cycle));
        vec3 letter=vec3(reply.xy,.13);
        float opacity=reply.w;
        vec3 tint=mix(vec3(.30,.59,.98),vec3(.87,.94,1.),smoothstep(.27,.69,opacity));
        if(reply.z==1.){
          float hinge=unfold*3.03;
          letter.y=-.176+reply.y*cos(hinge);
          letter.z=reply.y*sin(hinge)-.13;
          opacity*=1.-.87*lift;
        }else if(reply.z>=2.){
          float tip=.012*sin(t*1.6);
          letter.xy=tilt(letter.xy,(-.06+tip)*lift);
          letter.y+=mix(.312,-.931+tip,lift);
          letter.z=-.053+.033*cos(4.9*reply.x);
          opacity*=1.-smoothstep(.392,.416,letter.y+.72*abs(letter.x));
          tint=vec3(1.,.832,.592);
          if(reply.z>2.){
            float along=reply.z>3.?(.44+.31*(reply.x+.24)):(.219*reply.y+.117*(reply.x+.48));
            float written=smoothstep(along,along+.026,cycle);
            float pen=exp(-4000.*(cycle-along)*(cycle-along));
            opacity*=written+.69*pen;
            tint=reply.z>3.?vec3(1.,.327,.045):vec3(1.,.721,.394);
            tint+=vec3(.04,.34,.41)*pen;
          }
        }
        letter.xz=tilt(letter.xz,.20*sin(t*.72)+.142*aim.x);
        letter.yz=tilt(letter.yz,-.097+.074*aim.y);
        letter.xy=tilt(letter.xy,-.123+.044*sin(.65*t));
        letter.y+=.047*(1.-lift);
        v=mix(v,letter,link);
        noteHue=mix(noteHue,tint,link);
        noteLight=mix(noteLight,opacity*1.27,link);
        noteSize=mix(noteSize,reply.z>3.?1.24:1.092,link);
      }
      float arc=sin(fract(bio)*3.14159);
      v.xy=tilt(v.xy,.56*arc*(.32+c));
      v.z+=.43*arc*sin(a*5.+b);
      return v;
    }`;

  const shader=`
    attribute vec4 sheet,glyph,glassForm,breathPath,facet;
    uniform vec4 choice;
    uniform float jewelMix,studyArrival,spread;
    uniform vec3 pigmentInk;
    vec4 model(){
      float t=clock;
      // Spin the gem in its own frame before blending, so switching to it
      // never winds the whole cloud through all the elapsed revolutions.
      vec4 gem=facet;
      gem.xz=tilt(gem.xz,t*.16);
      vec4 p=sheet*choice.x+glyph*choice.y+glassForm*choice.z+breathPath*choice.w+gem*jewelMix;
      float yaw=dot(choice,vec4(-.27,-.24,.27*sin(t*.66),.17))+.24*jewelMix;
      float pitch=dot(choice,vec4(.20,-.09,-.29,-.26))-.27*jewelMix;
      float roll=dot(choice,vec4(-.14,-.045,-.085,-.27))+.085*jewelMix;
      // A slowly breathing sheet, an inhale and a sustained exhale,
      // and the narrow flash from turning one facet through the light.
      p.z+=choice.x*.063*sin(4.3*p.y+t*.99);
      p.y*=1.+choice.w*.16*sin(1.82*t);
      p.xz=tilt(p.xz,yaw+.19*sin(t*.53)+aim.x*.24);
      p.yz=tilt(p.yz,pitch+.074*cos(t*.72)-aim.y*.16);
      p.xy=tilt(p.xy,roll+.064*sin(t*.47)+choice.w*.19*sin(t*.72));
      p.y+=.034*cos(.94*t);
      float burst=spread+sin(studyArrival*3.14159);
      float path=TAU*seed.x+t*.67;
      p.xy=tilt(p.xy,burst*.52*(.38+seed.y));
      p.xyz+=burst*(.12+.73*seed.z*seed.z)*vec3(cos(path),sin(path),.62*sin(6.*path));
      float flash=pow(max(0.,cos(4.4*p.x+1.2*p.y-t*1.7)),26.);
      float along=atan(breathPath.z*2.25,breathPath.x);
      float pulse=pow(.5+.5*cos(along-t*1.8),8.);
      p.w*=.93+.16*p.z+(.26+1.05*jewelMix)*flash+1.55*choice.w*pulse;
      return p;
    }
  `;
  return {attach,shader,print,sitter,notes,stillNote};
})();
