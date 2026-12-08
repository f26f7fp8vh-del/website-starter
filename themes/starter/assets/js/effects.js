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


		/* Laufband: Inhalt verdoppeln, damit es nahtlos läuft */
		document.querySelectorAll( '.starter-marquee' ).forEach( ( el ) => {
			if ( el.querySelector( '.starter-marquee__inner' ) ) return;
			const inner = document.createElement( 'div' );
			inner.className = 'starter-marquee__inner';
			const kids = [ ...el.children ];
			kids.forEach( ( k ) => inner.appendChild( k ) );
			kids.forEach( ( k ) => {
				const c = k.cloneNode( true );
				c.setAttribute( 'aria-hidden', 'true' );
				inner.appendChild( c );
			} );
			// bei kurzen Texten öfter wiederholen
			while ( inner.children.length < 8 ) {
				kids.forEach( ( k ) => {
					const c = k.cloneNode( true );
					c.setAttribute( 'aria-hidden', 'true' );
					inner.appendChild( c );
				} );
				kids.forEach( ( k ) => {
					const c = k.cloneNode( true );
					c.setAttribute( 'aria-hidden', 'true' );
					inner.appendChild( c );
				} );
			}
			el.appendChild( inner );
		} );

		/* Wort-für-Wort-Einfärbung */
		const scrubs = document.querySelectorAll( '.starter-scrub' );
		if ( scrubs.length && ! reduceMotion ) {
			const all = [];
			scrubs.forEach( ( el ) => {
				const walker = document.createTreeWalker( el, NodeFilter.SHOW_TEXT );
				const nodes = [];
				while ( walker.nextNode() ) nodes.push( walker.currentNode );
				const words = [];
				nodes.forEach( ( node ) => {
					const frag = document.createDocumentFragment();
					node.textContent.split( /(\s+)/ ).forEach( ( part ) => {
						if ( ! part ) return;
						if ( /^\s+$/.test( part ) ) {
							frag.appendChild( document.createTextNode( part ) );
						} else {
							const span = document.createElement( 'span' );
							span.className = 'starter-word';
							span.textContent = part;
							frag.appendChild( span );
							words.push( span );
						}
					} );
					node.parentNode.replaceChild( frag, node );
				} );
				all.push( { el, words } );
			} );
			const update = () => {
				const vh = window.innerHeight;
				all.forEach( ( { el, words } ) => {
					const r = el.getBoundingClientRect();
					const p = Math.min( 1, Math.max( 0, ( vh * 0.85 - r.top ) / ( r.height + vh * 0.35 ) ) );
					const n = words.length;
					words.forEach( ( w, i ) => {
						const local = Math.min( 1, Math.max( 0, p * n * 1.15 - i ) );
						w.style.opacity = ( 0.18 + 0.82 * local ).toFixed( 2 );
					} );
				} );
			};
			update();
			window.addEventListener( 'scroll', () => requestAnimationFrame( update ), { passive: true } );
			window.addEventListener( 'resize', update );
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
