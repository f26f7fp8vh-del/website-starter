/**
 * Lädt 3D-Szenen erst, wenn sie sichtbar werden.
 * Markup: <div class="starter-scene" data-starter-scene="rings"></div>
 */
const SCENES = {
	rings: () => import( './scenes/rings.js' ),
};

function supportsWebGL() {
	try {
		const c = document.createElement( 'canvas' );
		return !! ( window.WebGLRenderingContext && ( c.getContext( 'webgl2' ) || c.getContext( 'webgl' ) ) );
	} catch ( e ) {
		return false;
	}
}

const els = document.querySelectorAll( '[data-starter-scene]' );

if ( els.length && supportsWebGL() ) {
	const start = async ( el ) => {
		const loader = SCENES[ el.dataset.starterScene ];
		if ( ! loader ) return;
		try {
			const mod = await loader();
			mod.default( el );
			el.classList.add( 'is-ready' );
		} catch ( err ) {
			// Fallback-Grafik bleibt sichtbar.
			console.warn( '[starter] 3D-Szene konnte nicht geladen werden', err );
		}
	};

	if ( 'IntersectionObserver' in window ) {
		const io = new IntersectionObserver( ( entries ) => {
			entries.forEach( ( entry ) => {
				if ( entry.isIntersecting ) {
					io.unobserve( entry.target );
					start( entry.target );
				}
			} );
		}, { rootMargin: '200px' } );
		els.forEach( ( el ) => io.observe( el ) );
	} else {
		els.forEach( start );
	}
}
