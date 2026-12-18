'use client';

import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { useState, type CSSProperties } from 'react';

export function Comparison() {
  const [position,setPosition] = useState(50);
  return <figure className="comparison">
    <div className="comparison-labels"><span><b>Before</b> August 2026 build</span><span><b>After</b> Current website</span></div>
    <div className="comparison-frame" style={{'--split':position+'%'} as CSSProperties}>
      <Image src="/media/namokar.webp" alt="Current Namokar homepage with the clinic exterior and a prominent consultation action" width={1280} height={800} unoptimized/>
      <Image className="comparison-before" src="/media/namokar-august.webp" alt="Namokar’s recovered August 2026 homepage with its earlier navigation and team photograph" width={1280} height={800} unoptimized/>
      <span className="comparison-divider" aria-hidden="true"/>
    </div>
    <figcaption className="comparison-controls">
      <a href="/media/namokar-august.webp" target="_blank" rel="noreferrer">Open before <ArrowUpRight size={15}/></a>
      <input type="range" min="0" max="100" value={position} onChange={event=>setPosition(Number(event.target.value))}
        aria-label="Compare the August and current Namokar homepages" aria-valuetext={position+'% before, '+(100-position)+'% after'}/>
      <a href="/media/namokar.webp" target="_blank" rel="noreferrer">Open after <ArrowUpRight size={15}/></a>
    </figcaption>
  </figure>;
}
