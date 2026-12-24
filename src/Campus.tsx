// Original campus panorama. The left edge fades into the greeting.
export function Campus() {
  const tree = (x: number, y: number, s: number, c: string) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-1 0v-38h3V0" stroke="#4a438e" strokeWidth="2" />
      <path
        d="M0-103C-8-104-19-55-15-30Q-13-15 0-12Q18-15 15-42C14-62 7-103 0-103"
        fill={c}
      />
      <path
        d="M0-100Q-6-40 2-13Q-15-14-15-38Q-15-70 0-100"
        fill="white"
        opacity=".14"
      />
    </g>
  );
  return (
    <svg
      className="campus"
      viewBox="0 0 720 210"
      aria-hidden="true"
      preserveAspectRatio="xMaxYMax meet"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2=".2" y2="1">
          <stop stopColor="#c4beff" />
          <stop offset=".68" stopColor="#e0d8ff" />
          <stop offset="1" stopColor="#ffdfd1" />
        </linearGradient>
        <linearGradient id="fade">
          <stop stopColor="#e9e6ff" />
          <stop offset=".55" stopColor="#e9e6ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lawn" x2="0" y2="1">
          <stop stopColor="#877cda" />
          <stop offset="1" stopColor="#5147a3" />
        </linearGradient>
        <g id="arch">
          <path d="M0 0v-24a7 7 0 0 1 14 0V0" fill="#6559b5" />
          <path d="M2 0v-23q0-6 6-7Q0-30 0-23V0" fill="#463c91" />
          <path d="M8 0v-30M1-20h12" stroke="#ac9fea" strokeWidth="1.4" />
        </g>
        <g id="wing">
          <rect width="138" height="64" fill="#c0b5f4" />
          <path d="m-5 0 17-17h120l12 17" fill="#8274ce" />
          <path d="M-5 0h149v5H-5" fill="#f9e2dd" />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(${8 + i * 22} 0)`}>
              <path d="M0 11h11v12H0" fill="#8174cf" />
              <use href="#arch" x="-1" y="60" />
            </g>
          ))}
          <path d="M0 27h138M0 62h138" stroke="#fee7df" strokeWidth="3" />
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0h720v210H0z" />
      <circle cx="392" cy="100" r="51" fill="#ffefcf" />
      <circle
        cx="392"
        cy="100"
        r="58"
        fill="none"
        stroke="#ffefcf"
        opacity=".38"
      />
      <g fill="white" opacity=".58">
        <path d="M132 72h180q-8-7-36-7c-12-14-22-12-34-11-6-25-54-30-66 3q-24-3-44 15M539 54h157q-18-9-34-8-24-42-57-7-16-4-27 7-25 1-39 8M265 98h83q-10-5-21-5-12-21-30-4-18 0-32 9" />
      </g>
      <path
        d="M0 168Q98 155 160 142T302 132Q360 108 420 127T590 112T720 81V210H0"
        fill="#b9adee"
      />
      <path d="M0 190Q160 125 285 165T482 147T720 120V210H0" fill="#a398e3" />
      {Array.from({ length: 34 }, (_, i) => (
        <circle
          key={i}
          cx={208 + i * 16}
          cy={166 + Math.sin(i * 4) * 8}
          r={13 + (i % 4) * 3}
          fill="#9185d9"
        />
      ))}
      <use href="#wing" x="345" y="121" />
      <use href="#wing" x="544" y="121" />
      <path d="M479 137V62h52v75" fill="#9d92e2" />
      <path d="M479 68h39v64h-39z" fill="#e3d7fa" />
      <path d="M475 63h61v7h-61z" fill="#fff0e4" />
      <path d="M478 62q0-24 26-31 27 7 27 31" fill="#6458b7" />
      <path d="M478 62q0-23 26-31-12 8-13 31M501 62l3-31 8 31" fill="#9589db" />
      <path d="M504 33V12" stroke="#574baa" strokeWidth="2" />
      <path d="M505 13q8 5 19 1-4 7-19 7" fill="#7362ca" />
      <circle
        cx="498"
        cy="86"
        r="12"
        fill="#fff0df"
        stroke="#8375cc"
        strokeWidth="3"
      />
      <path d="M498 79v7l6 3" stroke="#594b9c" fill="none" strokeWidth="2" />
      <path d="M447 184v-60h117v60" fill="#ffebde" />
      <path d="M455 132h103v48H455z" fill="#9486da" />
      {[463, 484, 505, 526, 547].map((x) => (
        <use href="#arch" key={x} x={x - 4} y="178" />
      ))}
      {[450, 471, 492, 513, 534, 555].map((x) => (
        <path key={x} d={`M${x} 132h8v47h-8z`} fill="#ffebdf" />
      ))}
      <path d="M439 128l66-30 67 30z" fill="#6a5db8" />
      <path d="M438 131l67-29 67 29z" fill="#ffebdf" />
      <path d="M458 126l47-19 46 19z" fill="#c7bbec" />
      <circle cx="505" cy="118" r="5" fill="#fff1dc" />
      <path
        d="M440 132h130M441 181h128M434 186h141"
        stroke="#fae6e4"
        strokeWidth="4"
      />
      <path d="M0 195q168-9 280-10t440 0v30H0" fill="url(#lawn)" />
      <path d="M474 188h60l47 22H364z" fill="#baaafa" />
      <path d="M393 210l91-22h32l-5 22" fill="#d9c8f9" />
      {tree(314, 187, 0.81, "#7368c7")}
      {tree(339, 187, 1.1, "#655bb2")}
      {tree(394, 187, 0.71, "#8a7ed7")}
      {tree(603, 187, 0.77, "#675bbe")}
      {tree(640, 190, 1.31, "#5448a0")}
      {tree(668, 190, 1, "#7567c7")}
      {tree(709, 194, 1.56, "#48418d")}
      {Array.from({ length: 29 }, (_, i) => (
        <circle
          key={i}
          cx={i < 18 ? 108 + i * 17 : 580 + (i - 18) * 15}
          cy={209 + Math.cos(i * 4) * 5}
          r={11 + (i % 6) * 3}
          fill={i % 3 === 0 ? "#5e52ac" : "#6b5fba"}
        />
      ))}
      <path
        d="M142 210q86-23 114-12t143 12M533 210q52-17 82-8t105-21v29"
        fill="#49428f"
      />
      <g fill="none" stroke="#51478c" strokeWidth="2" strokeLinecap="round">
        <path d="M301 43q9 0 13 7 2-7 12-10M344 27q6 0 10 5 2-6 8-7M360 65q6 0 9 4 3-5 9-6" />
      </g>
      <path d="M0 0h720v210H0z" fill="url(#fade)" />
    </svg>
  );
}
