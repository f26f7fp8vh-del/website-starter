/**
 * TVFH 3 – Effekte
 * Intro-Zoom, bewegte Schrift, Scroll-Story und Damals/Heute-Regler.
 * Alles optional: ohne JavaScript bleiben die Inhalte normal lesbar.
 */
( function () {
	const reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	const root = document.documentElement;
	const clamp = ( v, a = 0, b = 1 ) => Math.min( b, Math.max( a, v ) );
	const easeInOut = ( t ) => ( t < 0.5 ? 4 * t * t * t : 1 - Math.pow( -2 * t + 2, 3 ) / 2 );
	const easeIn = ( t ) => t * t;

	/* ---------- Kopfzeilenhöhe als CSS-Variable ---------- */
	const header = document.querySelector( '.tvfh-header' );
	function measureHeader() {
		if ( header ) root.style.setProperty( '--tvfh-head-h', header.offsetHeight + 'px' );
	}
	measureHeader();
	if ( header && 'ResizeObserver' in window ) new ResizeObserver( measureHeader ).observe( header );

	/* ---------- Scroll-Schleife (eine für alle Effekte) ---------- */
	const tasks = [];
	let ticking = false;
	function run() {
		ticking = false;
		const vh = window.innerHeight;
		tasks.forEach( ( fn ) => fn( vh ) );
	}
	function request() {
		if ( ! ticking ) {
			ticking = true;
			requestAnimationFrame( run );
		}
	}
	window.addEventListener( 'scroll', request, { passive: true } );
	window.addEventListener( 'resize', request );

	/* ---------- Intro: Gebäude → Schriftzug → Zoom in die Halle ---------- */
	const intro = document.querySelector( '.tvfh-intro' );
	if ( intro ) {
		const stage = intro.querySelector( '.tvfh-intro__stage' );
		const video = intro.querySelector( '.tvfh-intro__inside video' );
		const body = document.body;
		requestAnimationFrame( () => setTimeout( () => intro.classList.add( 'is-loaded' ), 80 ) );
		let scrollTimer = 0;

		if ( reduce ) {
			body.classList.add( 'tvfh-intro-on' );
			tasks.push( () => body.classList.toggle( 'tvfh-intro-on', intro.getBoundingClientRect().top > -40 ) );
		} else {
			tasks.push( () => {
				const r = intro.getBoundingClientRect();
				const travel = intro.offsetHeight - stage.offsetHeight;
				const top = parseFloat( getComputedStyle( stage ).top ) || 0;
				const p = travel > 0 ? clamp( ( top - r.top ) / travel ) : 0;
				const zoom = easeInOut( clamp( p / 0.66 ) );
				const reveal = easeIn( clamp( ( p - 0.3 ) / 0.4 ) );
				const inner = clamp( ( p - 0.62 ) / 0.24 );
				intro.style.setProperty( '--zoom', zoom.toFixed( 4 ) );
				intro.style.setProperty( '--title', clamp( p / 0.3 ).toFixed( 4 ) );
				intro.style.setProperty( '--reveal', reveal.toFixed( 4 ) );
				intro.style.setProperty( '--inner', inner.toFixed( 4 ) );
				intro.classList.toggle( 'is-inside', inner > 0.5 );
				// Kopfzeile transparent, solange das Intro den Kopf bedeckt
				body.classList.toggle( 'tvfh-intro-on', r.bottom > top + ( header ? header.offsetHeight : 0 ) + 2 );
				if ( video ) {
					if ( reveal > 0 && video.paused ) video.play().catch( () => {} );
					if ( reveal === 0 && ! video.paused ) video.pause();
				}
				// Während des Scrollens keine Einlauf-Übergänge auf dem Schriftzug
				if ( p > 0 ) {
					intro.classList.add( 'is-scrolling' );
					clearTimeout( scrollTimer );
					scrollTimer = setTimeout( () => intro.classList.remove( 'is-scrolling' ), 1400 );
				}
			} );
		}
	}

	/* ---------- Bewegte Schrift ---------- */
	document.querySelectorAll( '.is-style-kinetic' ).forEach( ( el ) => {
		const words = el.textContent.trim().split( /\s+/ );
		el.setAttribute( 'aria-label', el.textContent.trim() );
		el.textContent = '';
		words.forEach( ( w, i ) => {
			const s = document.createElement( 'span' );
			s.className = 'tvfh-k';
			s.setAttribute( 'aria-hidden', 'true' );
			s.textContent = w;
			el.append( s );
			if ( i < words.length - 1 ) el.append( ' ' );
		} );
		if ( reduce ) return;
		const spans = [ ...el.querySelectorAll( '.tvfh-k' ) ];
		tasks.push( ( vh ) => {
			const box = el.getBoundingClientRect();
			if ( box.bottom < -vh * 0.2 || box.top > vh * 1.2 ) return;
			spans.forEach( ( s ) => {
				const r = s.getBoundingClientRect();
				const c = r.top + r.height / 2;
				// 1 in der oberen Bildschirmhälfte, 0 ganz unten
				const t = clamp( ( vh * 0.92 - c ) / ( vh * 0.42 ) );
				s.style.setProperty( '--t', ( t * t * ( 3 - 2 * t ) ).toFixed( 3 ) );
			} );
		} );
	} );

	/* ---------- Scroll-Story ---------- */
	document.querySelectorAll( '.tvfh-story' ).forEach( ( story ) => {
		const figs = [ ...story.querySelectorAll( '.tvfh-story__media > figure' ) ];
		const steps = [ ...story.querySelectorAll( '.tvfh-story__step' ) ];
		if ( ! steps.length ) return;
		const set = ( i ) => {
			steps.forEach( ( s, k ) => s.classList.toggle( 'is-active', k === i ) );
			figs.forEach( ( f, k ) => f.classList.toggle( 'is-active', k === Math.min( i, figs.length - 1 ) ) );
		};
		set( 0 );
		tasks.push( ( vh ) => {
			const line = vh * ( window.innerWidth < 782 ? 0.8 : 0.55 );
			let best = 0;
			steps.forEach( ( s, k ) => {
				if ( s.getBoundingClientRect().top < line ) best = k;
			} );
			set( best );
		} );
	} );

	/* ---------- Damals / heute ---------- */
	document.querySelectorAll( '.tvfh-compare' ).forEach( ( box ) => {
		if ( box.querySelectorAll( ':scope > figure' ).length < 2 ) return;
		const range = document.createElement( 'input' );
		range.type = 'range';
		range.min = 0;
		range.max = 100;
		range.value = 50;
		range.className = 'tvfh-compare__range';
		range.setAttribute( 'aria-label', 'Damals und heute vergleichen' );
		const handle = document.createElement( 'div' );
		handle.className = 'tvfh-compare__handle';
		const before = document.createElement( 'span' );
		before.className = 'tvfh-compare__label is-before';
		before.textContent = 'Damals';
		const after = document.createElement( 'span' );
		after.className = 'tvfh-compare__label is-after';
		after.textContent = 'Heute';
		box.append( handle, before, after, range );
		const setPos = ( v ) => box.style.setProperty( '--pos', v + '%' );
		range.addEventListener( 'input', () => setPos( range.value ) );

		// Einmal kurz anstupsen, damit man sieht, dass man ziehen kann
		if ( ! reduce && 'IntersectionObserver' in window ) {
			const io = new IntersectionObserver( ( entries ) => {
				if ( ! entries[ 0 ].isIntersecting ) return;
				io.disconnect();
				const start = performance.now();
				const anim = ( now ) => {
					const t = clamp( ( now - start ) / 1600 );
					if ( range.matches( ':active' ) ) return;
					const v = 50 + Math.sin( t * Math.PI * 2 ) * 14 * ( 1 - t );
					setPos( v );
					range.value = v;
					if ( t < 1 ) requestAnimationFrame( anim );
				};
				requestAnimationFrame( anim );
			}, { threshold: 0.6 } );
			io.observe( box );
		}
	} );

	/* ---------- Karten (Zwei-Klick-Lösung: Google Maps lädt erst nach Zustimmung) ---------- */
	const mapsOk = () => {
		try {
			return localStorage.getItem( 'tvfh-maps' ) === 'ok';
		} catch ( e ) {
			return false;
		}
	};
	const maps = [ ...document.querySelectorAll( '.tvfh-map' ) ];
	function loadMap( box, address ) {
		const frame = document.createElement( 'iframe' );
		frame.src = 'https://maps.google.com/maps?q=' + encodeURIComponent( address ) + '&z=16&hl=de&output=embed';
		frame.title = 'Karte: ' + address;
		frame.loading = 'lazy';
		frame.referrerPolicy = 'no-referrer-when-downgrade';
		box.querySelector( '.tvfh-map__stage' ).replaceChildren( frame );
		box.classList.add( 'is-loaded' );
	}
	maps.forEach( ( box ) => {
		const p = box.querySelector( '.tvfh-map__address' ) || box.querySelector( 'p' );
		const address = ( p ? p.textContent : '' ).trim();
		if ( ! address ) return;
		const q = encodeURIComponent( address );
		const stage = document.createElement( 'div' );
		stage.className = 'tvfh-map__stage';
		const consent = document.createElement( 'div' );
		consent.className = 'tvfh-map__consent';
		const pin = document.createElement( 'span' );
		pin.className = 'tvfh-map__pin';
		pin.setAttribute( 'aria-hidden', 'true' );
		const btn = document.createElement( 'button' );
		btn.type = 'button';
		btn.className = 'wp-element-button tvfh-map__btn';
		btn.textContent = 'Karte anzeigen';
		const note = document.createElement( 'small' );
		note.textContent = 'Dabei wird eine Verbindung zu Google Maps hergestellt.';
		consent.append( pin, btn, note );
		stage.append( consent );
		const links = document.createElement( 'p' );
		links.className = 'tvfh-map__links';
		links.innerHTML = '<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + q + '">Route planen</a><a target="_blank" rel="noopener" href="https://www.openstreetmap.org/search?query=' + q + '">In OpenStreetMap öffnen</a>';
		box.append( stage, links );
		btn.addEventListener( 'click', () => {
			try {
				localStorage.setItem( 'tvfh-maps', 'ok' );
			} catch ( e ) {}
			maps.forEach( ( m ) => m.querySelector( '.tvfh-map__stage' ) && loadMap( m, ( m.querySelector( '.tvfh-map__address' ) || m.querySelector( 'p' ) ).textContent.trim() ) );
		} );
		if ( mapsOk() ) loadMap( box, address );
	} );

	/* ---------- Website einbetten ---------- */
	document.querySelectorAll( '.tvfh-embed' ).forEach( ( box ) => {
		const a = box.querySelector( 'a[href]' );
		if ( ! a ) return;
		let url;
		try {
			url = new URL( a.getAttribute( 'href' ), location.href );
		} catch ( e ) {
			return;
		}
		const shell = document.createElement( 'div' );
		shell.className = 'tvfh-embed__shell';
		const bar = document.createElement( 'div' );
		bar.className = 'tvfh-embed__bar';
		const stage = document.createElement( 'div' );
		stage.className = 'tvfh-embed__stage';
		if ( ! /^https?:$/.test( url.protocol ) || url.origin === location.origin ) {
			bar.innerHTML = '<span></span><span></span><span></span><b>Website des Vereinshauses</b>';
			stage.innerHTML = '<p class="tvfh-embed__empty">Hier erscheint die Website des Vereinshauses, sobald im Editor der Link eingetragen ist.</p>';
			shell.append( bar, stage );
			box.append( shell );
			box.classList.add( 'is-empty' );
			return;
		}
		bar.innerHTML = '<span></span><span></span><span></span>';
		const host = document.createElement( 'b' );
		host.textContent = url.host;
		const open = document.createElement( 'a' );
		open.href = url.href;
		open.target = '_blank';
		open.rel = 'noopener';
		open.textContent = 'In neuem Tab öffnen ↗';
		bar.append( host, open );
		const btn = document.createElement( 'button' );
		btn.type = 'button';
		btn.className = 'wp-element-button';
		btn.textContent = 'Website hier anzeigen';
		const note = document.createElement( 'small' );
		note.textContent = 'Dabei wird eine Verbindung zu ' + url.host + ' hergestellt.';
		const consent = document.createElement( 'div' );
		consent.className = 'tvfh-embed__consent';
		consent.append( btn, note );
		stage.append( consent );
		shell.append( bar, stage );
		box.append( shell );
		btn.addEventListener( 'click', () => {
			const frame = document.createElement( 'iframe' );
			frame.src = url.href;
			frame.title = a.textContent.trim() || url.host;
			frame.loading = 'lazy';
			stage.replaceChildren( frame );
			box.classList.add( 'is-loaded' );
		} );
	} );

	run();
	// Schriften/Bilder verändern Höhen → einmal nachrechnen
	window.addEventListener( 'load', request );
} )();
