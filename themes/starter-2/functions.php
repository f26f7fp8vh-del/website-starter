<?php
/**
 * Starter – Basistheme.
 *
 * Stellt Grundstile, Block-Stile und die optionalen 3D-/Bewegungseffekte bereit.
 * Projekt-spezifisches (Farben, Schriften, Menü, Patterns) gehört ins Kind-Theme.
 */

defined( 'ABSPATH' ) || exit;

define( 'STARTER_VERSION', '0.2.1' );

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

/**
 * Scroll-Läufer: ein Männchen läuft über den Lesefortschritt und springt über Hindernisse.
 * Aktivieren im Kind-Theme:
 *   add_theme_support( 'starter-runner', array( array( 'hurdle', 0.2 ), array( 'box', 0.45 ), … ) );
 * Typen: hurdle (Hürde), box (Sprungkasten), buck (Bock), beam (Schwebebalken),
 * rings (Schwingen an den Ringen), vault (Sprungbrett + Salto über den Kasten), finish (Ziel).
 */
function starter_runner_obstacle_svg( $type ) {
	$s = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
	switch ( $type ) {
		case 'hurdle':
			return array( 12, '<svg width="22" height="14" viewBox="0 0 22 14" ' . $s . '><path d="M3 14V2M19 14V2"/><path d="M2 2h18v3H2z" fill="var(--starter-runner-accent)" stroke="currentColor"/><path d="M1 14h4M17 14h4"/></svg>' );
		case 'box':
			return array( 14, '<svg width="26" height="16" viewBox="0 0 26 16" ' . $s . '><path d="M5 1h16l3 15H2z" fill="var(--starter-runner-paper)"/><path d="M5 1h16" stroke-width="3"/><path d="M4 6h18M3.2 11h19.6"/></svg>' );
		case 'buck':
			return array( 13, '<svg width="22" height="15" viewBox="0 0 22 15" ' . $s . '><rect x="3" y="1" width="16" height="5" rx="2.5" fill="var(--starter-runner-paper)"/><path d="M7 6l-3 9M15 6l3 9M11 6v9"/></svg>' );
		case 'beam':
			return array( 10, '<svg width="40" height="11" viewBox="0 0 40 11" ' . $s . '><rect x="1" y="1" width="38" height="3" fill="var(--starter-runner-paper)"/><path d="M8 4l-3 7M32 4l3 7"/></svg>' );
		case 'rings':
			// Seil + Ring in Seitenansicht; Drehpunkt 70px über dem Boden (oberhalb des Balkens), Griff auf 40px.
			return array( 0, '<svg class="starter-runner__rig" width="20" height="74" viewBox="-10 -74 20 74" ' . $s . '>'
				. '<g opacity=".5"><path d="M3 -74V-47.5"/><circle cx="3" cy="-43.6" r="3.6"/></g>'
				. '<path d="M0 -74V-47.5"/><path d="M-1.6 -47.5h3.2" stroke-width="2.4"/><circle cx="0" cy="-43.6" r="3.6"/></svg>' );
		case 'vault':
			// Sprungbrett (links) und Sprungkasten (Mitte); Station ist 100px breit, Mitte = Kasten.
			return array( 0, '<svg width="100" height="17" viewBox="-50 -17 100 17" ' . $s . '>'
				. '<path d="M-46 0h17l-17-5z" fill="var(--starter-runner-accent)" stroke="currentColor"/><path d="M-44 0v-1.5M-33 0v-1"/>'
				. '<path d="M-9 -15h18l3 15h-24z" fill="var(--starter-runner-paper)"/><path d="M-9 -15h18" stroke-width="3"/><path d="M-10 -10h20M-11 -5h22"/>'
				. '<path d="M30 0h16" stroke-width="3" opacity=".35"/></svg>' );
		case 'finish':
			return array( 0, '<svg width="18" height="26" viewBox="0 0 18 26" ' . $s . '><path d="M2 26V1"/><path d="M2 2h14l-3 4 3 4H2z" fill="var(--starter-runner-accent)"/></svg>' );
	}
	return array( 0, '' );
}

function starter_runner_markup() {
	$support = get_theme_support( 'starter-runner' );
	if ( ! $support ) {
		return '';
	}
	$items = is_array( $support ) && is_array( $support[0] ?? null ) ? $support[0] : array();
	$out   = '<div class="starter-runner" aria-hidden="true"><div class="starter-runner__track"><div class="starter-runner__ground"></div><div class="starter-runner__fill"></div>';
	foreach ( $items as $item ) {
		list( $type, $at ) = $item;
		list( $h, $svg )   = starter_runner_obstacle_svg( $type );
		$out .= sprintf(
			'<span class="starter-runner__obstacle is-%1$s" data-type="%1$s" data-at="%2$s" data-h="%3$d" style="left:%4$s%%">%5$s</span>',
			esc_attr( $type ),
			esc_attr( $at ),
			$h,
			esc_attr( $at * 100 ),
			$svg // statisches SVG aus dieser Datei
		);
	}
	$line  = 'stroke="currentColor" stroke-width="2.2" stroke-linecap="round"';
	$out  .= '<svg class="starter-runner__man" width="40" height="44" viewBox="-20 -42 40 44"><g class="starter-runner__body">'
		. '<line data-part="arm2" ' . $line . ' opacity=".55"/><line data-part="fore2" ' . $line . ' opacity=".55"/>'
		. '<line data-part="thigh2" ' . $line . ' opacity=".55"/><line data-part="shin2" ' . $line . ' opacity=".55"/>'
		. '<line data-part="torso" stroke="var(--starter-runner-accent)" stroke-width="4.2" stroke-linecap="round"/>'
		. '<line data-part="thigh1" ' . $line . '/><line data-part="shin1" ' . $line . '/>'
		. '<line data-part="arm1" ' . $line . '/><line data-part="fore1" ' . $line . '/>'
		. '<circle data-part="head" r="3.6" fill="currentColor"/>'
		. '</g></svg></div></div>';
	return $out;
}

add_action( 'wp_body_open', function () {
	$markup = starter_runner_markup();
	if ( $markup ) {
		echo $markup; // phpcs:ignore WordPress.Security.EscapeOutput -- oben maskiert
		wp_enqueue_script( 'starter-runner', get_template_directory_uri() . '/assets/js/runner.js', array(), STARTER_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	}
} );

add_filter( 'body_class', function ( $classes ) {
	if ( current_theme_supports( 'starter-runner' ) ) {
		$classes[] = 'has-starter-runner';
	}
	return $classes;
} );
