import './MomentoFamiliar.css';

function MomentoFamiliar() {
  return (
    <section className="momento-familiar" aria-labelledby="titulo-momento-familiar">
      <div className="momento-familiar__contenido">
        <div>
          <span className="momento-familiar__kicker">En la mesa</span>
          <h2 id="titulo-momento-familiar">Pollo a la brasa para compartir</h2>
          <p>Una familia se reúne alrededor de una fuente recién servida.</p>
        </div>
      </div>

      <div className="momento-familiar__escena">
        <svg
          className="momento-familiar__ilustracion"
          viewBox="0 0 560 340"
          role="img"
          aria-labelledby="titulo-escena-familiar descripcion-escena-familiar"
        >
          <title id="titulo-escena-familiar">Familia compartiendo pollo a la brasa</title>
          <desc id="descripcion-escena-familiar">Dos adultos y una niña comparten una fuente de pollo en la mesa de un restaurante peruano.</desc>
          <defs>
            <linearGradient id="pared-familiar" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#f6e9d6" />
              <stop offset="100%" stopColor="#ead3b7" />
            </linearGradient>
            <linearGradient id="mesa-familiar" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#b66f3f" />
              <stop offset="100%" stopColor="#8c4e30" />
            </linearGradient>
          </defs>

          <rect width="560" height="340" rx="13" fill="url(#pared-familiar)" />
          <circle cx="470" cy="70" r="105" fill="#f9f0df" opacity="0.55" />

          <rect x="36" y="41" width="105" height="111" rx="52" fill="#77513d" />
          <rect x="44" y="49" width="89" height="95" rx="44" fill="#d4e2d6" />
          <path d="M88 50v93M45 96h87" stroke="#fff8e9" strokeWidth="5" opacity="0.9" />
          <path d="M25 154h127" stroke="#a77d59" strokeWidth="7" strokeLinecap="round" />
          <path d="M32 157v27m113-27v27" stroke="#a77d59" strokeWidth="5" />

          <path d="M278 0v38" stroke="#78604c" strokeWidth="3" />
          <path d="M255 39h46l-7 31h-32z" fill="#dfad54" />
          <path d="M263 70h30" stroke="#f7da93" strokeWidth="3" opacity="0.9" />
          <path d="M495 183c2-22 12-36 25-40 15 7 19 21 16 40" fill="#537456" />
          <path d="M492 185h50" stroke="#9c6240" strokeWidth="5" strokeLinecap="round" />
          <path d="M505 172c-7-18-4-31 6-42m10 42c12-20 14-32 9-44m-20 44c-16-11-23-21-22-34" fill="none" stroke="#537456" strokeWidth="7" strokeLinecap="round" />

          <ellipse cx="280" cy="219" rx="202" ry="23" fill="#ac7951" opacity="0.18" />

          <g className="familia-persona familia-persona--izquierda">
            <path d="M82 228c1-40 22-61 62-63 40 2 59 23 62 63v31H82z" fill="#d79b31" />
            <path d="M103 182c10 12 26 18 42 18 15 0 28-5 40-16" fill="none" stroke="#f0c666" strokeWidth="5" opacity="0.8" />
            <path d="M112 154v24c8 9 18 13 30 13s23-4 31-13v-24z" fill="#eebd96" />
            <path d="M107 123c0-27 14-44 37-44 24 0 39 18 39 43 0 29-15 48-39 48-22 0-37-20-37-47z" fill="#f0c49d" />
            <path d="M105 123c-5-28 8-53 36-57 25-4 45 13 46 36-10-3-18-10-24-21-9 15-29 23-55 24z" fill="#44332c" />
            <path d="M108 126c-8 15-5 32 2 40l7-17zm72-3c8 12 8 26 1 37l-7-14z" fill="#44332c" />
            <circle cx="126" cy="129" r="2.5" fill="#382b24" />
            <circle cx="156" cy="129" r="2.5" fill="#382b24" />
            <path d="M130 144c7 7 16 7 23 0" fill="none" stroke="#9d5546" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          <g className="familia-persona familia-persona--derecha">
            <path d="M366 229c1-42 21-62 61-64 40 2 61 22 62 64v30H366z" fill="#527865" />
            <path d="M389 182c11 11 24 16 38 16 15 0 28-5 39-15" fill="none" stroke="#83a087" strokeWidth="5" opacity="0.8" />
            <path d="M399 154v25c8 8 17 12 29 12s22-4 30-12v-25z" fill="#dca77f" />
            <path d="M393 123c0-28 14-45 36-45 24 0 39 18 39 44 0 29-15 47-38 47-22 0-37-19-37-46z" fill="#e3b38b" />
            <path d="M390 120c0-31 17-49 42-49 24 0 39 15 41 39-12-1-23-7-32-17-10 10-27 17-50 17z" fill="#332c27" />
            <path d="M399 112c-4 10-5 18-3 25m67-29c5 8 7 17 6 27" fill="none" stroke="#332c27" strokeWidth="9" strokeLinecap="round" />
            <circle cx="412" cy="129" r="2.5" fill="#2f2924" />
            <circle cx="442" cy="129" r="2.5" fill="#2f2924" />
            <path d="M416 144c7 7 16 7 23 0" fill="none" stroke="#965444" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          <g className="familia-persona familia-persona--nina">
            <path d="M223 245c1-39 17-57 54-58 37 1 54 19 56 58v19H223z" fill="#c45c43" />
            <path d="M245 193v19c8 7 17 10 31 10 12 0 21-3 29-10v-19z" fill="#f0be96" />
            <path d="M240 158c0-24 13-39 35-39 22 0 36 15 36 39 0 26-14 42-36 42s-35-17-35-42z" fill="#f2c59f" />
            <path d="M237 158c-3-25 8-49 34-52 22-2 38 11 42 33-14-2-27-9-37-20-7 13-19 21-37 23z" fill="#4c382f" />
            <path d="M240 158c-5 12-4 26 3 35l5-14m58-19c6 10 5 22-1 31l-5-13" fill="#4c382f" />
            <circle cx="259" cy="161" r="2.2" fill="#382b24" />
            <circle cx="284" cy="161" r="2.2" fill="#382b24" />
            <path d="M262 174c5 5 12 5 17 0" fill="none" stroke="#9d5546" strokeWidth="2.2" strokeLinecap="round" />
          </g>

          <path d="M35 226c0-13 10-21 23-21h444c13 0 23 8 23 21v25H35z" fill="#f7f1e5" />
          <path d="M30 230c0-11 13-18 28-18h444c15 0 28 7 28 18s-13 19-28 19H58c-15 0-28-8-28-19z" fill="#e9d8c1" />
          <path d="M32 233c0-10 13-16 26-16h444c14 0 26 6 26 16v21H32z" fill="url(#mesa-familiar)" />
          <path d="M50 252v82m460-82v82" stroke="#8c4e30" strokeWidth="11" strokeLinecap="round" />
          <path d="M38 252h484" stroke="#d7985f" strokeWidth="4" opacity="0.6" />

          <g className="familia-brazo familia-brazo--izquierdo">
            <path d="M178 194c22 6 41 23 66 53" fill="none" stroke="#d79b31" strokeWidth="19" strokeLinecap="round" />
            <path d="M237 239c7 3 11 9 10 15-1 4-6 6-10 3l-9-9c-3-4 3-12 9-9z" fill="#f0c49d" />
            <path d="M242 250l-8 4m10-8-8 3" stroke="#b87962" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          <g className="familia-brazo familia-brazo--derecho">
            <path d="M382 194c-23 7-42 24-65 53" fill="none" stroke="#527865" strokeWidth="19" strokeLinecap="round" />
            <path d="M318 239c-7 3-11 9-10 15 1 4 6 6 10 3l9-9c3-4-3-12-9-9z" fill="#e3b38b" />
            <path d="M313 250l8 4m-10-8 8 3" stroke="#a66f59" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          <g className="familia-brazo familia-brazo--nina">
            <path d="M259 210c-6 12-7 23-1 34" fill="none" stroke="#c45c43" strokeWidth="13" strokeLinecap="round" />
            <path d="M257 242c-2 5-1 10 3 12 3 2 7 0 8-4l-2-9c-2-4-7-3-9 1z" fill="#f2c59f" />
          </g>

          <ellipse cx="280" cy="258" rx="72" ry="27" fill="#fffaf0" />
          <ellipse cx="280" cy="257" rx="61" ry="19" fill="#e3dfd2" />
          <g className="pollo-brasa" transform="rotate(-7 280 256)">
            <ellipse cx="280" cy="257" rx="39" ry="17" fill="#a54d28" />
            <ellipse cx="279" cy="252" rx="34" ry="16" fill="#d58138" />
            <path d="M252 255c8-13 26-18 39-10 9 5 13 13 13 18-13 4-34 2-52-8z" fill="#efb34e" />
            <path d="M251 256c-8-5-15-3-17 2-2 4 2 8 9 10l10 3 7-7zm58 0c8-5 15-3 17 2 2 4-2 8-9 10l-10 3-7-7z" fill="#bb622f" />
            <path d="M263 251c8 5 18 7 30 5m-27-10 4 4m23-4-4 4" fill="none" stroke="#9c4e29" strokeWidth="2.2" strokeLinecap="round" />
          </g>

          <ellipse cx="121" cy="260" rx="35" ry="13" fill="#fff8ec" />
          <ellipse cx="121" cy="258" rx="28" ry="9" fill="#91a867" />
          <circle cx="110" cy="257" r="5" fill="#d55b42" />
          <circle cx="124" cy="260" r="5" fill="#f0ce65" />
          <circle cx="134" cy="256" r="4" fill="#d55b42" />
          <path d="M110 255l5-5m8 11 4-6m6 1 5-5" stroke="#f4ead2" strokeWidth="2" strokeLinecap="round" />

          <ellipse cx="438" cy="260" rx="35" ry="13" fill="#fff8ec" />
          <ellipse cx="438" cy="258" rx="27" ry="9" fill="#e6c16b" />
          <path d="M417 260l8-9 6 10 7-11 8 10 7-8" fill="none" stroke="#ca8a3a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

          <path d="M186 250h17l-3 27h-11z" fill="#c8e1db" opacity="0.82" />
          <path d="M184 250h21" stroke="#fff9e9" strokeWidth="3" />
          <path d="M361 250h17l-3 27h-11z" fill="#c8e1db" opacity="0.82" />
          <path d="M359 250h21" stroke="#fff9e9" strokeWidth="3" />

          <path className="vapor vapor--uno" d="M266 232c-8-8 5-12-1-20" fill="none" stroke="#fffdf5" strokeWidth="3" strokeLinecap="round" />
          <path className="vapor vapor--dos" d="M281 228c-8-8 5-12-1-20" fill="none" stroke="#fffdf5" strokeWidth="3" strokeLinecap="round" />
          <path className="vapor vapor--tres" d="M296 232c-8-8 5-12-1-20" fill="none" stroke="#fffdf5" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    </section>
  );
}

export default MomentoFamiliar;
