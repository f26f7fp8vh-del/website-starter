/**
 * 3D-Szene "rings": zwei schwingende Turnringe an Gurten.
 * Farben kommen aus den Design-Tokens (CSS-Variablen), damit die Szene
 * automatisch zur Vereinsfarbe passt.
 */
import * as THREE from 'starter/three';

function token( el, name, fallback ) {
	const v = getComputedStyle( el ).getPropertyValue( name ).trim();
	return v || fallback;
}

export default function mount( el ) {
	const reduceMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	const colRing = new THREE.Color( token( el, '--wp--preset--color--surface', '#efe8dc' ) ).lerp( new THREE.Color( '#b98a55' ), 0.65 );
	const colStrap = new THREE.Color( token( el, '--wp--preset--color--primary', '#1d3557' ) );
	const colAccent = new THREE.Color( token( el, '--wp--preset--color--accent', '#e4572e' ) );

	const renderer = new THREE.WebGLRenderer( { antialias: true, alpha: true } );
	renderer.setPixelRatio( Math.min( window.devicePixelRatio || 1, 2 ) );
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	el.appendChild( renderer.domElement );
	renderer.domElement.setAttribute( 'aria-hidden', 'true' );

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera( 32, 1, 0.1, 100 );
	camera.position.set( 0, -0.3, 9.5 );
	camera.lookAt( 0, -0.5, 0 );

	scene.add( new THREE.HemisphereLight( 0xffffff, 0xe8dccb, 1.4 ) );
	const sun = new THREE.DirectionalLight( 0xffffff, 2.2 );
	sun.position.set( 2, 5, 8 );
	scene.add( sun );
	const rim = new THREE.DirectionalLight( colAccent, 1.2 );
	rim.position.set( -5, -1, -4 );
	scene.add( rim );

	const ringMat = new THREE.MeshStandardMaterial( { color: colRing, roughness: 0.38, metalness: 0.05 } );
	const strapMat = new THREE.MeshStandardMaterial( { color: colStrap, roughness: 0.8 } );
	const buckleMat = new THREE.MeshStandardMaterial( { color: 0xd8d8d8, roughness: 0.25, metalness: 0.9 } );

	const rig = new THREE.Group();
	scene.add( rig );

	const TOP = 4.2;
	const STRAP = 4.4;

	function makeRing( x, phase ) {
		const pivot = new THREE.Group();
		pivot.position.set( x, TOP, 0 );

		const strap = new THREE.Mesh( new THREE.BoxGeometry( 0.16, STRAP, 0.03 ), strapMat );
		strap.position.y = -STRAP / 2;
		pivot.add( strap );

		const buckle = new THREE.Mesh( new THREE.BoxGeometry( 0.26, 0.22, 0.08 ), buckleMat );
		buckle.position.y = -STRAP * 0.62;
		pivot.add( buckle );

		const ring = new THREE.Mesh( new THREE.TorusGeometry( 0.78, 0.085, 48, 160 ), ringMat );
		ring.position.y = -STRAP - 0.7;
		pivot.add( ring );

		rig.add( pivot );
		return { pivot, ring, phase };
	}

	const rings = [ makeRing( -1.15, 0 ), makeRing( 1.15, 0.9 ) ];

	// Ein paar schwebende Akzent-Punkte (Kreide-Staub)
	const dustGeo = new THREE.BufferGeometry();
	const N = 60;
	const pos = new Float32Array( N * 3 );
	for ( let i = 0; i < N; i++ ) {
		pos[ i * 3 ] = ( Math.random() - 0.5 ) * 7;
		pos[ i * 3 + 1 ] = ( Math.random() - 0.5 ) * 6;
		pos[ i * 3 + 2 ] = ( Math.random() - 0.5 ) * 3;
	}
	dustGeo.setAttribute( 'position', new THREE.BufferAttribute( pos, 3 ) );
	const dust = new THREE.Points( dustGeo, new THREE.PointsMaterial( { color: colAccent, size: 0.05, transparent: true, opacity: 0.55 } ) );
	scene.add( dust );

	// Zeiger beeinflusst die Drehung sanft
	const target = { x: 0, y: 0 };
	const current = { x: 0, y: 0 };
	el.addEventListener( 'pointermove', ( e ) => {
		const r = el.getBoundingClientRect();
		target.x = ( ( e.clientX - r.left ) / r.width - 0.5 ) * 0.6;
		target.y = ( ( e.clientY - r.top ) / r.height - 0.5 ) * 0.25;
	} );
	el.addEventListener( 'pointerleave', () => {
		target.x = 0;
		target.y = 0;
	} );

	function resize() {
		const w = el.clientWidth || 1;
		const h = el.clientHeight || 1;
		renderer.setSize( w, h, false );
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
	}
	new ResizeObserver( resize ).observe( el );
	resize();

	let visible = true;
	new IntersectionObserver( ( [ entry ] ) => {
		visible = entry.isIntersecting;
	} ).observe( el );

	const clock = new THREE.Clock();

	function frame() {
		const t = clock.getElapsedTime();
		rings.forEach( ( r ) => {
			r.pivot.rotation.z = Math.sin( t * 0.9 + r.phase ) * 0.07;
			r.pivot.rotation.x = Math.sin( t * 0.6 + r.phase ) * 0.05;
			r.ring.rotation.y = Math.sin( t * 0.7 + r.phase ) * 0.35;
		} );
		current.x += ( target.x - current.x ) * 0.05;
		current.y += ( target.y - current.y ) * 0.05;
		rig.rotation.y = current.x;
		rig.rotation.x = current.y;
		dust.rotation.y = t * 0.03;
		renderer.render( scene, camera );
	}

	if ( reduceMotion ) {
		frame();
		return;
	}

	renderer.setAnimationLoop( () => {
		if ( visible ) frame();
	} );
}
