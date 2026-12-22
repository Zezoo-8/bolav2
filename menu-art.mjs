// Custom bespoke vector illustrations for the 4 Main Menu cards.
const artworks = Object.freeze({
  present: `<svg class="menu-svg" width="600" height="236" viewBox="0 0 600 236" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="ahwaGlow" cx="50%" cy="46%" r="54%">
      <stop offset="0%" stop-color="#f6cc72" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#9c5e25" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="woodRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#c28349"/>
      <stop offset="50%" stop-color="#7c4b21"/>
      <stop offset="100%" stop-color="#47260d"/>
    </linearGradient>
    <linearGradient id="chairWood" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#de9f62"/>
      <stop offset="55%" stop-color="#8f5728"/>
      <stop offset="100%" stop-color="#4f2c11"/>
    </linearGradient>
    <radialGradient id="caneSeat" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#e8be82"/>
      <stop offset="72%" stop-color="#b88548"/>
      <stop offset="100%" stop-color="#754c22"/>
    </radialGradient>
    <radialGradient id="baize" cx="48%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#2f7d57"/>
      <stop offset="68%" stop-color="#194d34"/>
      <stop offset="100%" stop-color="#0d2e1e"/>
    </radialGradient>
  </defs>

  <!-- Subtle Cairo Ahwa tile geometric pattern & warm hanging cafe lamps -->
  <g stroke="#e8c27a" stroke-width="1.1" fill="none" opacity="0.14">
    <circle cx="46" cy="188" r="34"/><circle cx="46" cy="188" r="20"/>
    <circle cx="554" cy="188" r="34"/><circle cx="554" cy="188" r="20"/>
  </g>
  <!-- Warm Hanging Cafe Lamps (Left & Right) -->
  <g opacity="0.82">
    <line x1="56" y1="0" x2="56" y2="26" stroke="#c89a54" stroke-width="1.8"/>
    <path d="M40,38 Q56,20 72,38 Z" fill="#b88339" stroke="#f5cf7e" stroke-width="1.2"/>
    <ellipse cx="56" cy="40" rx="6" ry="3.5" fill="#fff3c4"/>
    <circle cx="56" cy="46" r="26" fill="#ffd97d" opacity="0.14"/>

    <line x1="544" y1="0" x2="544" y2="26" stroke="#c89a54" stroke-width="1.8"/>
    <path d="M528,38 Q544,20 560,38 Z" fill="#b88339" stroke="#f5cf7e" stroke-width="1.2"/>
    <ellipse cx="544" cy="40" rx="6" ry="3.5" fill="#fff3c4"/>
    <circle cx="544" cy="46" r="26" fill="#ffd97d" opacity="0.14"/>
  </g>

  <ellipse cx="300" cy="108" rx="255" ry="112" fill="url(#ahwaGlow)"/>
  <ellipse cx="300" cy="124" rx="228" ry="74" fill="#060301" opacity="0.54"/>

  <!-- 1. NORTH CHAIR (Top center, distinct behind table) -->
  <g transform="translate(300,32)">
    <path d="M-38,26 L-33,-7 C-31,-21 31,-21 33,-7 L38,26" fill="none" stroke="#1c0d04" stroke-width="10" stroke-linecap="round" opacity="0.5"/>
    <path d="M-37,25 L-32,-7 C-30,-20 30,-20 32,-7 L37,25" fill="none" stroke="url(#chairWood)" stroke-width="7" stroke-linecap="round"/>
    <path d="M-29,-10 C-16,-19 16,-19 29,-10" fill="none" stroke="#f6cea0" stroke-width="1.6" opacity="0.78"/>
    <path d="M-25,3 C-13,-4 13,-4 25,3" fill="none" stroke="url(#chairWood)" stroke-width="3.8"/>
    <g stroke="url(#chairWood)" stroke-width="3" stroke-linecap="round">
      <line x1="-17" y1="-14" x2="-19" y2="19"/>
      <line x1="-6" y1="-16" x2="-6" y2="19"/>
      <line x1="6" y1="-16" x2="6" y2="19"/>
      <line x1="17" y1="-14" x2="19" y2="19"/>
    </g>
    <ellipse cx="0" cy="22" rx="35" ry="11.5" fill="url(#caneSeat)" stroke="#4f2c11" stroke-width="2.4"/>
  </g>

  <!-- 2. WEST CHAIR (Left of Table, clear gap & full 3/4 café chair silhouette) -->
  <g transform="translate(108,110)">
    <ellipse cx="10" cy="37" rx="38" ry="10" fill="#070301" opacity="0.5"/>
    <g stroke="#5c3516" stroke-width="4.4" stroke-linecap="round">
      <line x1="-16" y1="8" x2="-22" y2="38"/>
      <line x1="28" y1="10" x2="32" y2="37"/>
      <line x1="-2" y1="14" x2="-4" y2="42"/>
      <line x1="17" y1="14" x2="19" y2="41"/>
    </g>
    <path d="M-18,25 Q7,33 30,25" fill="none" stroke="#854f23" stroke-width="3"/>
    <ellipse cx="9" cy="8" rx="33" ry="15.5" fill="url(#caneSeat)" stroke="#4f2c11" stroke-width="2.6"/>
    <ellipse cx="9" cy="8" rx="24" ry="10.5" fill="none" stroke="#8f5d2b" stroke-width="1.2" stroke-dasharray="3 2.5"/>
    <path d="M-18,12 C-34,-8 -34,-36 -14,-42 C2,-46 10,-24 4,2" fill="none" stroke="url(#chairWood)" stroke-width="7" stroke-linecap="round"/>
    <path d="M-24,-30 C-18,-40 -4,-43 2,-34" fill="none" stroke="#f6cea0" stroke-width="1.5" opacity="0.78"/>
    <g stroke="url(#chairWood)" stroke-width="3" stroke-linecap="round">
      <line x1="-24" y1="-26" x2="-12" y2="8"/>
      <line x1="-15" y1="-36" x2="-4" y2="6"/>
      <line x1="-5" y1="-37" x2="2" y2="3"/>
    </g>
  </g>

  <!-- 3. EAST CHAIR (Right of Table, mirrored 3/4 café chair silhouette) -->
  <g transform="translate(492,110) scale(-1,1)">
    <ellipse cx="10" cy="37" rx="38" ry="10" fill="#070301" opacity="0.5"/>
    <g stroke="#5c3516" stroke-width="4.4" stroke-linecap="round">
      <line x1="-16" y1="8" x2="-22" y2="38"/>
      <line x1="28" y1="10" x2="32" y2="37"/>
      <line x1="-2" y1="14" x2="-4" y2="42"/>
      <line x1="17" y1="14" x2="19" y2="41"/>
    </g>
    <path d="M-18,25 Q7,33 30,25" fill="none" stroke="#854f23" stroke-width="3"/>
    <ellipse cx="9" cy="8" rx="33" ry="15.5" fill="url(#caneSeat)" stroke="#4f2c11" stroke-width="2.6"/>
    <ellipse cx="9" cy="8" rx="24" ry="10.5" fill="none" stroke="#8f5d2b" stroke-width="1.2" stroke-dasharray="3 2.5"/>
    <path d="M-18,12 C-34,-8 -34,-36 -14,-42 C2,-46 10,-24 4,2" fill="none" stroke="url(#chairWood)" stroke-width="7" stroke-linecap="round"/>
    <path d="M-24,-30 C-18,-40 -4,-43 2,-34" fill="none" stroke="#f6cea0" stroke-width="1.5" opacity="0.78"/>
    <g stroke="url(#chairWood)" stroke-width="3" stroke-linecap="round">
      <line x1="-24" y1="-26" x2="-12" y2="8"/>
      <line x1="-15" y1="-36" x2="-4" y2="6"/>
      <line x1="-5" y1="-37" x2="2" y2="3"/>
    </g>
  </g>

  <!-- THE EGYPTIAN CAFE TABLE (Center) -->
  <g transform="translate(300,106)">
    <!-- Table legs peeking underneath -->
    <g stroke="#3d200b" stroke-width="6.5" stroke-linecap="round">
      <line x1="-88" y1="26" x2="-96" y2="54"/>
      <line x1="88" y1="26" x2="96" y2="54"/>
    </g>
    <ellipse cx="0" cy="13" rx="120" ry="55" fill="#0b0502" opacity="0.68"/>
    <rect x="-118" y="-5" width="236" height="14" rx="10" fill="#3b200b"/>
    <!-- Carved Walnut Rim -->
    <ellipse cx="0" cy="0" rx="120" ry="54" fill="url(#woodRim)" stroke="#e0ac70" stroke-width="2"/>
    <ellipse cx="0" cy="0" rx="111" ry="48" fill="none" stroke="#3b1f0b" stroke-width="2"/>
    <!-- Brass corner studs -->
    <g fill="#f5ce7e" opacity="0.88">
      <circle cx="-106" cy="-15" r="2.4"/><circle cx="106" cy="-15" r="2.4"/>
      <circle cx="-106" cy="15" r="2.4"/><circle cx="106" cy="15" r="2.4"/>
      <circle cx="-52" cy="-44" r="2.4"/><circle cx="52" cy="-44" r="2.4"/>
      <circle cx="-52" cy="44" r="2.4"/><circle cx="52" cy="44" r="2.4"/>
    </g>
    <!-- Green Baize Felt Surface -->
    <ellipse cx="0" cy="0" rx="102" ry="44" fill="url(#baize)" stroke="#0e291b" stroke-width="2"/>
    <ellipse cx="0" cy="0" rx="92" ry="38" fill="none" stroke="#d9b86c" stroke-width="1" stroke-dasharray="4 3" opacity="0.45"/>

    <!-- Fanned Player Card Hands at Table Edges -->
    <g fill="#c23b3b" stroke="#f7ebd2" stroke-width="1">
      <rect x="-14" y="-39" width="10" height="14" rx="2" transform="rotate(-14,-9,-32)"/>
      <rect x="-5" y="-40" width="10" height="14" rx="2"/>
      <rect x="4" y="-39" width="10" height="14" rx="2" transform="rotate(14,9,-32)"/>
      <rect x="-89" y="-11" width="10" height="14" rx="2" transform="rotate(76,-84,-4)"/>
      <rect x="-90" y="-3" width="10" height="14" rx="2" transform="rotate(92,-84,4)"/>
      <rect x="79" y="-11" width="10" height="14" rx="2" transform="rotate(-76,84,-4)"/>
      <rect x="80" y="-3" width="10" height="14" rx="2" transform="rotate(-92,84,4)"/>
    </g>

    <!-- Center 4-Card Estimation Trick -->
    <g transform="translate(-21,-5) rotate(-26)">
      <rect x="-13" y="-19" width="26" height="36" rx="3.2" fill="#faf2e1" stroke="#c7b699" stroke-width="1"/>
      <text x="0" y="6" text-anchor="middle" font-size="16" font-family="Georgia,serif" fill="#14181c" font-weight="bold">♣</text>
    </g>
    <g transform="translate(19,-7) rotate(24)">
      <rect x="-13" y="-19" width="26" height="36" rx="3.2" fill="#faf2e1" stroke="#c7b699" stroke-width="1"/>
      <text x="0" y="6" text-anchor="middle" font-size="16" font-family="Georgia,serif" fill="#d63643" font-weight="bold">♦</text>
    </g>
    <g transform="translate(10,5) rotate(10)">
      <rect x="-14" y="-20" width="28" height="38" rx="3.2" fill="#fff8eb" stroke="#cbb898" stroke-width="1"/>
      <text x="-8" y="-9" font-size="7.5" font-family="Arial" font-weight="bold" fill="#d63643">K</text>
      <text x="1" y="7" text-anchor="middle" font-size="17" font-family="Georgia,serif" fill="#d63643">♥</text>
    </g>
    <g transform="translate(-7,4) rotate(-11)">
      <rect x="-14" y="-20" width="28" height="38" rx="3.2" fill="#fffdf7" stroke="#d4c09e" stroke-width="1.2"/>
      <text x="-8" y="-9" font-size="8" font-family="Arial" font-weight="bold" fill="#11161a">A</text>
      <text x="0" y="7" text-anchor="middle" font-size="18" font-family="Georgia,serif" fill="#11161a">♠</text>
    </g>

    <!-- Score Sheet (ورقة البولة) & Pen -->
    <g transform="translate(-58,20) rotate(-15)">
      <rect x="-13" y="-9" width="24" height="18" rx="2" fill="#f5ecd8" stroke="#bfb093" stroke-width="1"/>
      <line x1="-9" y1="-4" x2="7" y2="-4" stroke="#8a7e68" stroke-width="1"/>
      <line x1="-9" y1="1" x2="7" y2="1" stroke="#8a7e68" stroke-width="1"/>
      <line x1="-2" y1="-8" x2="-2" y2="8" stroke="#8a7e68" stroke-width="0.9"/>
      <line x1="11" y1="-10" x2="16" y2="8" stroke="#e6b85c" stroke-width="2.2" stroke-linecap="round"/>
    </g>

    <!-- Egyptian Glass of Shai (كوباية شاي على الصينية) -->
    <g transform="translate(64,17)">
      <ellipse cx="0" cy="6.5" rx="13" ry="6" fill="#d9ad5b" stroke="#8f6822" stroke-width="1.2"/>
      <path d="M-5.5,-8.5 L5.5,-8.5 L4.2,5.5 C3.8,7.5 -3.8,7.5 -4.2,5.5 Z" fill="#b8251e" stroke="#f7e8d0" stroke-width="1.2"/>
      <ellipse cx="0" cy="-8.5" rx="5.5" ry="2" fill="#f5dcc4" stroke="#ffffff" stroke-width="0.8"/>
      <ellipse cx="2" cy="-8.5" rx="2.3" ry="1.2" fill="#47b868"/>
      <path d="M-2,-13 Q-5,-18 -1,-22 M3,-12 Q6,-17 2,-21" fill="none" stroke="#fff3db" stroke-width="1.2" stroke-linecap="round" opacity="0.68"/>
    </g>
  </g>

  <!-- 4. SOUTH CHAIR (Foreground Chair facing into the table) -->
  <g transform="translate(300,184)">
    <ellipse cx="0" cy="-9" rx="36" ry="12" fill="url(#caneSeat)" stroke="#4f2c11" stroke-width="2.5"/>
    <path d="M-42,17 L-35,-9 C-32,-22 32,-22 35,-9 L42,17" fill="none" stroke="#170a03" stroke-width="10" stroke-linecap="round" opacity="0.52"/>
    <path d="M-40,16 L-34,-9 C-31,-21 31,-21 34,-9 L40,16" fill="none" stroke="url(#chairWood)" stroke-width="7.2" stroke-linecap="round"/>
    <path d="M-31,-11 C-17,-20 17,-20 31,-11" fill="none" stroke="#f6cea0" stroke-width="1.7" opacity="0.8"/>
    <g stroke="url(#chairWood)" stroke-width="3.2" stroke-linecap="round">
      <line x1="-20" y1="-15" x2="-22" y2="16"/>
      <line x1="-7" y1="-18" x2="-8" y2="16"/>
      <line x1="7" y1="-18" x2="8" y2="16"/>
      <line x1="20" y1="-15" x2="22" y2="16"/>
    </g>
  </g>
</svg>`,
  online: `<svg class="menu-svg" width="600" height="236" viewBox="0 0 600 236" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="netGlow" cx="50%" cy="45%" r="54%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#1d4ed8" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="holoFelt" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0e4a66"/>
      <stop offset="100%" stop-color="#082438"/>
    </linearGradient>
    <linearGradient id="phoneBody" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e3a5f"/>
      <stop offset="100%" stop-color="#0b1829"/>
    </linearGradient>
  </defs>

  <ellipse cx="300" cy="104" rx="255" ry="110" fill="url(#netGlow)"/>

  <!-- Stylized Cyber Globe Latitude/Longitude Grid in Center Background -->
  <g transform="translate(300,102)" stroke="#38bdf8" fill="none" opacity="0.22">
    <circle cx="0" cy="0" r="82" stroke-width="1.4"/>
    <ellipse cx="0" cy="0" rx="48" ry="82" stroke-width="1.1"/>
    <ellipse cx="0" cy="0" rx="82" ry="30" stroke-width="1.1"/>
    <line x1="-82" y1="0" x2="82" y2="0" stroke-width="1"/>
    <line x1="0" y1="-82" x2="0" y2="82" stroke-width="1"/>
  </g>

  <!-- Live Broadcast Signal Waves at Top Center -->
  <g transform="translate(300,32)" fill="none" stroke="#7dd3fc" stroke-linecap="round">
    <circle cx="0" cy="6" r="3.2" fill="#38bdf8" stroke="none"/>
    <path d="M-12,0 A16,16 0 0,1 12,0" stroke-width="2.2" opacity="0.9"/>
    <path d="M-22,-7 A28,28 0 0,1 22,-7" stroke-width="1.9" opacity="0.6"/>
    <path d="M-32,-14 A40,40 0 0,1 32,-14" stroke-width="1.5" opacity="0.35"/>
  </g>

  <!-- 4 Curved Glowing Data Beams Connecting the 4 Remote Phones to the Virtual Table -->
  <g fill="none" stroke-linecap="round">
    <path d="M118,56 Q205,40 245,84" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="5 4" opacity="0.8"/>
    <path d="M482,56 Q395,40 355,84" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="5 4" opacity="0.8"/>
    <path d="M118,158 Q200,174 242,132" stroke="#f5cf70" stroke-width="2.4" stroke-dasharray="5 4" opacity="0.8"/>
    <path d="M482,158 Q400,174 358,132" stroke="#f5cf70" stroke-width="2.4" stroke-dasharray="5 4" opacity="0.8"/>
  </g>
  <!-- Traveling Signal Pulses -->
  <g fill="#bae6fd">
    <circle cx="182" cy="56" r="3.5"/><circle cx="418" cy="56" r="3.5"/>
    <circle cx="180" cy="158" r="3.5" fill="#fde68a"/><circle cx="420" cy="158" r="3.5" fill="#fde68a"/>
  </g>

  <!-- CENTRAL HOLOGRAPHIC ESTIMATION TABLE -->
  <g transform="translate(300,114)">
    <ellipse cx="0" cy="12" rx="96" ry="42" fill="#030b14" opacity="0.6"/>
    <ellipse cx="0" cy="4" rx="92" ry="38" fill="url(#holoFelt)" stroke="#38bdf8" stroke-width="2.6"/>
    <ellipse cx="0" cy="4" rx="80" ry="31" fill="none" stroke="#bae6fd" stroke-width="1.1" stroke-dasharray="6 4" opacity="0.65"/>

    <!-- Floating Illuminated Playing Cards Rising from the Virtual Table -->
    <!-- K of Diamonds (Right) -->
    <g transform="translate(26,-16) rotate(19)">
      <rect x="-17" y="-25" width="34" height="48" rx="4" fill="#fff9ed" stroke="#7dd3fc" stroke-width="1.4"/>
      <text x="-10" y="-12" font-size="9" font-family="Arial" font-weight="bold" fill="#e11d48">K</text>
      <text x="1" y="9" text-anchor="middle" font-size="21" font-family="Georgia,serif" fill="#e11d48">♦</text>
    </g>
    <!-- A of Hearts (Left) -->
    <g transform="translate(-26,-16) rotate(-19)">
      <rect x="-17" y="-25" width="34" height="48" rx="4" fill="#fff9ed" stroke="#7dd3fc" stroke-width="1.4"/>
      <text x="-10" y="-12" font-size="9" font-family="Arial" font-weight="bold" fill="#e11d48">A</text>
      <text x="1" y="9" text-anchor="middle" font-size="21" font-family="Georgia,serif" fill="#e11d48">♥</text>
    </g>
    <!-- Hero Ace of Spades (Center Front) -->
    <g transform="translate(0,-22)">
      <rect x="-19" y="-28" width="38" height="53" rx="4.5" fill="#ffffff" stroke="#f5cf70" stroke-width="2"/>
      <text x="-12" y="-14" font-size="9.5" font-family="Arial" font-weight="bold" fill="#0f172a">A</text>
      <text x="0" y="9" text-anchor="middle" font-size="24" font-family="Georgia,serif" fill="#0f172a">♠</text>
    </g>

    <!-- Floating Estimation Call Badges -->
    <g transform="translate(-66,-26)">
      <rect x="-26" y="-10" width="52" height="19" rx="9.5" fill="#0f2e24" stroke="#4ade80" stroke-width="1.5"/>
      <text x="0" y="3" text-anchor="middle" font-size="9.5" font-family="Arial,sans-serif" font-weight="bold" fill="#bbf7d0">MAIN 7♠</text>
    </g>
    <g transform="translate(68,-26)">
      <rect x="-24" y="-10" width="48" height="19" rx="9.5" fill="#2b1640" stroke="#c084fc" stroke-width="1.5"/>
      <text x="0" y="3" text-anchor="middle" font-size="9.5" font-family="Arial,sans-serif" font-weight="bold" fill="#e9d5ff">DASH</text>
    </g>
  </g>

  <!-- 4 REMOTE PLAYER SMARTPHONES (NW, NE, SW, SE) -->
  <!-- NW Phone -->
  <g transform="translate(96,56) rotate(-10)">
    <rect x="-24" y="-32" width="48" height="64" rx="8" fill="url(#phoneBody)" stroke="#7dd3fc" stroke-width="2"/>
    <rect x="-19" y="-24" width="38" height="48" rx="4" fill="#071320"/>
    <circle cx="13" cy="-28" r="2.5" fill="#4ade80"/>
    <rect x="-12" y="-10" width="12" height="18" rx="2" fill="#fff8eb" transform="rotate(-12,-6,-1)"/>
    <rect x="-3" y="-11" width="12" height="18" rx="2" fill="#bae6fd" transform="rotate(8,3,-2)"/>
  </g>
  <!-- NE Phone -->
  <g transform="translate(504,56) rotate(10)">
    <rect x="-24" y="-32" width="48" height="64" rx="8" fill="url(#phoneBody)" stroke="#7dd3fc" stroke-width="2"/>
    <rect x="-19" y="-24" width="38" height="48" rx="4" fill="#071320"/>
    <circle cx="-13" cy="-28" r="2.5" fill="#4ade80"/>
    <rect x="-10" y="-11" width="12" height="18" rx="2" fill="#fde68a" transform="rotate(-8,-4,-2)"/>
    <rect x="0" y="-10" width="12" height="18" rx="2" fill="#fff8eb" transform="rotate(12,6,-1)"/>
  </g>
  <!-- SW Phone -->
  <g transform="translate(96,154) rotate(8)">
    <rect x="-24" y="-30" width="48" height="60" rx="8" fill="url(#phoneBody)" stroke="#f5cf70" stroke-width="2"/>
    <rect x="-19" y="-22" width="38" height="44" rx="4" fill="#071320"/>
    <circle cx="13" cy="-26" r="2.5" fill="#4ade80"/>
    <rect x="-11" y="-9" width="12" height="17" rx="2" fill="#fecdd3" transform="rotate(-10,-5,0)"/>
    <rect x="-1" y="-9" width="12" height="17" rx="2" fill="#fff8eb" transform="rotate(10,5,0)"/>
  </g>
  <!-- SE Phone -->
  <g transform="translate(504,154) rotate(-8)">
    <rect x="-24" y="-30" width="48" height="60" rx="8" fill="url(#phoneBody)" stroke="#f5cf70" stroke-width="2"/>
    <rect x="-19" y="-22" width="38" height="44" rx="4" fill="#071320"/>
    <circle cx="-13" cy="-26" r="2.5" fill="#4ade80"/>
    <rect x="-11" y="-9" width="12" height="17" rx="2" fill="#fff8eb" transform="rotate(-10,-5,0)"/>
    <rect x="-1" y="-9" width="12" height="17" rx="2" fill="#bbf7d0" transform="rotate(10,5,0)"/>
  </g>
</svg>`,
  analytics: `<svg class="menu-svg" width="260" height="220" viewBox="0 0 260 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="stGlow" cx="50%" cy="46%" r="54%">
      <stop offset="0%" stop-color="#45d996" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bar1" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#1e5b7a"/></linearGradient>
    <linearGradient id="bar2" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#4ade80"/><stop offset="100%" stop-color="#166534"/></linearGradient>
    <linearGradient id="bar3" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#881337"/></linearGradient>
    <linearGradient id="bar4" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#ffe380"/><stop offset="100%" stop-color="#b47814"/></linearGradient>
  </defs>

  <circle cx="130" cy="104" r="102" fill="url(#stGlow)"/>

  <!-- Fanned Playing Cards Backdrop -->
  <g transform="translate(88,82) rotate(-18)">
    <rect x="-28" y="-40" width="56" height="78" rx="6" fill="#faf1df" stroke="#cbb894" stroke-width="1.5"/>
    <text x="-18" y="-22" font-size="12" font-family="Arial" font-weight="bold" fill="#111827">A</text>
    <text x="0" y="10" text-anchor="middle" font-size="28" font-family="Georgia,serif" fill="#111827">♠</text>
  </g>
  <g transform="translate(152,78) rotate(14)">
    <rect x="-28" y="-40" width="56" height="78" rx="6" fill="#fff8eb" stroke="#d4c19c" stroke-width="1.5"/>
    <text x="-18" y="-22" font-size="12" font-family="Arial" font-weight="bold" fill="#e11d48">K</text>
    <text x="0" y="10" text-anchor="middle" font-size="28" font-family="Georgia,serif" fill="#e11d48">♥</text>
  </g>

  <!-- Subtle Grid Baseline & Bars -->
  <g transform="translate(0,6)">
    <rect x="48" y="128" width="28" height="40" rx="5" fill="url(#bar1)" stroke="#bae6fd" stroke-width="1.2"/>
    <rect x="88" y="106" width="28" height="62" rx="5" fill="url(#bar2)" stroke="#bbf7d0" stroke-width="1.2"/>
    <rect x="128" y="116" width="28" height="52" rx="5" fill="url(#bar3)" stroke="#fecdd3" stroke-width="1.2"/>
    <rect x="168" y="76" width="30" height="92" rx="5" fill="url(#bar4)" stroke="#fef08a" stroke-width="1.5"/>
    <line x1="36" y1="169" x2="216" y2="169" stroke="#86efac" stroke-width="2" stroke-linecap="round" opacity="0.6"/>

    <!-- Glowing Rising Trend Curve + Nodes -->
    <path d="M62,120 Q82,96 102,98 T142,104 T183,64" fill="none" stroke="#fff7cc" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="62" cy="120" r="4.5" fill="#0b1f17" stroke="#7dd3fc" stroke-width="2.5"/>
    <circle cx="102" cy="98" r="4.5" fill="#0b1f17" stroke="#4ade80" stroke-width="2.5"/>
    <circle cx="142" cy="104" r="4.5" fill="#0b1f17" stroke="#fb7185" stroke-width="2.5"/>
    <circle cx="183" cy="64" r="5.5" fill="#0b1f17" stroke="#ffe380" stroke-width="2.8"/>

    <!-- Golden King Crown Above Peak Bar -->
    <path d="M168,51 L173,37 L183,45 L193,37 L198,51 Z" fill="#ffd86b" stroke="#fff7cc" stroke-width="1.3" stroke-linejoin="round"/>
  </g>

  <!-- Mini Win-Rate Ring Gauge with Diamond/Club accent -->
  <g transform="translate(52,52)">
    <circle cx="0" cy="0" r="20" fill="#0b2119" stroke="#285e48" stroke-width="3.5"/>
    <path d="M0,-20 A20,20 0 1,1 -17.3,10" fill="none" stroke="#4ade80" stroke-width="3.8" stroke-linecap="round"/>
    <text x="0" y="5" text-anchor="middle" font-size="13" font-family="Georgia,serif" fill="#ffd86b">♦</text>
  </g>
</svg>`,
  settings: `<svg class="menu-svg" width="260" height="220" viewBox="0 0 260 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="geGlow" cx="50%" cy="46%" r="54%">
      <stop offset="0%" stop-color="#e8b86d" stop-opacity="0.28"/>
      <stop offset="60%" stop-color="#a855f7" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="brassGear" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffe699"/>
      <stop offset="45%" stop-color="#d99b38"/>
      <stop offset="100%" stop-color="#7c4d12"/>
    </linearGradient>
    <linearGradient id="silverGear" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#e0f2fe"/>
      <stop offset="55%" stop-color="#6495b8"/>
      <stop offset="100%" stop-color="#29445c"/>
    </linearGradient>
    <linearGradient id="copperGear" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fecdd3"/>
      <stop offset="50%" stop-color="#e06d53"/>
      <stop offset="100%" stop-color="#6e2518"/>
    </linearGradient>
  </defs>

  <circle cx="130" cy="104" r="102" fill="url(#geGlow)"/>
  <line x1="171.0" y1="48.3" x2="174.4" y2="43.4" stroke="#e8c87a" stroke-width="1.5" opacity="0.45"/><line x1="184.1" y1="60.3" x2="188.7" y2="56.4" stroke="#e8c87a" stroke-width="1.5" opacity="0.45"/><line x1="193.6" y1="75.3" x2="199.1" y2="72.7" stroke="#e8c87a" stroke-width="1.5" opacity="0.45"/><line x1="199.0" y1="92.2" x2="204.9" y2="91.2" stroke="#e8c87a" stroke-width="1.5" opacity="0.45"/><line x1="199.7" y1="109.9" x2="205.7" y2="110.4" stroke="#e8c87a" stroke-width="1.5" opacity="0.45"/><line x1="195.9" y1="127.3" x2="201.5" y2="129.3" stroke="#e8c87a" stroke-width="1.5" opacity="0.45"/><line x1="187.7" y1="143.0" x2="192.6" y2="146.4" stroke="#e8c87a" stroke-width="1.5" opacity="0.45"/><line x1="175.7" y1="156.1" x2="179.6" y2="160.7" stroke="#e8c87a" stroke-width="1.5" opacity="0.45"/>

  <!-- Top-Left Meshing Silver-Cyan Gear -->
  <path d="M91.2,66.8L90.1,69.2L94.7,75.1L90.7,79.7L84.2,76.1L80.8,78.3L78.8,79.2L76.2,80.1L75.4,87.5L69.3,88.0L67.3,80.8L63.2,80.0L61.2,79.2L58.8,78.1L52.9,82.7L48.3,78.7L51.9,72.2L49.7,68.8L48.8,66.8L47.9,64.2L40.5,63.4L40.0,57.3L47.2,55.3L48.0,51.2L48.8,49.2L49.9,46.8L45.3,40.9L49.3,36.3L55.8,39.9L59.2,37.7L61.2,36.8L63.8,35.9L64.6,28.5L70.7,28.0L72.7,35.2L76.8,36.0L78.8,36.8L81.2,37.9L87.1,33.3L91.7,37.3L88.1,43.8L90.3,47.2L91.2,49.2L92.1,51.8L99.5,52.6L100.0,58.7L92.8,60.7L92.0,64.8Z M80.0,58.0A10.0,10.0 0 1,0 60.0,58.0A10.0,10.0 0 1,0 80.0,58.0Z" fill="url(#silverGear)" fill-rule="evenodd" stroke="#bae6fd" stroke-width="1.1"/>
  <circle cx="70" cy="58" r="15" fill="none" stroke="#1e3347" stroke-width="2"/>

  <!-- Bottom-Right Meshing Copper-Rose Gear -->
  <path d="M213.1,150.1L212.5,152.3L217.7,156.6L215.1,161.2L208.7,158.9L206.1,161.3L204.6,162.4L202.6,163.5L203.3,170.3L198.1,171.7L195.3,165.5L191.8,165.4L189.9,165.1L187.7,164.5L183.4,169.7L178.8,167.1L181.1,160.7L178.7,158.1L177.6,156.6L176.5,154.6L169.7,155.3L168.3,150.1L174.5,147.3L174.6,143.8L174.9,141.9L175.5,139.7L170.3,135.4L172.9,130.8L179.3,133.1L181.9,130.7L183.4,129.6L185.4,128.5L184.7,121.7L189.9,120.3L192.7,126.5L196.2,126.6L198.1,126.9L200.3,127.5L204.6,122.3L209.2,124.9L206.9,131.3L209.3,133.9L210.4,135.4L211.5,137.4L218.3,136.7L219.7,141.9L213.5,144.7L213.4,148.2Z M203.0,146.0A9.0,9.0 0 1,0 185.0,146.0A9.0,9.0 0 1,0 203.0,146.0Z" fill="url(#copperGear)" fill-rule="evenodd" stroke="#fecdd3" stroke-width="1.1"/>
  <circle cx="194" cy="146" r="13" fill="none" stroke="#451610" stroke-width="2"/>

  <!-- Main Center Machined Brass Gear -->
  <circle cx="132" cy="109" r="56" fill="#09050e" opacity="0.5"/>
  <path d="M178.0,104.0L177.9,107.6L189.4,112.2L187.8,119.9L175.4,119.4L173.2,124.5L171.8,127.0L169.9,130.1L177.6,139.8L172.4,145.7L161.9,139.0L157.5,142.3L155.0,143.8L151.8,145.5L153.6,157.8L146.1,160.3L140.4,149.2L134.9,149.9L132.0,150.0L128.4,149.9L123.8,161.4L116.1,159.8L116.6,147.4L111.5,145.2L109.0,143.8L105.9,141.9L96.2,149.6L90.3,144.4L97.0,133.9L93.7,129.5L92.2,127.0L90.5,123.8L78.2,125.6L75.7,118.1L86.8,112.4L86.1,106.9L86.0,104.0L86.1,100.4L74.6,95.8L76.2,88.1L88.6,88.6L90.8,83.5L92.2,81.0L94.1,77.9L86.4,68.2L91.6,62.3L102.1,69.0L106.5,65.7L109.0,64.2L112.2,62.5L110.4,50.2L117.9,47.7L123.6,58.8L129.1,58.1L132.0,58.0L135.6,58.1L140.2,46.6L147.9,48.2L147.4,60.6L152.5,62.8L155.0,64.2L158.1,66.1L167.8,58.4L173.7,63.6L167.0,74.1L170.3,78.5L171.8,81.0L173.5,84.2L185.8,82.4L188.3,89.9L177.2,95.6L177.9,101.1Z M159.0,104.0A27.0,27.0 0 1,0 105.0,104.0A27.0,27.0 0 1,0 159.0,104.0Z" fill="url(#brassGear)" fill-rule="evenodd" stroke="#fff0b8" stroke-width="1.4"/>
  <circle cx="132" cy="104" r="42" fill="none" stroke="#5e380b" stroke-width="2.2"/>
  <circle cx="168.0" cy="104.0" r="2.6" fill="#2a1d10" stroke="#ffd98a" stroke-width="1"/><circle cx="150.0" cy="135.2" r="2.6" fill="#2a1d10" stroke="#ffd98a" stroke-width="1"/><circle cx="114.0" cy="135.2" r="2.6" fill="#2a1d10" stroke="#ffd98a" stroke-width="1"/><circle cx="96.0" cy="104.0" r="2.6" fill="#2a1d10" stroke="#ffd98a" stroke-width="1"/><circle cx="114.0" cy="72.8" r="2.6" fill="#2a1d10" stroke="#ffd98a" stroke-width="1"/><circle cx="150.0" cy="72.8" r="2.6" fill="#2a1d10" stroke="#ffd98a" stroke-width="1"/>

  <!-- Center Obsidian Medallion with Golden Spade Emblem -->
  <circle cx="132" cy="104" r="26" fill="#181021" stroke="#ffd98a" stroke-width="2.4"/>
  <circle cx="132" cy="104" r="21" fill="none" stroke="#a855f7" stroke-width="1" opacity="0.65"/>
  <text x="132" y="114" text-anchor="middle" font-size="29" font-family="Georgia,serif" fill="#ffe082">♠</text>

  <!-- Theme Palette Jewels Pill at Bottom-Left -->
  <g transform="translate(64,154)">
    <rect x="-26" y="-11" width="52" height="22" rx="11" fill="#191124" stroke="#8b5cf6" stroke-width="1.4"/>
    <circle cx="-13" cy="0" r="5" fill="#7dd3fc"/>
    <circle cx="0" cy="0" r="5" fill="#f5cf70"/>
    <circle cx="13" cy="0" r="5" fill="#f43f5e"/>
  </g>
</svg>`
});

export function menuArt(kind) {
  return artworks[kind] || '';
}
