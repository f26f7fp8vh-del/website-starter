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

	run();
	// Schriften/Bilder verändern Höhen → einmal nachrechnen
	window.addEventListener( 'load', request );
} )();
