/**
 * Starter – kleine Effekte ohne Abhängigkeiten.
 * - .starter-reveal: blendet beim Scrollen in 3D ein
 * - .is-style-tilt: 3D-Neigung zum Mauszeiger
 * - .starter-header: Schatten beim Scrollen
 */
( function () {
	document.documentElement.classList.add( 'js' );

	const reduceMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	function ready( fn ) {
		if ( document.readyState !== 'loading' ) fn();
		else document.addEventListener( 'DOMContentLoaded', fn );
	}

	ready( function () {
		/* Einblenden */
		const revealEls = document.querySelectorAll( '.starter-reveal' );
		if ( reduceMotion || ! ( 'IntersectionObserver' in window ) ) {
			revealEls.forEach( ( el ) => el.classList.add( 'is-visible' ) );
		} else {
			const io = new IntersectionObserver( ( entries ) => {
				entries.forEach( ( entry ) => {
					if ( entry.isIntersecting ) {
						entry.target.classList.add( 'is-visible' );
						io.unobserve( entry.target );
					}
				} );
			}, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 } );
			revealEls.forEach( ( el ) => io.observe( el ) );
		}

		/* 3D-Neigung */
		const finePointer = window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches;
		if ( ! reduceMotion && finePointer ) {
			document.querySelectorAll( '.is-style-tilt' ).forEach( ( card ) => {
				let frame = 0;
				card.addEventListener( 'pointermove', ( e ) => {
					cancelAnimationFrame( frame );
					frame = requestAnimationFrame( () => {
						const r = card.getBoundingClientRect();
						const x = ( e.clientX - r.left ) / r.width;
						const y = ( e.clientY - r.top ) / r.height;
						card.style.setProperty( '--ry', ( ( x - 0.5 ) * 12 ).toFixed( 2 ) + 'deg' );
						card.style.setProperty( '--rx', ( ( 0.5 - y ) * 10 ).toFixed( 2 ) + 'deg' );
						card.style.setProperty( '--mx', ( x * 100 ).toFixed( 1 ) + '%' );
						card.style.setProperty( '--my', ( y * 100 ).toFixed( 1 ) + '%' );
						card.classList.add( 'is-tilting' );
					} );
				} );
				card.addEventListener( 'pointerleave', () => {
					cancelAnimationFrame( frame );
					card.classList.remove( 'is-tilting' );
					card.style.setProperty( '--rx', '0deg' );
					card.style.setProperty( '--ry', '0deg' );
				} );
			} );
		}

		/* Kopfzeile */
		const header = document.querySelector( '.starter-header' );
		if ( header ) {
			const onScroll = () => header.classList.toggle( 'is-scrolled', window.scrollY > 8 );
			onScroll();
			window.addEventListener( 'scroll', onScroll, { passive: true } );
		}
	} );
} )();
