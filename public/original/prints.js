// Four tools in the light of the eclipse. Each point has a permanent home
// on the tool or on its suspended sheet. The still view uses the same casts.
window.ElioPrints=(()=>{
  'use strict';
  const PI=Math.PI, tau=2*PI, {sin,cos,sqrt,pow,abs,max,min,hypot}=Math;
  // Resting pitch, yaw, roll, mass and release position in the opening.
  const prints=[
    [.16,-.28,-.245,.82,0],
    [.22,.35,.19,.58,.047],
    [.27,.32,.23,.69,.096],
    [.14,-.30,-.185,1,.15]
  ];
  const ratio=[.76,1.48,1.14,.78];
  // Brush, pen, palette and tube. Only the backing paper changes size.
  const paperScale=[.91,.85,.83,.92];
  function layout(i,w,h){
    const mobile=w<900||w<=h, a=w/h;
    const top=i<2,left=i===0||i===2;
    let x,y,d;
    if(!mobile){
      x=[.177,.785,.154,.842][i]*w;
      y=[.18,.203,.746,.751][i]*h;
      d=min(h*[.194,.149,.194,.235][i],w*[.166,.126,.16,.19][i]);
      if(i===1)d=min(d,max(42,(y-65)*1.43));
    }else{
      const slim=min(1,max(0,(.77-a)/.30));
      // On a tablet the corona grows toward the four silhouettes.
      // Give it a wider berth without pushing the tools into the caption.
      const spread=min(1,max(0,(a-.48)/.17));
      x=([.212,.763,.215,.8][i]+[-.05,.043,-.064,.062][i]*spread)*w;
      y=top?(.158+.044*slim+(i===1?.016:0))*h:
        (.679+.020*slim+(i===3?.006:0)+spread*(h<850?.02:.041))*h;
      d=min(top?max(24,(y-58)*1.42):h*(.113+.023*slim),
        h*[.132,.09,.12,.134][i],w*[.254,.185,.238,.251][i]);
      if(h<660){d*=.78;y=top?max(y,60+d*.62):.63*h;}
      if(a>.96){x=(left?.135:.865)*w;d=min(d,.11*h);}
    }
    return [x,y,d];
  }

  function sample(i,compact,emit){
    let seed=90711+i*431;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const density=compact ? .54 : 1;
    const gold=[1,.68,.31],ivory=[1,.91,.74],ice=[.72,.85,1],silver=[.88,.93,1],
      umber=[.58,.285,.123],sapphire=[.21,.47,.91],ink=[.21,.255,.32],ember=[1,.39,.095];
    const base=i===0||i===2?gold:ice;
    const width=ratio[i];
    const scatter=(count,fn)=>{for(let j=0;j<count*density;j++)fn(rand(),rand())};
    const angle=[.81,-2.28,-.56,.666][i],c=cos(angle),s=sin(angle);
    // Local y runs down the sheet. Normals are rotated with the cast.
    function dot(x,y,z,nx,ny,nz,color,luma,metal=0,size=1){
      emit(x*c-y*s,x*s+y*c,z+.114,nx*c-ny*s,nx*s+ny*c,nz,color,luma,metal,size*(i===3?1.16:i===2?1.075:1.04),rand());
    }
    // Sparse paper, with individual grains hanging free along the edge.
    scatter(7600*width,(u,v)=>{
      const edge=rand()<.265;
      if(edge){if(rand()<.5)u=Math.round(u);else v=Math.round(v)}
      const haze=rand()<.059;
      const fuzz=haze?.079:.006;
      const x=(u-.5)*width+(rand()-.5)*fuzz,y=v-.5+(rand()-.5)*fuzz;
      const g=rand(),t=.5-.4*sin(4*x+2*y+i*.72);
      const power=(edge?.48+.60*t:.20+.42*t)*(.44+.56*g)*(haze?.52:1);
      // Paper has no metal. Use its channel for a clockwise perimeter
      // coordinate on rim grains only, measured from the unjittered UVs.
      let material=-1;
      if(edge){
        const along=v===0?u*width:u===1?width+v:v===1?width+1+(1-u)*width:2*width+2-v;
        material=-2-along/(2*width+2);
      }
      emit(x,y,.11*x*x+.042*x*y+(rand()-.5)*fuzz,-.24*x,0,1,base,power,material,edge?1.05:.84,rand());
    });
    // Surface of revolution. Piecewise radii preserve the ferrule beads,
    // stepped shoulders and rolled lip at the cap even on small displays.
    function lathe(path,count,finish,warp){
      let area=0;
      const rings=path.slice(1).map(([y,r],j)=>{
        const [a,b]=path[j],dy=y-a,dr=r-b,len=hypot(dy,dr);
        area+=len*(r+b);
        return {a,b,dy,dr,len,area};
      });
      scatter(count,(u,v)=>{
        const {a,b,dy,dr,len}=rings.find(k=>k.area>=u*area);
        const t=rand(),r=b+t*dr,y=a+t*dy,theta=v*tau,x=sin(theta),z=cos(theta);
        const p=[r*x,y,r*z,dy*x/len,-dr/len,dy*z/len];
        const material=finish(y,theta,x,z);
        if(warp)warp(p,y,theta,x,z);
        dot(...p,...material);
      });
    }
    if(i===0){
      // A loaded round brush. Bundles narrow to a swept, wet point.
      lathe([[.045,.065],[.18,.056],[.55,.028],[.681,.018],[.705,.011],[.71,0]],5800,
        y=>y<.075||y>.64?[gold,1,1]:[umber,1.14,.57]);
      lathe([[-.238,.074],[-.224,.081],[-.21,.075],[-.02,.068],[-.01,.075],[.01,.075],[.02,.067],[.038,.073],[.057,.068],[.064,.062]],4800,
        y=>y>-.005&&y<.025?[umber,.82,1]:[y<-.18?gold:ivory,1.05,1]);
      for(let j=0;j<310*density;j++){
        const a=rand()*tau,b=sin(a),z=cos(a),length=.36+rand()*.099,shade=.63+rand()*.53;
        const hair=rand(),v=rand();
        for(let m=0;m<34;m++){
          const f=(m+rand())/34,r=(.074+.057*sin(PI*pow(f,.81)))*pow(1-f,.63)*(.85+.23*hair);
          const tip=f>.58+.21*v;
          dot(b*r-.077*f*f,-.231-length*f,z*r,b,-.4*f,z,tip?ivory:(f<.16?umber:gold),shade,tip?.45:.03,.93);
        }
      }
    }else if(i===1){
      // Lacquer barrel with an exposed gold nib. Open the vent and the slit
      // in the sample surface itself so that the dark sheet shows through.
      lathe([[-.246,.122],[-.21,.131],[-.181,.117],[-.078,.103],[.083,.141],[.67,.124],[.855,.099],[.896,.07],[.91,0]],14500,
        y=>y<-.196||abs(y-.079)<.021||abs(y-.75)<.014||y>.853?[gold,1.05,1]:
          [y<0?ink:[.48,.64,.79],1.06,.66]);
      scatter(10400,(u,v)=>{
        const t=u,y=-.91+.68*t;
        const w=t<.49?.011+.19*pow(t/.49,1.42):.12+.081*pow((1-t)/.51,2);
        const b=v*2-1,x=b*w;
        if(hypot(x,y+.565)<.039 || (y<-.562&&abs(x)<.009))return;
        const line=abs(abs(x)-w*.79)<.009||abs(abs(x)+abs(y+.39)-.085)<.008;
        dot(x,y,.112-.085*b*b,b*.82,.035,1,line?umber:gold,line?.36:1.2,1);
      });
    }else if(i===2){
      // Kidney-shaped palette with a cut-through thumb hole, a worn edge
      // and five raised daubs of colour.
      scatter(28500,(u,v)=>{
        const x=(u-.5)*1.32,y=(v-.5)*.99;
        const notch=.31*Math.exp(-((x-.175)**2/.043));
        const r=hypot(x/.646,(y+notch*max(0,1.13*y+.47))/.469);
        const hole=hypot((x-.318)/.118,(y-.068)/.091);
        if(r>1||hole<1)return;
        const edge=r>.957||hole<1.23;
        let col=edge?ivory:gold;
        const grain=.72+.095*sin(125*y+3*sin(x*6)+6*x)+.074*cos(72*y+15*x);
        dot(x,y,.032*(1-r*r),x*.23,y*.21,1,col,edge?1.13:grain,.12,.95);
      });
      [[-.456,.059,ember],[-.344,-.158,ivory],[-.128,-.28,gold],[.113,-.273,ice],[.349,-.169,sapphire]].forEach(([x,y,col])=>{
        scatter(1500,(u,v)=>{
          const r=sqrt(u),a=tau*v,b=r*cos(a),e=r*sin(a),z=sqrt(1-u);
          const ridge=.86+.13*cos(3*a+8*r);
          dot(x+.098*b*ridge,y+.088*e,.051+.086*z*ridge,b,e,z,col,.99,.28,1.06);
        });
      });
    }else{
      // Soft pigment tube. The circular shoulder flattens into a folded seam.
      lathe([[-.627,0],[-.627,.206],[-.558,.206],[-.543,.185],[-.35,.181],[.13,.18],[.274,.18],[.306,.168],[.387,.067],[.42,.068],[.425,.09],[.561,.09],[.581,.081],[.581,0]],28900,
        (y,a)=>{
          if(y>.42)return [ice,.88+.29*cos(24*a),.65];
          if(y>.255||y<-.55)return [silver,y<-.55?.87+.2*sin(330*y):1,.72];
          if(abs(y+.24)<.016||abs(y-.081)<.014)return [gold,.99,1];
          if(y>-.20&&y<.04)return [sapphire,.85+.27*cos(45*y),.28];
          return [ivory,1.08,.26];
        },(p,y,a,x,z)=>{
          const flat=min(1,max(0,(-y+.025)/.59)),wrinkle=sin(8*a+36*y)*.016+cos(19*a-16*y)*.01;
          p[0]*=1+.24*flat;
          p[2]*=1-.93*flat;
          if(y>-.55&&y<.17){
            p[2]+=wrinkle*flat;
            p[3]+=flat*.35*sin(6*a+25*y);
            p[4]+=flat*.34*cos(7*a+49*y);
          }
        });
    }
  }
  const vertex=`
    uniform vec3 pose,home,paperPose;
    uniform vec4 sheet; // centre offset, depth and scale of the backing sheet
    uniform vec2 sway;
    uniform float mass,startAt,age,gleamAt;
    uniform vec4 bounds[3],introBox,brush;
    attribute vec3 pigment,spray;
    attribute vec4 finish;
    varying vec4 shade;
    vec3 orient(vec3 v,vec3 a){
      v.yz=tilt(v.yz,a.x);
      v.xz=tilt(v.xz,a.y);
      v.xy=tilt(v.xy,a.z);
      return v;
    }
    void main(){
      float g=finish.w;
      bool card=finish.y<0.;
      float p=sat((progress-startAt)/.445);
      float t=clock*(.49-.21*mass)+mass*32.;
      vec2 ar=vec2(aspect,1.);
      vec2 delta=(home.xy-core())*ar;
      vec2 axis=normalize(delta);
      float side=sign(delta.x);
      vec2 centre=delta+sway+aim*vec2(.016,.011)*mass;
      // The sheet follows the same release cue as the foreground. Blend
      // the two paths together as the paper breaks up into the eclipse.
      float backing=card?1.-smoothstep(.10,.45,p):0.;
      if(backing>0.){
        vec2 behind=delta+sheet.xy-aim*home.z*vec2(.033,.022);
        centre=mix(centre,behind,backing);
      }
      float rise=delta.y<0.?mix(.062,.052,phone):.12*phone;
      centre.y-=min(progress,rise)*(1.-smoothstep(.17,.405,progress));
      if(side<0.&&delta.y<0.)centre.y+=.175*smoothstep(.21,.308,progress)*(1.-smoothstep(.31,.428,progress));

      // One flight per grain. Peel from the edge facing the eclipse. The
      // sheet sheds its corners first, then the paint lifts from the tool.
      float pull=sat(.5-dot(axis,position.xy)*.71);
      float shear=sin(position.y*9.+position.x*5.+mass*13.);
      float release=(card?.035:.235)+.15*(1.-pull)-.11*spray.z+.036*shear;
      release=max(.012,release);
      float loose=smoothstep(release,release+.37,p);
      float lag=(pull-.48)*.29+(spray.z-.5)*.26+.04*shear;
      float f=sat(p+loose*lag*4.*p*(1.-p));
      float k=f*f*(2.-f);
      float turn=(.08+1.24*k)*k;
      centre=tilt(centre,turn)*(1.-k);
      vec3 angle=pose+vec3(.12*aim.y,.18*aim.x,0.);
      if(backing>0.)angle=mix(angle,paperPose+vec3(.06*aim.y,.082*aim.x,0.),backing);
      angle+=vec3(.47*sign(delta.y),-.60*side,1.28)*k;
      vec3 pt=position;
      float drift=sin(t*4.2+73.*g+position.x*7.);
      float scale=mix(1.,sheet.w,backing);
      if(card){
        pt*=scale;
        pt.z+=.013*drift;
        pt.xy+=.0035*vec2(drift,cos(clock*.48+g*61.));
      }else{
        angle+=vec3(.047*sin(t)+.071*aim.y,-.062*cos(t)+.10*aim.x,.028*cos(t*2.1));
        pt.z+=.026*sin(t*1.36);
        pt.xy+=.0018*vec2(drift,sin(g*29.-clock));
      }
      vec3 n=orient(normalize(normal),angle);
      vec3 obj=orient(pt,angle);
      obj.z+=backing*sheet.z;
      obj.xy=tilt(obj.xy,k*.37*(.5+side*pt.x));
      float shrink=(1.-k)*(.99+.34*k);
      obj*=home.z*shrink;
      vec2 plane=centre+obj.xy/(1.-obj.z*(1.+.34*mass));
      plane.y+=.024*sin(k*3.14159);

      // The cloud lives in the screen plane, outside the shrinking cast.
      // Fold the broad outer veils into the same dark centre on every seek.
      float spill=loose*(1.-smoothstep(.59,1.,f));
      if(spill>0.){
        float phase=6.8*f+shear+spray.z*3.2+mass*11.;
        vec2 fan=tilt(spray.xy,1.7*f+shear*.55)*vec2(.076,.108);
        // Keep a bright winding thread inside a looser spray of pigment.
        float band=fract(g*11.7);
        float width=.056+.96*smoothstep(.18,.87,band);
        fan*=width;
        fan.y+=.046*sin(phase+fan.x*13.)*width+.019*shear*width;
        fan.x+=.025*cos(phase+fan.y*11.)*width;
        fan.y+=.026*sin(8.6*f+mass*21.+.55*shear)*(1.-width);
        vec2 radial=tilt(axis,turn+.29);
        plane+=mat2(radial,vec2(-radial.y,radial.x))*fan*spill*min(1.,aspect*1.25);
      }

      // A moving edge of pigment comes to rest with each line of type.
      float formed=1.;
      if(age<1.62){
        float delay=.31*spray.z+.19*pull+.09*position.y+(card?.105:0.);
        formed=smoothstep(delay,delay+.82+.14*g,age);
        float free=1.-formed;
        vec2 mist=tilt(spray.xy,side*(free*1.4+.45*shear));
        mist*=.28+.50*spray.z;
        mist.y+=.23*sin(mist.x*3.+formed*4.+side);
        plane+=free*home.z*(mist+axis*.30+vec2(.18*shear,side*.15));
      }
      vec2 at=core()+plane/ar;
      // Evaluate on the undeformed grain. Returning the brush strength to
      // zero restores the exact surface, even under a stationary pointer.
      if(brush.z>0. && p<.27){
        vec2 d=(at-brush.xy)*ar/brush.w;
        float r=length(d);
        if(r<1.){
          float push=brush.z*formed*(1.-smoothstep(.03,1.,r))*(1.-smoothstep(0.,.27,p));
          vec2 away=d/max(r,.058);
          vec2 lift=away*(.059+.215*g*g)+.034*spray.xy;
          at+=brush.w*push*(card?.32:1.)*lift/ar;
        }
      }
      vec3 ink;
      float alpha,glint=0.;
      if(card){
        ink=pigment*(.81+.12*drift);
        alpha=finish.x*(.64+.19*g);
        if(finish.y<-1.5){
          // A soft pool of light travels around the sheet. Only scattered
          // flecks reflect it. Give the grains back to the existing spill.
          float held=1.-smoothstep(.0,.33,p);
          float offset=fract(-finish.y-2.-gleamAt+.5)-.5;
          float pulse=.5+.5*sin(clock*(2.2+g*2.7)+TAU*spray.x);
          float light=bell(offset*17.)*(.27+.83*pulse)+.34*pow(pulse,7.);
          glint=held*formed*smoothstep(.83,.97,spray.z)*min(1.,light);
          alpha*=mix(1.,.11+.35*smoothstep(.27,.91,g),held);
          alpha+=.69*glint;
          ink+=glint*(.25*pigment+.29);
        }
      }else{
        // Broad warm window, cold return, dark lacquer and a narrow reflection
        // that follows the rounded edges as the tools turn.
        vec3 key=normalize(vec3(-.72,-.73,.89));
        vec3 view=normalize(vec3(aim*.135,1.));
        vec3 R=reflect(-view,n);
        float gloss=finish.y;
        float edge=pow(1.-sat(n.z),2.);
        float windowLight=bell((R.x+.56)*5.6)+.53*bell((R.x+.22)*11.);
        float warm=.53+.57*max(0.,dot(n,key));
        float stripe=.24+.75*windowLight+.51*bell((R.x-.79)*8.)+.26*max(0.,-R.y);
        float spark=mix(.70,1.36,g)+.095*drift;
        ink=pigment*finish.x*mix(warm,stripe,gloss)*spark;
        ink+=vec3(1.,.86,.64)*(.34*gloss*windowLight+.27*pow(g,14.));
        ink+=vec3(.62,.79,1.)*edge*.71;
        alpha=(.78+.22*g)*smoothstep(-.22,.08,n.z);
      }
      float size=scalePx*finish.z*(1.04+.84*g+.17*drift)*clamp(home.z*1.2,.18,.38)*4.3;
      size*=mix(1.,.68,k)*(1.+.16*spill)*(1.+1.08*glint);
      size*=mix(1.,scale,.72);
      float freeGrain=max(spill,1.-formed);
      alpha*=smoothstep(.01,.68,formed)*(1.-.31*(1.-formed)-.095*spill);
      ink+=freeGrain*(.23*pigment+.10)*g;
      // Reduce coverage rather than piling up a solid white mark on collapse.
      alpha*=min(1.,size*size)*(1.-smoothstep(.76,.99,f));
      ink=mix(ink*vec3(.49,.39,.31),ink,dark);
      vec2 page=at+vec2(0.,progress);
      float mask=0.;
      for(int j=0;j<4;j++){
        vec4 box=introBox;
        if(j<3)box=bounds[j];
        float dist=length(max(abs(page-box.xy)-box.zw*vec2(1.,.81),0.)*ar);
        mask=max(mask,(1.-smoothstep(.0,.038,dist))*(j==3?1.-smoothstep(.15,.26,progress):1.));
      }
      alpha*=1.-.94*mask*smoothstep(.012,.064,progress)*(1.-smoothstep(.282,.373,progress));
      shade=vec4(ink,alpha);
      gl_Position=vec4((at-.5)*vec2(2.,-2.),-obj.z,1.);
      gl_PointSize=max(1.,size);
    }`;
  const fragment=`
    varying vec4 shade;
    void main(){
      float r=length(gl_PointCoord-.5);
      if(r>.5||shade.a<.015)discard;
      gl_FragColor=vec4(shade.rgb,shade.a*(1.-smoothstep(.22,.51,r)));
    }`;
  function attach(T,scene,u,common){
    const introBox={value:new T.Vector4()};
    // First spark, then the independent lift, lateral and roll frequencies.
    const motion=[
      [.02,.74,.39,.55,1.7],
      [.105,.53,.68,.41,4.6],
      [1.46,.45,.57,.69,2.9],
      [1.57,.63,.32,.36,.2]
    ];
    const cards=prints.map(([pitch,yaw,roll,mass,start],i)=>{
      const pos=[],normal=[],pigment=[],finish=[],spray=[];
      // Separate random stream keeps the original tool samples intact.
      let state=7235+i*673;
      const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
      sample(i,innerWidth<850,(x,y,z,nx,ny,nz,rgb,power,metal,size,g)=>{
        pos.push(x,y,z);normal.push(nx,ny,nz);pigment.push(...rgb);finish.push(power,metal,size,g);
        const a=tau*rand(),r=sqrt(-2*Math.log(max(.0001,rand())));
        spray.push(r*cos(a),r*sin(a),rand());
      });
      const geo=new T.BufferGeometry();
      for(const [key,data] of Object.entries({position:pos,normal,pigment,finish,spray}))
        geo.setAttribute(key,new T.Float32BufferAttribute(data,key==='finish'?4:3));
      const home={value:new T.Vector3()},pose={value:new T.Vector3()},sway={value:new T.Vector2()};
      const brush={value:new T.Vector4(0,0,0,1)},age={value:-1};
      const gleamAt={value:0};
      const sheet={value:new T.Vector4()},paperPose={value:new T.Vector3()};
      const uniforms={...u,introBox,home,pose,sway,sheet,paperPose,age,brush,gleamAt,mass:{value:mass},startAt:{value:start}};
      const dots=new T.Points(geo,new T.ShaderMaterial({uniforms,vertexShader:common+vertex,fragmentShader:fragment,
        transparent:true,depthTest:false,depthWrite:false}));
      dots.frustumCulled=false;dots.renderOrder=1;dots.visible=false;scene.add(dots);
      const [cue,vertical,lateral,rock,phase]=motion[i];
      // Separate phase and pace for each sheet. Time stays on the hero clock.
      const lap=[11.6,14.3,12.9,15.7][i];
      const pointer=brush.value;
      function draw(p,seconds,dt,active){
        age.value=seconds-cue;
        dots.visible=age.value>0 && p<start+.445;
        if(!dots.visible){pointer.z=0;return}
        const t=u.clock.value,a=t*vertical+phase,b=t*lateral-phase,c=t*rock+phase*2;
        gleamAt.value=(phase/tau+t/lap+.021*sin(b))%1;
        const h=home.value;
        sway.value.set((.046*cos(b)+.018*sin(1.7*a))*h.z,(.071*sin(a)+.021*cos(1.43*b))*h.z);
        pose.value.set(pitch+.065*sin(c)+.027*cos(a),yaw+.102*cos(b)+.039*sin(c*1.78),roll+.054*sin(c)+.023*sin(a*.62));
        // Let the paper carry some of the tool's motion while it turns
        // about its own centre on a slower, phase-shifted arc.
        const lift=.63*a+phase,bank=.71*b+1.4*phase;
        sheet.value.set(.28*sway.value.x+.036*h.z*sin(bank),
          .28*sway.value.y+.042*h.z*cos(lift),-.031+.018*sin(lift+bank),paperScale[i]);
        paperPose.value.set(pitch+.045*cos(bank),yaw+.066*sin(lift),roll+.042*cos(.76*c-phase));
        // Keep the last point of contact while the local disturbance fades.
        const target=u.hand.value;
        const near=active && p<.27 && age.value>.82 &&
          hypot((target.x-h.x)*u.aspect.value,target.y-h.y)<h.z+pointer.w;
        if(near){
          const k=pointer.z>0?1-Math.exp(-21*dt):1;
          pointer.x+=(target.x-pointer.x)*k;
          pointer.y+=(target.y-pointer.y)*k;
        }
        pointer.z+=((near?1:0)-pointer.z)*(1-Math.exp(-(near?9:6.5)*dt));
        if(!near&&pointer.z<.003)pointer.z=0;
      }
      return {home,brush,draw};
    });
    return {
      size(w,h){
        const intro=document.querySelector('.hero-intro');
        introBox.value.set(.5,(intro.offsetTop+intro.offsetHeight*.5)/h,intro.offsetWidth*.5/w,intro.offsetHeight*.5/h);
        cards.forEach(({home,brush},i)=>{
          const [x,y,d]=layout(i,w,h);
          home.value.set(x/w,y/h,d/h);
          brush.value.w=min(54,max(28,d*.294))/h;
        });
      },
      draw(p,seconds,dt,active){
        for(const card of cards)card.draw(p,seconds,min(dt,.06),active);
      }
    };
  }
  // One still impression per tool for reduced motion or no WebGL.
  function still(){
    const stage=document.querySelector('.hero'),pad=2.1;
    const dark=document.documentElement.dataset.palette==='2';
    const pages=prints.map(([pitch,yaw,roll],i)=>{
      const c=document.createElement('canvas');
      c.className='proof raised';c.setAttribute('aria-hidden','true');
      c.style.transform='translate(-50%,-50%) perspective(660px) rotateZ('+roll+'rad) rotateY('+yaw+'rad) rotateX('+pitch+'rad)';
      const k=224;
      c.width=c.height=Math.round(k*pad);
      const ctx=c.getContext('2d');
      ctx.translate(c.width/2,c.height/2);
      sample(i,false,(x,y,z,nx,ny,nz,col,power,metal,size,g)=>{
        if(nz<0)return;
        const span=metal<0?paperScale[i]:1;
        const d=(1+g*1.54)*size*span;
        const gain=power*(.73+.66*g)*(1-.34*nx-.21*ny)*(dark?1:.48);
        const tone=col.map(n=>Math.round(min(255,n*255*gain)));
        ctx.fillStyle='rgb('+tone.join(',')+')';
        ctx.globalAlpha=metal<-1.5?.18:metal<0?.45:.88;
        ctx.fillRect((x-yaw*z)*k*span,(y-pitch*z)*k*span,d,d);
      });
      stage.prepend(c);return c;
    });
    function fit(){
      const w=stage.clientWidth,h=stage.clientHeight;
      pages.forEach((c,i)=>{
        let [x,y,d]=layout(i,w,h);
        if(i<2){
          const bar=document.querySelector('.bar').offsetHeight;
          const space=max(18,document.querySelector('.l1').getBoundingClientRect().top-stage.getBoundingClientRect().top-bar);
          d=min(d,space*.71);y=bar+space*.48;
        }
        Object.assign(c.style,{left:x+'px',top:y+'px',width:d*pad+'px',height:d*pad+'px'});
      });
    }
    fit();document.fonts.ready.then(fit);new ResizeObserver(fit).observe(stage);
  }
  return {attach,still};
})();
