<?php
/**
 * TVFH – Kind-Theme von "Starter".
 * Designsprache: Zeitungspapier, Tinte und Nudl-Rot. Moderne Editorial-Typografie
 * trifft auf Elemente der Höttinger Faschingszeitungs-Tradition.
 */

defined( 'ABSPATH' ) || exit;

define( 'TVFH_VERSION', '0.2.1' );

add_action( 'after_setup_theme', function () {
	add_editor_style( 'assets/css/tvfh.css' );

	// Scroll-Läufer mit Hindernisparcours (Position 0–1 entlang der Seite).
	add_theme_support(
		'starter-runner',
		array(
			array( 'hurdle', 0.12 ),
			array( 'rings', 0.3 ),
			array( 'vault', 0.5 ),
			array( 'buck', 0.68 ),
			array( 'hurdle', 0.84 ),
			array( 'finish', 1 ),
		)
	);
} );

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'tvfh', get_stylesheet_directory_uri() . '/assets/css/tvfh.css', array( 'starter' ), TVFH_VERSION );
} );

/**
 * Block-Stile der TVFH-Designsprache (im Editor unter "Stile").
 */
add_action( 'init', function () {
	$styles = array(
		'core/heading'   => array(
			array( 'name' => 'banner', 'label' => 'Zeitungsbalken (invertiert)' ),
			array( 'name' => 'poster', 'label' => 'Plakat (riesig)' ),
			array( 'name' => 'fraktur', 'label' => 'Zeitungskopf (Fraktur)' ),
		),
		'core/paragraph' => array(
			array( 'name' => 'statement', 'label' => 'Statement (färbt sich beim Scrollen)' ),
			array( 'name' => 'dropcap', 'label' => 'Zeitungsspalte mit Initiale' ),
		),
		'core/group'     => array(
			array( 'name' => 'ticket', 'label' => 'Ticket (gestrichelt)' ),
			array( 'name' => 'clipping', 'label' => 'Zeitungsausschnitt' ),
			array( 'name' => 'marquee', 'label' => 'Laufband' ),
		),
		'core/image'     => array(
			array( 'name' => 'clipping', 'label' => 'Zeitungsfoto' ),
		),
		'core/button'    => array(
			array( 'name' => 'paper', 'label' => 'Papier' ),
		),
	);
	foreach ( $styles as $block => $list ) {
		foreach ( $list as $style ) {
			register_block_style( $block, $style );
		}
	}
} );

/**
 * Block-Stile mit Verhalten an die Starter-Effekte koppeln.
 */
add_filter( 'render_block', function ( $html, $block ) {
	if ( empty( $block['attrs']['className'] ) ) {
		return $html;
	}
	$cls = $block['attrs']['className'];
	if ( str_contains( $cls, 'is-style-statement' ) && ! str_contains( $html, 'starter-scrub' ) ) {
		$html = preg_replace( '/class="/', 'class="starter-scrub ', $html, 1 );
	}
	if ( str_contains( $cls, 'is-style-marquee' ) && ! str_contains( $html, 'starter-marquee' ) ) {
		$html = preg_replace( '/class="/', 'class="starter-marquee ', $html, 1 );
	}
	return $html;
}, 10, 2 );

require_once __DIR__ . '/inc/setup.php';
