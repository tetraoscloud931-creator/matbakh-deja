import { useId } from 'react';
import type { CategoryId } from '../types';

interface DishArtProps {
  category: CategoryId;
}

function Art({ category, uid }: { category: CategoryId; uid: string }) {
  if (category === 'casseroles') {
    return (
      <>
        <path
          d="M118 176c9-34 59-57 122-57s113 23 122 57l-15 56c-13 27-59 41-107 41s-94-14-107-41Z"
          fill={`url(#tray-${uid})`}
          stroke="#7d4d2d"
          strokeWidth="3"
        />
        <path
          d="M139 171c18-23 57-37 101-37s83 14 101 37l-7 31c-26 19-60 27-94 27s-68-8-94-27Z"
          fill="#d9a75f"
        />
        <path
          d="M160 168c24-13 54-19 80-19 28 0 57 6 80 19-21 16-49 23-80 23s-59-7-80-23Z"
          fill="#f0c47e"
          opacity=".8"
        />
        <ellipse cx="213" cy="156" rx="12" ry="8" fill="#a95f2e" opacity=".75" />
        <ellipse cx="269" cy="170" rx="15" ry="9" fill="#8d4820" opacity=".7" />
        <ellipse cx="304" cy="151" rx="9" ry="6" fill="#b86a31" opacity=".7" />
        <ellipse cx="179" cy="183" rx="8" ry="5" fill="#8d4820" opacity=".5" />
        <path
          d="M155 203c31 11 65 16 91 16 30 0 59-5 83-17"
          stroke="#b7793c"
          strokeWidth="3"
          opacity=".5"
        />
        <g fill="#6b8f3d">
          <circle cx="231" cy="140" r="4" />
          <circle cx="245" cy="134" r="3" />
          <circle cx="256" cy="143" r="3.5" />
          <circle cx="273" cy="132" r="3" />
        </g>
        <g stroke="#f7e6c9" strokeWidth="4" strokeLinecap="round" opacity=".28">
          <path d="M194 111c-12-12 10-19 0-32" />
          <path d="M241 103c-12-13 11-21 1-35" />
          <path d="M288 111c-11-12 10-19 0-32" />
        </g>
      </>
    );
  }

  if (category === 'frozen') {
    return (
      <>
        <ellipse
          cx="240"
          cy="212"
          rx="139"
          ry="56"
          fill={`url(#tray-${uid})`}
          stroke="#835536"
          strokeWidth="3"
        />
        <ellipse cx="240" cy="204" rx="119" ry="43" fill="#4a2d1b" />
        <g transform="rotate(-12 207 190)">
          <path
            d="M160 188c16-17 39-24 59-18 18 6 22 22 7 32-17 11-48 7-66-14Z"
            fill="#d98d55"
            stroke="#a6532d"
            strokeWidth="3"
          />
          <path d="M179 179c16-5 31-3 42 5" stroke="#f2bd83" strokeWidth="3" opacity=".55" />
        </g>
        <g transform="rotate(8 276 196)">
          <path
            d="M238 196c13-17 36-25 55-19 17 5 21 21 7 31-15 11-45 9-62-12Z"
            fill="#c76b3d"
            stroke="#8e4424"
            strokeWidth="3"
          />
          <path d="M255 187c14-4 27-1 37 6" stroke="#efaa74" strokeWidth="3" opacity=".5" />
        </g>
        <path
          d="M168 160c15-12 41-18 64-15"
          stroke="#f4d9a8"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".35"
        />
        <g fill="#6d8e3c">
          <ellipse cx="303" cy="168" rx="5" ry="9" transform="rotate(38 303 168)" />
          <ellipse cx="314" cy="174" rx="4" ry="8" transform="rotate(22 314 174)" />
          <ellipse cx="294" cy="178" rx="4" ry="7" transform="rotate(58 294 178)" />
          <circle cx="188" cy="146" r="4" />
          <circle cx="199" cy="140" r="3" />
        </g>
        <g transform="translate(324 185)">
          <circle r="18" fill="#f2d46d" />
          <path d="M0-18a18 18 0 0 1 0 36Z" fill="#f8e8a8" />
          <path
            d="M0-14v28M-12-9l24 18M12-9-12 9"
            stroke="#e3be4d"
            strokeWidth="1.5"
            opacity=".7"
          />
        </g>
      </>
    );
  }

  if (category === 'cooking') {
    return (
      <>
        <ellipse
          cx="240"
          cy="205"
          rx="136"
          ry="55"
          fill={`url(#tray-${uid})`}
          stroke="#75482c"
          strokeWidth="3"
        />
        <path d="M154 157h172l-14 48c-7 20-33 30-72 30s-65-10-72-30Z" fill="#6f4328" />
        <ellipse
          cx="240"
          cy="158"
          rx="86"
          ry="30"
          fill="#382014"
          stroke="#8c5934"
          strokeWidth="3"
        />
        <ellipse cx="240" cy="156" rx="71" ry="22" fill="#a85c2b" />
        <g fill="#d5944f">
          <ellipse cx="209" cy="150" rx="13" ry="8" transform="rotate(-14 209 150)" />
          <ellipse cx="253" cy="161" rx="16" ry="9" transform="rotate(9 253 161)" />
          <ellipse cx="282" cy="149" rx="10" ry="7" transform="rotate(-21 282 149)" />
          <circle cx="229" cy="168" r="4" />
          <circle cx="268" cy="166" r="3.5" />
        </g>
        <g fill="#71933c">
          <circle cx="195" cy="163" r="3" />
          <circle cx="238" cy="145" r="3.5" />
          <circle cx="291" cy="160" r="3" />
        </g>
        <path
          d="M150 158h180"
          stroke="#a9784c"
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".55"
        />
        <path
          d="M112 178c-13 0-22 10-22 22h34"
          stroke="#5d3822"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M368 178c13 0 22 10 22 22h-34"
          stroke="#5d3822"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <g stroke="#f7e6c9" strokeWidth="5" strokeLinecap="round" opacity=".24">
          <path d="M198 116c-13-13 10-21 0-35" />
          <path d="M242 108c-13-14 11-22 1-37" />
          <path d="M286 116c-12-13 10-20 0-34" />
        </g>
      </>
    );
  }

  if (category === 'desserts') {
    return (
      <>
        <ellipse cx="240" cy="213" rx="142" ry="55" fill={`url(#plate-${uid})`} />
        <ellipse cx="240" cy="207" rx="112" ry="38" fill="#d8b58a" opacity=".8" />
        <g transform="rotate(-8 211 175)">
          <rect x="158" y="140" width="96" height="76" rx="9" fill="#4a2415" />
          <path d="M165 147h82v29l-19 10-22-13-21 15-20-12Z" fill="#65311c" />
          <path
            d="M169 155c20-8 38-5 52 5 13-8 26-9 40-3"
            stroke="#9d5a36"
            strokeWidth="4"
            fill="none"
            opacity=".6"
          />
        </g>
        <g transform="rotate(6 287 179)">
          <rect x="239" y="148" width="84" height="68" rx="8" fill="#3c1c10" />
          <path d="M246 154h70v26l-17 10-18-12-20 13-15-11Z" fill="#5a2b19" />
          <path
            d="M249 163c17-6 31-4 43 5 11-7 22-8 33-3"
            stroke="#915234"
            strokeWidth="3"
            fill="none"
            opacity=".55"
          />
        </g>
        <path
          d="M172 181c40-22 74-20 103-6 21 10 42 10 66-2"
          stroke="#b46b3c"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          opacity=".75"
        />
        <g fill="#f6e7c9">
          <circle cx="196" cy="154" r="2" />
          <circle cx="212" cy="147" r="1.5" />
          <circle cx="279" cy="160" r="2" />
          <circle cx="295" cy="153" r="1.5" />
        </g>
        <g fill="#6f913d">
          <path d="M317 175c-2-17 9-26 22-27-1 14-9 24-22 27Z" />
          <path d="M317 175c-12-7-19-18-16-30 11 6 18 17 16 30Z" />
        </g>
      </>
    );
  }

  return (
    <>
      <ellipse cx="240" cy="213" rx="149" ry="57" fill={`url(#plate-${uid})`} />
      <ellipse cx="240" cy="208" rx="119" ry="40" fill="#d8b58a" opacity=".75" />
      <path
        d="M151 190c18-46 54-71 89-71 39 0 75 25 93 71-29 18-60 27-91 27s-62-9-91-27Z"
        fill="#e4c88e"
      />
      <path
        d="M166 187c21-28 48-43 74-43 29 0 57 15 76 43-25 13-50 20-75 20s-50-7-75-20Z"
        fill="#f1d9a6"
      />
      <g fill="#dcb974">
        <ellipse cx="198" cy="172" rx="12" ry="5" transform="rotate(-24 198 172)" />
        <ellipse cx="225" cy="160" rx="12" ry="5" transform="rotate(-11 225 160)" />
        <ellipse cx="254" cy="163" rx="12" ry="5" transform="rotate(13 254 163)" />
        <ellipse cx="281" cy="175" rx="12" ry="5" transform="rotate(28 281 175)" />
      </g>
      <path
        d="M263 147c22-15 50-12 66 3 13 12 7 29-13 34-24 6-48-5-57-24-4-8-3-10 4-13Z"
        fill="#a95427"
      />
      <path
        d="M276 151c16-6 31-3 41 6 5 5 3 10-5 13-13 5-27 0-34-9-3-4-4-7-2-10Z"
        fill="#c97136"
        opacity=".8"
      />
      <g stroke="#6f3018" strokeWidth="3" strokeLinecap="round" opacity=".62">
        <path d="M289 148l16 13M300 143l16 13M311 139l15 12" />
      </g>
      <path
        d="M181 140c16-12 32-17 49-17"
        stroke="#f7e6c9"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".35"
      />
      <g fill="#6c8d3a">
        <circle cx="208" cy="150" r="4" />
        <circle cx="222" cy="143" r="3" />
        <circle cx="237" cy="151" r="3.5" />
        <path d="M334 184c-2-17 8-27 21-29 0 14-7 25-21 29Z" />
        <path d="M334 184c-12-6-19-17-17-29 11 5 19 16 17 29Z" />
      </g>
      <g transform="translate(155 187)">
        <circle r="17" fill="#f2d46d" />
        <path d="M0-17a17 17 0 0 1 0 34Z" fill="#f8e8a8" />
        <path d="M0-13v26M-11-8l22 16M11-8-11 8" stroke="#e3be4d" strokeWidth="1.5" opacity=".7" />
      </g>
    </>
  );
}

export default function DishArt({ category }: DishArtProps) {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 480 300"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b2517" />
          <stop offset="55%" stopColor="#24150d" />
          <stop offset="100%" stopColor="#140b06" />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="33%" r="68%">
          <stop offset="0%" stopColor="#eabf6a" stopOpacity=".28" />
          <stop offset="100%" stopColor="#eabf6a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`plate-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8ea" />
          <stop offset="100%" stopColor="#c7a77b" />
        </linearGradient>
        <linearGradient id={`tray-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6f4328" />
          <stop offset="100%" stopColor="#3e2416" />
        </linearGradient>
      </defs>
      <rect width="480" height="300" fill={`url(#bg-${uid})`} />
      <ellipse cx="240" cy="112" rx="220" ry="150" fill={`url(#glow-${uid})`} />
      <path d="M0 250c94-25 168-31 244-31 81 0 151 8 236 31v50H0Z" fill="#0e0805" opacity=".45" />
      <ellipse cx="240" cy="250" rx="158" ry="11" fill="#000" opacity=".26" />
      <Art category={category} uid={uid} />
    </svg>
  );
}
