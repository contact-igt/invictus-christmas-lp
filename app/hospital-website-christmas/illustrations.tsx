/* Original editorial illustrations for the discoverability section.
   One system: charcoal line work, white surfaces, muted mint fields and emerald accents.
   They are diagrams of how discovery works, never imitations of a real search or AI product. */

const ink = '#16201c', line = '#c9d8d0', mint = '#dcefe5', mintDeep = '#a8e6cb', emerald = '#27c08e', deep = '#0c7457', soft = '#eef5f1';

function Frame({label, children, viewBox='0 0 480 320'}:{label:string; children:React.ReactNode; viewBox?:string}) {
  return <svg className="illo" viewBox={viewBox} role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">{children}</svg>;
}

const Lines = ({x,y,widths,gap=10,color=line,h=4}:{x:number;y:number;widths:number[];gap?:number;color?:string;h?:number}) =>
  <g>{widths.map((w,i)=><rect key={i} x={x} y={y+i*gap} width={w} height={h} rx={h/2} fill={color}/>)}</g>;

const Cross = ({x,y,s=14,fill=emerald}:{x:number;y:number;s?:number;fill?:string}) =>
  <path d={`M${x-s*.18} ${y-s/2}h${s*.36}v${s*.32}h${s*.32}v${s*.36}h-${s*.32}v${s*.32}h-${s*.36}v-${s*.32}h-${s*.32}v-${s*.36}h${s*.32}z`} fill={fill}/>;

/** Search engines: a patient's query finds a clear, well-described hospital page. */
export function SearchIllustration() {
  return <Frame label="Illustration: a search query leading to a clearly described hospital page and its location">
    <rect x="0" y="0" width="480" height="320" rx="20" fill={soft}/>
    <circle cx="404" cy="70" r="92" fill={mint}/>
    <g>
      <rect x="40" y="44" width="300" height="236" rx="14" fill="#fff" stroke={ink} strokeWidth="1.5"/>
      <path d="M40 72h300" stroke={ink} strokeWidth="1.5"/>
      <circle cx="56" cy="58" r="3" fill={line}/><circle cx="67" cy="58" r="3" fill={line}/><circle cx="78" cy="58" r="3" fill={line}/>
      <rect x="60" y="88" width="260" height="30" rx="15" fill={soft} stroke={line}/>
      <circle cx="80" cy="103" r="6" fill="none" stroke={ink} strokeWidth="1.6"/><path d="M84.5 107.5l4.5 4.5" stroke={ink} strokeWidth="1.6" strokeLinecap="round"/>
      <Lines x={98} y={101} widths={[132]} color={ink} h={4}/>
      <Lines x={60} y={136} widths={[150,220,180]} gap={11}/>
      <g>
        <rect x="52" y="176" width="276" height="62" rx="10" fill="#fff" stroke={emerald} strokeWidth="1.6"/>
        <rect x="52" y="176" width="5" height="62" rx="2.5" fill={emerald}/>
        <rect x="70" y="190" width="26" height="26" rx="8" fill={mint}/><Cross x={83} y={203} s={14}/>
        <Lines x={108} y={190} widths={[150]} color={deep} h={5}/>
        <Lines x={108} y={203} widths={[196,170]} gap={10}/>
      </g>
      <Lines x={60} y={254} widths={[200,150]} gap={11}/>
    </g>
    <g>
      <rect x="300" y="150" width="140" height="122" rx="14" fill="#fff" stroke={ink} strokeWidth="1.5"/>
      <path d="M300 214c26-8 44 10 70-4s48-6 70 2" fill="none" stroke={mintDeep} strokeWidth="10" strokeLinecap="round" opacity=".7"/>
      <path d="M318 172l100 86M330 258l90-70" stroke={line} strokeWidth="5" strokeLinecap="round"/>
      <path d="M370 176c-14 0-24 10-24 23 0 17 24 39 24 39s24-22 24-39c0-13-10-23-24-23z" fill={emerald}/>
      <circle cx="370" cy="199" r="8" fill="#fff"/>
    </g>
  </Frame>;
}

/** Answer engines: a question is answered from clear, well-structured pages that are cited as sources. */
export function AnswerIllustration() {
  return <Frame label="Illustration: a patient question answered from structured website content cited as a source">
    <rect x="0" y="0" width="480" height="320" rx="20" fill={soft}/>
    <circle cx="70" cy="270" r="90" fill={mint}/>
    <g>
      <rect x="36" y="40" width="250" height="240" rx="16" fill="#fff" stroke={ink} strokeWidth="1.5"/>
      <rect x="104" y="60" width="164" height="40" rx="14" fill={ink}/>
      <Lines x={118} y={72} widths={[118,82]} gap={10} color="#e9f3ee"/>
      <g>
        <path d="M60 126l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill={emerald}/>
        <Lines x={82} y={124} widths={[170,150,180,120]} gap={12}/>
        <Lines x={82} y={124} widths={[96]} gap={12} color={deep}/>
      </g>
      <g>
        <rect x="56" y="186" width="98" height="26" rx="13" fill={soft} stroke={emerald} strokeWidth="1.4"/>
        <Cross x={72} y={199} s={10}/><Lines x={84} y={197} widths={[56]} color={deep}/>
        <rect x="162" y="186" width="98" height="26" rx="13" fill={soft} stroke={line}/>
        <Lines x={176} y={197} widths={[70]}/>
      </g>
      <Lines x={56} y={232} widths={[190,140]} gap={12}/>
    </g>
    <path d="M154 199C220 199 250 132 318 128" fill="none" stroke={emerald} strokeWidth="1.6" strokeDasharray="4 5"/>
    <g>
      <rect x="306" y="70" width="140" height="196" rx="14" fill="#fff" stroke={ink} strokeWidth="1.5"/>
      <rect x="306" y="70" width="140" height="44" rx="14" fill={deep}/><rect x="306" y="100" width="140" height="14" fill={deep}/>
      <Cross x={330} y={92} s={14} fill="#fff"/><Lines x={346} y={88} widths={[70]} color="#cfeee0"/>
      {[128,166,204].map((y,i)=><g key={y}>
        <rect x="320" y={y} width="112" height="30" rx="8" fill={i===0?mint:soft} stroke={i===0?emerald:line}/>
        <text x="330" y={y+20} fontFamily="Inter, system-ui, sans-serif" fontSize="12" fontWeight="700" fill={i===0?deep:'#7b8a83'}>Q</text>
        <Lines x={346} y={y+9} widths={[70,50]} gap={8} color={i===0?deep:line} h={3.5}/>
      </g>)}
      <text x="320" y="252" fontFamily="ui-monospace, monospace" fontSize="11" fill={deep}>{'{ FAQPage }'}</text>
    </g>
  </Frame>;
}

/** Enquiry journey: from a treatment page to a confirmed appointment request. */
export function EnquiryIllustration() {
  return <Frame label="Illustration: a patient moves from a treatment page to call, WhatsApp or an appointment request">
    <rect x="0" y="0" width="480" height="320" rx="20" fill={soft}/>
    <circle cx="380" cy="250" r="96" fill={mint}/>
    <g>
      <rect x="64" y="28" width="150" height="270" rx="24" fill="#fff" stroke={ink} strokeWidth="1.5"/>
      <rect x="112" y="38" width="54" height="10" rx="5" fill={ink}/>
      <circle cx="104" cy="82" r="18" fill={mint}/><circle cx="104" cy="77" r="7" fill={deep}/><path d="M91 94c3-8 23-8 26 0" fill={deep}/>
      <Lines x={130} y={72} widths={[66,48]} gap={10} color={ink}/>
      <Lines x={84} y={114} widths={[110,96,104]} gap={11}/>
      <rect x="84" y="154" width="110" height="60" rx="10" fill={soft}/>
      <path d="M96 196l18-18 14 12 20-22 34 28" fill="none" stroke={mintDeep} strokeWidth="3" strokeLinejoin="round"/>
      <g>
        <rect x="84" y="230" width="52" height="30" rx="15" fill={soft} stroke={line}/>
        <path d="M102 240c0 7 6 12 12 12l3-3-4-4-2 2c-2-1-4-3-5-5l2-2-4-4z" fill={deep}/>
        <rect x="142" y="230" width="52" height="30" rx="15" fill={soft} stroke={line}/>
        <path d="M168 237a8 8 0 0 0-7 12l-1 4 4-1a8 8 0 1 0 4-15z" fill="none" stroke={deep} strokeWidth="1.6"/>
      </g>
      <rect x="84" y="268" width="110" height="20" rx="10" fill={emerald}/>
      <Lines x={112} y={276} widths={[54]} color="#03140d"/>
    </g>
    <path d="M214 278C270 278 262 160 300 150" fill="none" stroke={emerald} strokeWidth="1.6" strokeDasharray="4 5"/>
    <path d="M294 145l8 5-8 6" fill="none" stroke={emerald} strokeWidth="1.6" strokeLinecap="round"/>
    <g>
      <rect x="304" y="86" width="140" height="140" rx="16" fill="#fff" stroke={ink} strokeWidth="1.5"/>
      <rect x="304" y="86" width="140" height="34" rx="16" fill={ink}/><rect x="304" y="104" width="140" height="16" fill={ink}/>
      <rect x="334" y="78" width="6" height="18" rx="3" fill={ink}/><rect x="408" y="78" width="6" height="18" rx="3" fill={ink}/>
      {Array.from({length:12}).map((_,i)=><rect key={i} x={318+(i%4)*30} y={132+Math.floor(i/4)*28} width="22" height="20" rx="5" fill={i===6?emerald:soft}/>)}
      <path d="M375 192l5 5 9-10" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
  </Frame>;
}

/** Website architecture: a clear page tree that crawlers follow into an index, guided by a sitemap and structured data. */
export function ArchitectureIllustration() {
  const node = (x:number,y:number,w:number,label:string,strong=false) => <g>
    <rect x={x} y={y} width={w} height="34" rx="9" fill={strong?ink:'#fff'} stroke={strong?ink:'#9fb4aa'} strokeWidth="1.3"/>
    <text x={x+w/2} y={y+21.5} textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontSize="11.5" fontWeight="600" fill={strong?'#fff':ink}>{label}</text>
  </g>;
  return <Frame viewBox="0 0 520 420" label="Illustration: a hospital website's page structure, followed by search crawlers via a sitemap into a search index">
    <rect x="0" y="0" width="520" height="420" rx="20" fill={soft}/>
    <g stroke="#9fb4aa" strokeWidth="1.3" fill="none">
      <path d="M160 74v26M160 100H70v22M160 100v22M160 100h90v22"/>
      <path d="M70 156v20H41v18M70 176h34v18M160 156v20h9v18M250 156v20h-18v18M250 176h40v18"/>
    </g>
    {node(110,40,100,'Home',true)}
    {node(30,122,80,'Specialities')}{node(120,122,80,'Doctors')}{node(210,122,80,'Patient info')}
    {node(8,194,66,'Cataract')}{node(80,194,48,'LASIK')}{node(136,194,66,'Profiles')}{node(208,194,48,'FAQs')}{node(262,194,58,'Contact')}
    <g>
      <rect x="352" y="40" width="136" height="98" rx="12" fill="#fff" stroke={ink} strokeWidth="1.4"/>
      <text x="366" y="64" fontFamily="ui-monospace, monospace" fontSize="11" fill={deep}>sitemap.xml</text>
      <Lines x={366} y={76} widths={[100,84,96,70]} gap={12}/>
    </g>
    <path d="M352 90H316" stroke={emerald} strokeWidth="1.6" strokeDasharray="4 5"/>
    <g>
      <rect x="352" y="160" width="136" height="80" rx="12" fill="#fff" stroke={ink} strokeWidth="1.4"/>
      <text x="366" y="184" fontFamily="ui-monospace, monospace" fontSize="11" fill={deep}>{'{ Hospital }'}</text>
      <text x="366" y="202" fontFamily="ui-monospace, monospace" fontSize="11" fill={deep}>{'{ Physician }'}</text>
      <text x="366" y="220" fontFamily="ui-monospace, monospace" fontSize="11" fill={deep}>{'{ FAQPage }'}</text>
    </g>
    <path d="M320 211c16 0 16-11 32-11" stroke={emerald} strokeWidth="1.6" strokeDasharray="4 5" fill="none"/>
    <path d="M40 244c0 40 40 62 120 62s150 0 196 20" fill="none" stroke={emerald} strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round"/>
    <g>
      <circle cx="40" cy="256" r="16" fill={emerald}/>
      <circle cx="40" cy="256" r="6" fill="none" stroke="#fff" strokeWidth="1.8"/><path d="M44.5 260.5l4 4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
    </g>
    <g>
      {[0,1,2].map(i=><rect key={i} x={360+i*8} y={300-i*12} width="120" height="70" rx="10" fill={i===2?'#fff':mint} stroke={i===2?ink:'#9fb4aa'} strokeWidth="1.3"/>)}
      <text x="392" y="316" fontFamily="Inter, system-ui, sans-serif" fontSize="12" fontWeight="650" fill={ink}>Search index</text>
      <Lines x={392} y={328} widths={[74,60]} gap={10}/>
    </g>
    <text x="64" y="262" fontFamily="Inter, system-ui, sans-serif" fontSize="11.5" fontWeight="600" fill={deep}>Search &amp; AI crawlers</text>
    <text x="64" y="278" fontFamily="Inter, system-ui, sans-serif" fontSize="11" fill="#56645d">follow links and the sitemap</text>
  </Frame>;
}

/**
 * Final chapter artwork: an original "digital front door". An emerald portal of light,
 * layered glass panes and a technical grid floor. Decorative only (aria-hidden by its parent).
 */
export function DigitalFrontDoor() {
  const cx = 720, horizon = 452;
  const rays = Array.from({length:19},(_,i)=>-1440+i*160);
  const rows = [462,478,500,530,570,622];
  return <svg className="door" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMax slice" focusable="false">
    <defs>
      <radialGradient id="door-core" cx="50%" cy="62%" r="62%">
        <stop offset="0" stopColor="#7ff0c4" stopOpacity=".62"/>
        <stop offset=".38" stopColor="#27c08e" stopOpacity=".34"/>
        <stop offset="1" stopColor="#0c7457" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id="door-edge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c9f7e3"/>
        <stop offset=".55" stopColor="#27c08e"/>
        <stop offset="1" stopColor="#27c08e" stopOpacity=".15"/>
      </linearGradient>
      <linearGradient id="door-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#27c08e" stopOpacity=".26"/>
        <stop offset="1" stopColor="#27c08e" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="door-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity=".1"/>
        <stop offset="1" stopColor="#ffffff" stopOpacity=".015"/>
      </linearGradient>
      <radialGradient id="door-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#27c08e" stopOpacity=".22"/>
        <stop offset="1" stopColor="#27c08e" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id="door-fade" cx="50%" cy="70%" r="58%">
        <stop offset="0" stopColor="#fff"/>
        <stop offset=".7" stopColor="#fff" stopOpacity=".35"/>
        <stop offset="1" stopColor="#fff" stopOpacity="0"/>
      </radialGradient>
      <mask id="door-grid-mask"><rect width="1440" height="640" fill="url(#door-fade)"/></mask>
      <filter id="door-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
    </defs>

    {/* Technical grid: faint columns behind, a perspective floor in front. */}
    <g mask="url(#door-grid-mask)" stroke="#a8e6cb" fill="none">
      <g strokeOpacity=".05">{Array.from({length:13},(_,i)=><path key={i} d={`M${cx-720+i*120} 0V${horizon}`}/>)}</g>
      <g strokeOpacity=".09">
        {rays.map(x=><path key={x} d={`M${cx} ${horizon}L${cx+x*1.6} 640`}/>)}
        {rows.map(y=><path key={y} d={`M0 ${y}H1440`}/>)}
      </g>
    </g>

    <ellipse cx={cx} cy="300" rx="420" ry="260" fill="url(#door-halo)"/>

    {/* Depth frames around the doorway. */}
    <path d={`M${cx-230} ${horizon}V244a230 230 0 0 1 460 0V${horizon}`} fill="none" stroke="#a8e6cb" strokeOpacity=".08" strokeWidth="1.5"/>
    <path d={`M${cx-186} ${horizon}V236a186 186 0 0 1 372 0V${horizon}`} fill="none" stroke="#a8e6cb" strokeOpacity=".16" strokeWidth="1.5"/>

    {/* The doorway: light coming through, a glowing rim and a crisp edge. */}
    <path d={`M${cx-140} ${horizon}V236a140 140 0 0 1 280 0V${horizon}Z`} fill="#06110d"/>
    <path className="door-light" d={`M${cx-140} ${horizon}V236a140 140 0 0 1 280 0V${horizon}Z`} fill="url(#door-core)"/>
    <path className="door-glow" d={`M${cx-140} ${horizon}V236a140 140 0 0 1 280 0V${horizon}`} fill="none" stroke="#27c08e" strokeWidth="14" filter="url(#door-blur)"/>
    <path d={`M${cx-140} ${horizon}V236a140 140 0 0 1 280 0V${horizon}`} fill="none" stroke="url(#door-edge)" strokeWidth="2.5"/>
    <path d={`M${cx-140} ${horizon}L${cx-300} 640H${cx+300}L${cx+140} ${horizon}Z`} fill="url(#door-beam)"/>
    <path d={`M${cx-170} ${horizon}H${cx+170}`} stroke="#c9f7e3" strokeOpacity=".5" strokeWidth="1.5"/>

    {/* Layered glass: a page, a phone and two interface chips drifting around the door. */}
    <g className="door-pane door-pane-a">
      <g transform="rotate(-5 430 250)">
        <rect x="300" y="170" width="250" height="168" rx="16" fill="url(#door-glass)" stroke="#ffffff" strokeOpacity=".16"/>
        <path d="M300 200H550" stroke="#ffffff" strokeOpacity=".1"/>
        <g fill="#a8e6cb" fillOpacity=".55"><circle cx="318" cy="185" r="3.5"/><circle cx="331" cy="185" r="3.5"/><circle cx="344" cy="185" r="3.5"/></g>
        <rect x="322" y="218" width="120" height="10" rx="5" fill="#ffffff" fillOpacity=".28"/>
        <rect x="322" y="238" width="190" height="7" rx="3.5" fill="#ffffff" fillOpacity=".12"/>
        <rect x="322" y="253" width="160" height="7" rx="3.5" fill="#ffffff" fillOpacity=".12"/>
        <rect x="322" y="282" width="92" height="30" rx="15" fill="#27c08e" fillOpacity=".75"/>
        <rect x="428" y="282" width="100" height="30" rx="15" fill="none" stroke="#ffffff" strokeOpacity=".22"/>
      </g>
    </g>
    <g className="door-pane door-pane-b">
      <g transform="rotate(4 1010 290)">
        <rect x="940" y="170" width="132" height="250" rx="22" fill="url(#door-glass)" stroke="#ffffff" strokeOpacity=".18"/>
        <rect x="986" y="182" width="40" height="8" rx="4" fill="#000" fillOpacity=".5"/>
        <rect x="956" y="206" width="100" height="62" rx="10" fill="#a8e6cb" fillOpacity=".16"/>
        <rect x="956" y="282" width="78" height="8" rx="4" fill="#ffffff" fillOpacity=".28"/>
        <rect x="956" y="298" width="96" height="6" rx="3" fill="#ffffff" fillOpacity=".12"/>
        <rect x="956" y="311" width="84" height="6" rx="3" fill="#ffffff" fillOpacity=".12"/>
        <rect x="956" y="370" width="100" height="30" rx="15" fill="#27c08e" fillOpacity=".75"/>
      </g>
    </g>
    <g className="door-pane door-pane-c">
      <rect x="868" y="96" width="170" height="52" rx="26" fill="url(#door-glass)" stroke="#ffffff" strokeOpacity=".16"/>
      <circle cx="896" cy="122" r="13" fill="#27c08e" fillOpacity=".85"/>
      <path d="M890 122l4.5 4.5 8-9" fill="none" stroke="#06110d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="918" y="114" width="94" height="7" rx="3.5" fill="#ffffff" fillOpacity=".3"/>
      <rect x="918" y="127" width="64" height="6" rx="3" fill="#ffffff" fillOpacity=".14"/>
    </g>
    <g className="door-pane door-pane-d">
      <rect x="452" y="372" width="150" height="48" rx="24" fill="url(#door-glass)" stroke="#ffffff" strokeOpacity=".16"/>
      <circle cx="478" cy="396" r="12" fill="none" stroke="#a8e6cb" strokeOpacity=".8" strokeWidth="1.6"/>
      <path d="M473 391.5c0 6 3.5 9.5 9.5 9.5l1.6-2.6-3-1.6-1.4 1.3c-1.8-.8-3-2-3.8-3.8l1.3-1.4-1.6-3z" fill="#a8e6cb" fillOpacity=".8"/>
      <rect x="500" y="388" width="80" height="7" rx="3.5" fill="#ffffff" fillOpacity=".28"/>
      <rect x="500" y="401" width="54" height="6" rx="3" fill="#ffffff" fillOpacity=".12"/>
    </g>

    <g fill="#c9f7e3">
      <circle cx="612" cy="150" r="1.6" fillOpacity=".6"/><circle cx="842" cy="80" r="1.3" fillOpacity=".5"/>
      <circle cx="250" cy="120" r="1.2" fillOpacity=".35"/><circle cx="1180" cy="140" r="1.4" fillOpacity=".4"/>
      <circle cx="1110" cy="420" r="1.2" fillOpacity=".35"/><circle cx="330" cy="400" r="1.2" fillOpacity=".3"/>
    </g>
  </svg>;
}
