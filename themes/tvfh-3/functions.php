<?php
/**
 * TVFH 3 – Kind-Theme von "Starter 2".
 * Designsprache: hell, modern, viel Bewegung. Geschichte als Akzent (Damals/Heute),
 * dezente kalligrafische Details (Pinyon Script) für Qualität.
 */

defined( 'ABSPATH' ) || exit;

define( 'TVFH_VERSION', '0.3.0' );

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

/**
 * Beispielfotos (Unsplash-Lizenz, direkt von images.unsplash.com geladen).
 * Werden später im Editor durch eigene Fotos ersetzt – einfach Bild anklicken → Ersetzen.
 */
function tvfh_img( $key, $w = 1600 ) {
	$ids = array(
		'aussen'     => '1784123543620-13711c56b210',
		'halle'      => '1632758243488-7e6f9173cfa1',
		'ringe'      => '1687349815539-047059cdc478',
		'kinder'     => '1779398422654-ea500a9649c3',
		'jugend'     => '1655842556539-db2d2099ded1',
		'erwachsene' => '1758875569994-b87ab600f647',
		'senioren'   => '1764173040188-8194f7738e49',
		'leistung'   => '1505619730259-b1288d154955',
		'damals'     => '1703229702337-2f85af066ff5',
		'heute'      => '1655842556432-ece48a4f2c1a',
		'berge'      => '1548455479-565f000e9217',
		'stadt'      => '1661553914969-1c781d515fae',
	);
	$id = $ids[ $key ] ?? $ids['halle'];
	return 'https://images.unsplash.com/photo-' . $id . '?auto=format&fit=crop&w=' . (int) $w . '&q=80';
}

/**
 * Block-Markup für eine Bildkarte (wird in Mustern verwendet).
 */
function tvfh_card( $img, $title, $text, $url ) {
	return '<!-- wp:group {"className":"tvfh-card","layout":{"type":"default"}} -->' . "\n"
		. '<div class="wp-block-group tvfh-card"><!-- wp:image {"sizeSlug":"large","linkDestination":"none"} -->' . "\n"
		. '<figure class="wp-block-image size-large"><img src="' . esc_url( tvfh_img( $img, 1000 ) ) . '" alt="' . esc_attr( $title ) . ' (Beispielfoto)"/></figure>' . "\n"
		. '<!-- /wp:image -->' . "\n\n"
		. '<!-- wp:heading {"level":3,"fontSize":"large"} -->' . "\n"
		. '<h3 class="wp-block-heading has-large-font-size"><a href="' . esc_url( $url ) . '">' . esc_html( $title ) . '</a></h3>' . "\n"
		. '<!-- /wp:heading -->' . "\n\n"
		. '<!-- wp:paragraph -->' . "\n"
		. '<p>' . esc_html( $text ) . '</p>' . "\n"
		. '<!-- /wp:paragraph --></div>' . "\n"
		. '<!-- /wp:group -->' . "\n\n";
}

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'tvfh', get_stylesheet_directory_uri() . '/assets/css/tvfh.css', array( 'starter' ), TVFH_VERSION );
	wp_enqueue_script( 'tvfh', get_stylesheet_directory_uri() . '/assets/js/tvfh.js', array(), TVFH_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
} );

/**
 * Block-Stile (im Editor unter "Stile").
 */
add_action( 'init', function () {
	$styles = array(
		'core/heading'   => array(
			array( 'name' => 'kinetic', 'label' => 'Bewegte Schrift' ),
			array( 'name' => 'poster', 'label' => 'Plakat (riesig)' ),
		),
		'core/paragraph' => array(
			array( 'name' => 'statement', 'label' => 'Statement (färbt sich beim Scrollen)' ),
			array( 'name' => 'script', 'label' => 'Kalligrafie' ),
		),
		'core/group'     => array(
			array( 'name' => 'ticket', 'label' => 'Infokarte' ),
			array( 'name' => 'soft', 'label' => 'Fläche (abgerundet)' ),
		),
		'core/image'     => array(
			array( 'name' => 'rounded', 'label' => 'Stark gerundet' ),
		),
		'core/button'    => array(
			array( 'name' => 'arrow', 'label' => 'Mit Pfeil' ),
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
	return $html;
}, 10, 2 );

/**
 * Startseite: Kopfzeile liegt über dem Intro (transparent), bis man hineingescrollt hat.
 */
add_filter( 'body_class', function ( $classes ) {
	if ( is_front_page() ) {
		$classes[] = 'tvfh-has-intro';
	}
	return $classes;
} );

require_once __DIR__ . '/inc/setup.php';
