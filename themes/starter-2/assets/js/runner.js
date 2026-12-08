/**
 * Starter – Scroll-Läufer
 * Ein Männchen läuft beim Scrollen über einen Fortschrittsbalken und
 * überspringt Hindernisse. Rein dekorativ (aria-hidden), ohne Abhängigkeiten.
 *
 * Markup kommt aus PHP (starter_runner_markup). Hindernisse tragen
 * data-at (Position 0–1) und data-h (Höhe in px).
 */
( function () {
	const root = document.querySelector( '.starter-runner' );
	if ( ! root ) return;

	const reduceMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	const track = root.querySelector( '.starter-runner__track' );
	const fill = root.querySelector( '.starter-runner__fill' );
	const man = root.querySelector( '.starter-runner__man' );
	const parts = {};
	man.querySelectorAll( '[data-part]' ).forEach( ( el ) => ( parts[ el.dataset.part ] = el ) );
	const obstacles = [ ...root.querySelectorAll( '.starter-runner__obstacle' ) ].map( ( el ) => ( {
		el,
		at: parseFloat( el.dataset.at ),
		h: parseFloat( el.dataset.h || '10' ),
	} ) );

	const STRIDE = 34; // px Weg pro Doppelschritt
	const JUMP_W = 32; // halbe Sprungweite in px
	let width = 0;
	let lastX = 0;
	let dir = 1;
	let amp = 0; // Schwung der Gliedmaßen 0..1
	let lastMove = 0;
	let raf = 0;
	let x = 0;

	function measure() {
		width = track.clientWidth;
	}

	function progress() {
		const max = document.documentElement.scrollHeight - window.innerHeight;
		return max > 0 ? Math.min( 1, Math.max( 0, window.scrollY / max ) ) : 0;
	}

	function seg( el, x1, y1, x2, y2 ) {
		el.setAttribute( 'x1', x1.toFixed( 2 ) );
		el.setAttribute( 'y1', y1.toFixed( 2 ) );
		el.setAttribute( 'x2', x2.toFixed( 2 ) );
		el.setAttribute( 'y2', y2.toFixed( 2 ) );
	}

	// Glied aus zwei Segmenten: Ursprung, Winkel oben, Winkel unten (Radiant, 0 = senkrecht nach unten)
	function limb( upper, lower, ox, oy, a1, a2, l1, l2 ) {
		const kx = ox + Math.sin( a1 ) * l1;
		const ky = oy + Math.cos( a1 ) * l1;
		const fx = kx + Math.sin( a2 ) * l2;
		const fy = ky + Math.cos( a2 ) * l2;
		seg( upper, ox, oy, kx, ky );
		seg( lower, kx, ky, fx, fy );
	}

	function pose( p ) {
		const phase = ( x / STRIDE ) * Math.PI * 2;
		const s = Math.sin( phase );
		const c = Math.cos( phase );
		const a = amp;

		// Sprung über das nächste Hindernis
		let lift = 0;
		let tuck = 0;
		for ( const o of obstacles ) {
			if ( o.h <= 0 ) continue;
			const d = Math.abs( x - o.at * width );
			if ( d < JUMP_W ) {
				const t = d / JUMP_W;
				lift = Math.max( lift, ( o.h + 3 ) * ( 1 - t * t ) );
				tuck = Math.max( tuck, 1 - t );
			}
		}
		const done = p > 0.995;
		const bob = lift > 0 ? 0 : Math.abs( c ) * 1.6 * a;
		const lean = ( lift > 0 ? 0.25 : 0.18 * a ) * ( done ? 0 : 1 );

		const hipX = 0;
		const hipY = -15 - bob - lift;
		const shX = hipX + Math.sin( lean ) * 10;
		const shY = hipY - Math.cos( lean ) * 10;

		seg( parts.torso, hipX, hipY, shX, shY );
		parts.head.setAttribute( 'cx', ( shX + Math.sin( lean ) * 5 ).toFixed( 2 ) );
		parts.head.setAttribute( 'cy', ( shY - 5 ).toFixed( 2 ) );

		// Beine
		const swing = 0.75 * a;
		let l1a = s * swing;
		let l2a = -s * swing;
		let l1b = l1a - ( Math.max( 0, -c ) * 1.1 * a );
		let l2b = l2a - ( Math.max( 0, c ) * 1.1 * a );
		if ( tuck > 0 ) {
			// Hürdensitz: vorderes Bein gestreckt, hinteres angezogen
			l1a = l1a * ( 1 - tuck ) + 1.25 * tuck;
			l1b = l1b * ( 1 - tuck ) + 1.45 * tuck;
			l2a = l2a * ( 1 - tuck ) - 0.9 * tuck;
			l2b = l2b * ( 1 - tuck ) - 2.2 * tuck;
		}
		limb( parts.thigh1, parts.shin1, hipX, hipY, l1a, l1b, 7.5, 7.5 );
		limb( parts.thigh2, parts.shin2, hipX, hipY, l2a, l2b, 7.5, 7.5 );

		// Arme
		let r1a = -s * 0.8 * a;
		let r2a = s * 0.8 * a;
		let r1b = r1a + 1.3 * a;
		let r2b = r2a + 1.3 * a;
		if ( tuck > 0 ) {
			r1a = r1a * ( 1 - tuck ) + 2.2 * tuck;
			r1b = r1b * ( 1 - tuck ) + 2.6 * tuck;
			r2a = r2a * ( 1 - tuck ) - 1.0 * tuck;
			r2b = r2b * ( 1 - tuck ) - 0.6 * tuck;
		}
		if ( done ) {
			// Jubel am Ziel
			r1a = Math.PI - 0.35;
			r1b = Math.PI - 0.2;
			r2a = Math.PI + 0.35;
			r2b = Math.PI + 0.2;
		}
		limb( parts.arm1, parts.fore1, shX, shY + 1, r1a, r1b, 5.5, 5 );
		limb( parts.arm2, parts.fore2, shX, shY + 1, r2a, r2b, 5.5, 5 );
	}

	function render() {
		raf = 0;
		const p = progress();
		const target = p * width;
		const now = performance.now();

		if ( Math.abs( target - lastX ) > 0.5 ) {
			dir = target > lastX ? 1 : -1;
			lastMove = now;
		}
		lastX = target;
		x = target;

		const moving = now - lastMove < 140;
		amp += ( ( moving ? 1 : 0 ) - amp ) * ( moving ? 0.35 : 0.18 );
		if ( reduceMotion ) amp = 0;

		fill.style.transform = `scaleX(${ p })`;
		man.style.transform = `translateX(${ x }px) scaleX(${ dir })`;
		obstacles.forEach( ( o ) => o.el.classList.toggle( 'is-cleared', p >= o.at ) );
		root.classList.toggle( 'is-done', p > 0.995 );
		pose( p );

		if ( amp > 0.01 && ! reduceMotion ) raf = requestAnimationFrame( render );
	}

	function schedule() {
		if ( ! raf ) raf = requestAnimationFrame( render );
	}

	measure();
	new ResizeObserver( () => {
		measure();
		schedule();
	} ).observe( track );
	window.addEventListener( 'scroll', schedule, { passive: true } );
	render();
	root.classList.add( 'is-ready' );
} )();
