<?php
/**
 * Starter – Basistheme.
 *
 * Stellt Grundstile, Block-Stile und die optionalen 3D-/Bewegungseffekte bereit.
 * Projekt-spezifisches (Farben, Schriften, Menü, Patterns) gehört ins Kind-Theme.
 */

defined( 'ABSPATH' ) || exit;

define( 'STARTER_VERSION', '0.1.0' );

add_action( 'after_setup_theme', function () {
	add_theme_support( 'editor-styles' );
	add_editor_style( 'assets/css/starter.css' );
	load_theme_textdomain( 'starter', get_template_directory() . '/languages' );
} );

// Klasse "js" so früh wie möglich setzen, damit Einblend-Effekte nicht flackern.
add_action( 'wp_head', function () {
	echo "<script>document.documentElement.classList.add('js');</script>\n";
}, 1 );

add_action( 'wp_enqueue_scripts', function () {
	$uri = get_template_directory_uri();
	wp_enqueue_style( 'starter', $uri . '/assets/css/starter.css', array(), STARTER_VERSION );

	// Kleine Effekte (Einblenden, 3D-Neigung, Kopfzeile). Kein jQuery, keine externen Server.
	wp_enqueue_script( 'starter-effects', $uri . '/assets/js/effects.js', array(), STARTER_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
} );

/**
 * 3D-Szenen (three.js, lokal ausgeliefert) nur laden, wenn eine Seite sie wirklich nutzt.
 * Ein Element mit data-starter-scene="name" lädt assets/js/scenes/name.js.
 */
add_action( 'init', function () {
	$uri = get_template_directory_uri();
	wp_register_script_module( 'starter/three', $uri . '/assets/vendor/three/three.module.min.js', array(), '0.181.2' );
	wp_register_script_module(
		'starter/scenes',
		$uri . '/assets/js/scenes.js',
		array( array( 'id' => 'starter/three', 'import' => 'dynamic' ) ),
		STARTER_VERSION
	);
} );

add_filter( 'render_block', function ( $content ) {
	if ( str_contains( $content, 'data-starter-scene' ) ) {
		wp_enqueue_script_module( 'starter/scenes' );
	}
	return $content;
}, 10, 1 );

/**
 * Block-Stile: im Editor unter "Stile" wählbar.
 */
add_action( 'init', function () {
	$styles = array(
		'core/group'   => array(
			array( 'name' => 'card', 'label' => __( 'Karte', 'starter' ) ),
			array( 'name' => 'tilt', 'label' => __( '3D-Karte', 'starter' ) ),
		),
		'core/column'  => array(
			array( 'name' => 'tilt', 'label' => __( '3D-Karte', 'starter' ) ),
		),
		'core/image'   => array(
			array( 'name' => 'archive', 'label' => __( 'Archivfoto', 'starter' ) ),
		),
		'core/heading' => array(
			array( 'name' => 'eyebrow', 'label' => __( 'Dachzeile', 'starter' ) ),
		),
		'core/paragraph' => array(
			array( 'name' => 'eyebrow', 'label' => __( 'Dachzeile', 'starter' ) ),
			array( 'name' => 'lead', 'label' => __( 'Einleitung', 'starter' ) ),
		),
	);
	foreach ( $styles as $block => $list ) {
		foreach ( $list as $style ) {
			register_block_style( $block, $style );
		}
	}
} );

/**
 * Eigene Pattern-Kategorien.
 */
add_action( 'init', function () {
	register_block_pattern_category( 'starter-sections', array( 'label' => __( 'Starter: Abschnitte', 'starter' ) ) );
	register_block_pattern_category( 'starter-pages', array( 'label' => __( 'Starter: Ganze Seiten', 'starter' ) ) );
} );
