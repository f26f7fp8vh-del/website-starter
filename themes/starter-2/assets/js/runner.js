/**
 * Starter 2 – Scroll-Läufer
 * Ein Männchen läuft mit dem Lesefortschritt über einen Parcours:
 * Hürden überspringen, an den Ringen schwingen, vom Sprungbrett mit Salto
 * über den Kasten und Jubel im Ziel. Rein dekorativ (aria-hidden).
 *
 * Hindernisse kommen aus PHP (starter_runner_markup) mit data-at (0–1),
 * data-type und data-h (Höhe in px).
 */
( function () {
	const root = document.querySelector( '.starter-runner' );
	if ( ! root ) return;

	const reduceMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	const track = root.querySelector( '.starter-runner__track' );
	const fill = root.querySelector( '.starter-runner__fill' );
	const man = root.querySelector( '.starter-runner__man' );
	const body = man.querySelector( '.starter-runner__body' );
	const P = {};
	man.querySelectorAll( '[data-part]' ).forEach( ( el ) => ( P[ el.dataset.part ] = el ) );
	const stations = [ ...root.querySelectorAll( '.starter-runner__obstacle' ) ].map( ( el ) => ( {
		el,
		type: el.dataset.type,
		at: parseFloat( el.dataset.at ),
		h: parseFloat( el.dataset.h || '10' ),
		rig: el.querySelector( '.starter-runner__rig' ),
	} ) );

	// Geometrie (px, relativ zum Boden; y nach oben negativ)
	const STRIDE = 30; // Weg pro Doppelschritt
	const HURDLE_W = 30; // halbe Sprungweite über Hürden
	const RINGS_W = 70; // halbe Breite der Ringe-Station
	const GRIP = 40; // Höhe der Ringe über dem Boden
	const VAULT_BOARD = -38; // Sprungbrett relativ zur Stationsmitte
	const VAULT_LAND = 44; // Landung relativ zur Stationsmitte
	const SALTO_H = 22; // Flughöhe beim Salto
	const STRAP = 30; // Seillänge der Ringe (Drehpunkt über dem Griff)

	let width = 0;
	let S = 1; // Maßstab (mobil kleiner); gilt für Abstände in px
	let x = 0; // geglättete Position
	let target = 0;
	let vel = 0;
	let dir = 1;
	let amp = 0;
	let last = performance.now();
	let raf = 0;

	const clamp = ( v, a, b ) => Math.min( b, Math.max( a, v ) );
	const ease = ( t ) => ( t < 0.5 ? 2 * t * t : 1 - Math.pow( -2 * t + 2, 2 ) / 2 );
	const mix = ( a, b, t ) => a + ( b - a ) * t;

	function measure() {
		width = track.clientWidth;
		S = parseFloat( getComputedStyle( man ).width ) / 40 || 1;
	}
	function progress() {
		const max = document.documentElement.scrollHeight - window.innerHeight;
		return max > 0 ? clamp( window.scrollY / max, 0, 1 ) : 0;
	}
	function seg( el, x1, y1, x2, y2 ) {
		el.setAttribute( 'x1', x1.toFixed( 2 ) );
		el.setAttribute( 'y1', y1.toFixed( 2 ) );
		el.setAttribute( 'x2', x2.toFixed( 2 ) );
		el.setAttribute( 'y2', y2.toFixed( 2 ) );
	}
	// Glied: Ursprung, Winkel oben/unten (0 = senkrecht nach unten, + = nach vorne)
	function limb( a, b, ox, oy, a1, a2, l1, l2 ) {
		const kx = ox + Math.sin( a1 ) * l1;
		const ky = oy + Math.cos( a1 ) * l1;
		seg( a, ox, oy, kx, ky );
		seg( b, kx, ky, kx + Math.sin( a2 ) * l2, ky + Math.cos( a2 ) * l2 );
	}

	/**
	 * Zeichnet eine Pose. Werte werden zwischen Laufen, Hocke, Hängen und Jubel gemischt.
	 * tuck: 0..1 Hocke (Salto), hang: 0..1 Hang an den Ringen, hurdle: 0..1 Hürdensitz, cheer: 0..1
	 */
	function drawPose( { tuck = 0, hang = 0, hurdle = 0, cheer = 0, pike = 0 } ) {
		const phase = ( x / STRIDE ) * Math.PI * 2;
		const s = Math.sin( phase );
		const c = Math.cos( phase );
		const run = amp * ( 1 - Math.max( tuck, hang, hurdle ) );

		const lean = 0.16 * run + 0.25 * hurdle + 0.15 * tuck;
		const bob = Math.abs( c ) * 1.4 * run;
		const hipX = 0;
		const hipY = -15 - bob + 4 * tuck;
		const shX = hipX + Math.sin( lean ) * 10;
		const shY = hipY - Math.cos( lean ) * 10;
		seg( P.torso, hipX, hipY, shX, shY );
		P.head.setAttribute( 'cx', ( shX + Math.sin( lean ) * 4.6 + 1.5 * tuck ).toFixed( 2 ) );
		P.head.setAttribute( 'cy', ( shY - 4.6 + 1.5 * tuck ).toFixed( 2 ) );

		// Beine
		let l1a = s * 0.75 * run;
		let l2a = -s * 0.75 * run;
		let l1b = l1a - Math.max( 0, -c ) * 1.1 * run;
		let l2b = l2a - Math.max( 0, c ) * 1.1 * run;
		// Hürdensitz
		l1a = mix( l1a, 1.25, hurdle );
		l1b = mix( l1b, 1.45, hurdle );
		l2a = mix( l2a, -0.9, hurdle );
		l2b = mix( l2b, -2.2, hurdle );
		// Hocke: Knie zur Brust
		l1a = mix( l1a, 2.1, tuck );
		l2a = mix( l2a, 1.95, tuck );
		l1b = mix( l1b, -0.2, tuck );
		l2b = mix( l2b, -0.35, tuck );
		// Hang: Beine geschlossen, leicht gehechtet
		l1a = mix( l1a, 0.12 + pike, hang );
		l2a = mix( l2a, 0.05 + pike, hang );
		l1b = mix( l1b, 0.12 + pike, hang );
		l2b = mix( l2b, 0.05 + pike, hang );
		limb( P.thigh1, P.shin1, hipX, hipY, l1a, l1b, 7.5, 7.5 );
		limb( P.thigh2, P.shin2, hipX, hipY, l2a, l2b, 7.5, 7.5 );

		// Arme
		let r1a = -s * 0.8 * run;
		let r2a = s * 0.8 * run;
		let r1b = r1a + 1.3 * run;
		let r2b = r2a + 1.3 * run;
		r1a = mix( r1a, 2.2, hurdle );
		r1b = mix( r1b, 2.6, hurdle );
		r2a = mix( r2a, -1.0, hurdle );
		r2b = mix( r2b, -0.6, hurdle );
		// Hocke: Hände an die Schienbeine
		r1a = mix( r1a, 1.2, tuck );
		r1b = mix( r1b, 2.4, tuck );
		r2a = mix( r2a, 1.0, tuck );
		r2b = mix( r2b, 2.2, tuck );
		// Hang und Jubel: Arme gestreckt nach oben
		const up = Math.max( hang, cheer );
		r1a = mix( r1a, Math.PI - 0.08 - 0.3 * cheer, up );
		r1b = mix( r1b, Math.PI - 0.08 - 0.2 * cheer, up );
		r2a = mix( r2a, Math.PI + 0.08 + 0.3 * cheer, up );
		r2b = mix( r2b, Math.PI + 0.08 + 0.2 * cheer, up );
		limb( P.arm1, P.fore1, shX, shY + 1, r1a, r1b, 5.5, 5 );
		limb( P.arm2, P.fore2, shX, shY + 1, r2a, r2b, 5.5, 5 );

		return { hx: shX, hy: shY + 1 - 10.5, cx: hipX + 1, cy: hipY - 3 };
	}

	function frame( now ) {
		raf = 0;
		const dt = Math.min( 64, now - last );
		last = now;

		// Weich hinterherlaufen (kritisch gedämpft)
		const k = 1 - Math.exp( -dt / 110 );
		const prevX = x;
		x += ( target - x ) * k;
		if ( Math.abs( target - x ) < 0.15 ) x = target;
		vel = ( x - prevX ) / Math.max( dt, 1 );
		if ( Math.abs( vel ) > 0.01 ) dir = vel > 0 ? 1 : -1;
		const moving = Math.abs( vel ) > 0.015;
		amp += ( ( moving ? 1 : 0 ) - amp ) * ( 1 - Math.exp( -dt / ( moving ? 70 : 160 ) ) );
		if ( reduceMotion ) amp = 0;

		const p = width ? x / width : 0;
		fill.style.transform = `scaleX(${ p.toFixed( 4 ) })`;

		let pose = {};
		let lift = 0;
		let rot = 0;
		let pivot = 'center';
		let drawX = x;
		let faceDir = dir;

		for ( const st of stations ) {
			const sx = st.at * width;
			const d = x - sx;
			st.el.classList.toggle( 'is-cleared', x > sx + 4 );

			if ( st.type === 'rings' ) {
				// Auf schmalen Bildschirmen kürzer, damit sich die Stationen nicht überschneiden
				const rw = Math.min( RINGS_W * S, width * 0.09 );
				const u = ( d + rw ) / ( 2 * rw ); // 0..1 durch die Station
				const onRings = clamp( u / 0.14, 0, 1 ) * ( 1 - clamp( ( u - 0.86 ) / 0.14, 0, 1 ) );
				let ringRot = 0;
				if ( onRings > 0 ) {
					// Pendel: zwei volle Schwünge, Ausschlag steigt und fällt
					const env = Math.sin( clamp( ( u - 0.1 ) / 0.8, 0, 1 ) * Math.PI );
					const swing = -Math.sin( ( ( u - 0.1 ) / 0.8 ) * Math.PI * 4 ) * 0.9 * env; // − = Beine nach vorne
					const hang = ease( onRings );
					// Körper gleitet beim Auf- und Abspringen zur Stationsmitte und zurück
					drawX = mix( x, sx, hang );
					const ref = drawPose( { hang, pike: 0.35 * Math.max( 0, -swing ) } );
					lift = GRIP * hang + ref.hy * hang; // Hände auf Griffhöhe
					rot = ringRot = swing * hang * 57.2958;
					pivot = `${ ref.hx.toFixed( 2 ) } ${ ( ref.hy - STRAP ).toFixed( 2 ) }`;
					pose = null;
				}
				if ( st.rig ) st.rig.style.transform = `rotate(${ ( ringRot * dir ).toFixed( 2 ) }deg)`;
				if ( pose === null ) break;
				continue;
			}

			if ( st.type === 'vault' ) {
				const b = sx + VAULT_BOARD * S;
				const l = sx + VAULT_LAND * S;
				if ( x > b && x < l ) {
					const u = ( x - b ) / ( l - b );
					lift = SALTO_H * 4 * u * ( 1 - u );
					const tuck = clamp( Math.sin( u * Math.PI ) * 1.6, 0, 1 );
					// Salto vorwärts: eine volle Drehung, in der Mitte am schnellsten
					rot = ease( u ) * 360;
					const ref = drawPose( { tuck } );
					pivot = `${ ref.cx.toFixed( 2 ) } ${ ref.cy.toFixed( 2 ) }`;
					pose = null;
					break;
				}
				// Anlauf aufs Brett: leicht in die Knie gehen
				if ( x > b - 12 * S && x <= b ) pose = { tuck: 0.3 * ( 1 - ( b - x ) / ( 12 * S ) ) };
				continue;
			}

			if ( st.h > 0 && Math.abs( d ) < HURDLE_W * S ) {
				const t = Math.abs( d ) / ( HURDLE_W * S );
				lift = Math.max( lift, ( st.h + 3 ) * ( 1 - t * t ) );
				pose = { hurdle: Math.max( pose?.hurdle || 0, 1 - t ) };
			}
		}

		if ( pose !== null ) {
			pose.cheer = x >= width - 2 ? 1 : 0;
			drawPose( pose );
		}

		man.style.transform = `translate3d(${ drawX.toFixed( 2 ) }px, 0, 0) scaleX(${ faceDir })`;
		body.setAttribute( 'transform', `translate(0 ${ ( -lift ).toFixed( 2 ) }) rotate(${ rot.toFixed( 2 ) } ${ pivot === 'center' ? '0 -15' : pivot })` );
		root.classList.toggle( 'is-done', x >= width - 2 );

		if ( ! reduceMotion && ( Math.abs( target - x ) > 0.15 || amp > 0.01 ) ) {
			raf = requestAnimationFrame( frame );
		}
	}

	function schedule() {
		target = progress() * width;
		if ( reduceMotion ) x = target;
		if ( ! raf ) {
			last = performance.now();
			raf = requestAnimationFrame( frame );
		}
	}

	measure();
	target = x = progress() * width;
	new ResizeObserver( () => {
		measure();
		schedule();
	} ).observe( track );
	// Seitenhöhe ändert sich (Bilder, Schriften) → Fortschritt neu berechnen
	new ResizeObserver( schedule ).observe( document.body );
	window.addEventListener( 'scroll', schedule, { passive: true } );
	schedule();
	root.classList.add( 'is-ready' );
} )();
