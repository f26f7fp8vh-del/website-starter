<?php
/**
 * Einrichtung: legt beim ersten Aufruf im Admin alle Seiten samt Hauptmenü an.
 *
 * - Bestehende Seiten (gleicher Pfad) werden nie überschrieben.
 * - Inhalte werden als normale Blöcke gespeichert und sind danach frei im Editor bearbeitbar.
 * - Neu ausführen: Design → "TVFH einrichten" oder `wp tvfh setup`.
 */

defined( 'ABSPATH' ) || exit;

const TVFH_SETUP_OPTION = 'tvfh3_setup_version';
const TVFH_SETUP_VERSION = '1';

/**
 * Seitenstruktur. Reihenfolge = Reihenfolge im Menü.
 * 'menu' => false blendet eine Seite aus dem Hauptmenü aus (z. B. Footer-Seiten).
 */
function tvfh_sitemap() {
	$group = function ( $name, $img ) {
		return array( '[Gruppe]' => $name, esc_url( tvfh_img( 'kinder' ) ) => esc_url( tvfh_img( $img ) ) );
	};
	return array(
		array( 'slug' => 'start', 'title' => 'Start', 'patterns' => array( 'intro', 'kinetik', 'story', 'damals-heute', 'cta-mitglied' ), 'front' => true ),
		array(
			'slug'     => 'unser-verein',
			'title'    => 'Unser Verein',
			'patterns' => array( 'uebersicht-verein', 'cta-mitglied' ),
			'children' => array(
				array( 'slug' => 'vereinsgeschichte', 'title' => 'Vereinsgeschichte', 'patterns' => array( 'geschichte' ) ),
				array( 'slug' => 'leitbild', 'title' => 'Leitbild', 'patterns' => array( 'leitbild' ) ),
				array( 'slug' => 'unser-team', 'title' => 'Unser Team', 'patterns' => array( 'team' ) ),
				array( 'slug' => 'vereinshaus', 'title' => 'Vereinshaus', 'patterns' => array( 'text-bild' ), 'replace' => array( '[Thema]' => 'unser Vereinshaus' ) ),
			),
		),
		array(
			'slug'     => 'angebot-programm',
			'title'    => 'Angebot & Programm',
			'patterns' => array( 'angebote', 'cta-mitglied' ),
			'children' => array(
				array( 'slug' => 'kinder', 'title' => 'Kinder', 'patterns' => array( 'gruppe' ), 'replace' => $group( 'Kinder', 'kinder' ) ),
				array( 'slug' => 'jugend', 'title' => 'Jugend', 'patterns' => array( 'gruppe' ), 'replace' => $group( 'Jugend', 'jugend' ) ),
				array( 'slug' => 'erwachsene', 'title' => 'Erwachsene', 'patterns' => array( 'gruppe' ), 'replace' => $group( 'Erwachsene', 'erwachsene' ) ),
				array( 'slug' => 'senioren', 'title' => 'Senioren', 'patterns' => array( 'gruppe' ), 'replace' => $group( 'Senioren', 'senioren' ) ),
				array( 'slug' => 'leistungszentrum', 'title' => 'Leistungszentrum', 'patterns' => array( 'text-bild', 'cta-mitglied' ), 'replace' => array( '[Thema]' => 'unser Leistungszentrum', esc_url( tvfh_img( 'ringe' ) ) => esc_url( tvfh_img( 'leistung' ) ) ) ),
				array( 'slug' => 'ausfluege', 'title' => 'Ausflüge', 'patterns' => array( 'ausfluege' ) ),
				array( 'slug' => 'jahresprogramm', 'title' => 'Jahresprogramm', 'patterns' => array( 'jahresprogramm' ) ),
			),
		),
		array( 'slug' => 'kontakt', 'title' => 'Kontakt', 'patterns' => array( 'kontakt' ) ),
		array( 'slug' => 'mitglied-werden', 'title' => 'Mitglied werden', 'patterns' => array( 'mitglied-werden' ), 'menu' => false ),
		array( 'slug' => 'impressum', 'title' => 'Impressum', 'patterns' => array( 'impressum' ), 'menu' => false ),
		array( 'slug' => 'datenschutz', 'title' => 'Datenschutz', 'patterns' => array( 'datenschutz' ), 'menu' => false ),
	);
}

function tvfh_pattern_content( $slugs, $replace = array() ) {
	$registry = WP_Block_Patterns_Registry::get_instance();
	$out      = array();
	foreach ( $slugs as $slug ) {
		$pattern = $registry->get_registered( 'tvfh/' . $slug );
		if ( $pattern && ! empty( $pattern['content'] ) ) {
			$out[] = trim( $pattern['content'] );
		}
	}
	return strtr( implode( "\n\n", $out ), $replace );
}

/**
 * Legt Seiten an und gibt die Struktur mit IDs zurück.
 */
function tvfh_create_pages( $items, $parent_id = 0, $parent_path = '' ) {
	$result = array();
	$order  = 0;
	foreach ( $items as $item ) {
		$order++;
		$path     = ltrim( $parent_path . '/' . $item['slug'], '/' );
		$existing = get_page_by_path( $path, OBJECT, 'page' );
		if ( $existing ) {
			$id = $existing->ID;
			// Seiten, die seit dem Anlegen nie bearbeitet wurden, bekommen das neue Design.
			if ( $existing->post_modified_gmt === $existing->post_date_gmt ) {
				$content = tvfh_pattern_content( $item['patterns'], $item['replace'] ?? array() );
				if ( $content !== $existing->post_content ) {
					wp_update_post( array( 'ID' => $id, 'post_content' => wp_slash( $content ) ) );
					// Zeitstempel gleich halten, damit die Seite weiterhin als "unbearbeitet" gilt.
					global $wpdb;
					$wpdb->update( $wpdb->posts, array( 'post_modified' => $existing->post_date, 'post_modified_gmt' => $existing->post_date_gmt ), array( 'ID' => $id ) );
					clean_post_cache( $id );
				}
			}
		} else {
			$id = wp_insert_post(
				array(
					'post_type'    => 'page',
					'post_status'  => 'publish',
					'post_title'   => $item['title'],
					'post_name'    => $item['slug'],
					'post_parent'  => $parent_id,
					'menu_order'   => $order,
					'post_content' => wp_slash( tvfh_pattern_content( $item['patterns'], $item['replace'] ?? array() ) ),
				),
				true
			);
			if ( is_wp_error( $id ) ) {
				continue;
			}
		}
		if ( ! empty( $item['front'] ) ) {
			update_option( 'show_on_front', 'page' );
			update_option( 'page_on_front', $id );
		}
		$entry = array(
			'id'       => $id,
			'title'    => $item['title'],
			'menu'     => $item['menu'] ?? true,
			'children' => array(),
		);
		if ( ! empty( $item['children'] ) ) {
			$entry['children'] = tvfh_create_pages( $item['children'], $id, $path );
		}
		$result[] = $entry;
	}
	return $result;
}

function tvfh_nav_link_markup( $entry ) {
	$attrs = array(
		'label' => $entry['title'],
		'type'  => 'page',
		'id'    => $entry['id'],
		'url'   => get_permalink( $entry['id'] ),
		'kind'  => 'post-type',
	);
	$json  = wp_json_encode( $attrs, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
	$items = array_filter( $entry['children'], fn( $c ) => $c['menu'] );
	if ( ! $items ) {
		return '<!-- wp:navigation-link ' . $json . ' /-->';
	}
	$inner = implode( "\n", array_map( 'tvfh_nav_link_markup', $items ) );
	return '<!-- wp:navigation-submenu ' . $json . " -->\n" . $inner . "\n<!-- /wp:navigation-submenu -->";
}

function tvfh_create_navigation( $tree ) {
	$existing = get_posts( array( 'post_type' => 'wp_navigation', 'title' => 'Hauptmenü', 'post_status' => 'publish', 'numberposts' => 1 ) );
	if ( $existing ) {
		return $existing[0]->ID;
	}
	$items   = array_filter( $tree, fn( $e ) => $e['menu'] );
	$content = implode( "\n\n", array_map( 'tvfh_nav_link_markup', $items ) );
	return wp_insert_post(
		array(
			'post_type'    => 'wp_navigation',
			'post_status'  => 'publish',
			'post_title'   => 'Hauptmenü',
			'post_content' => wp_slash( $content ),
		)
	);
}

function tvfh_run_setup() {
	$tree = tvfh_create_pages( tvfh_sitemap() );
	tvfh_create_navigation( $tree );

	$name = get_option( 'blogname' );
	if ( '' === $name || in_array( $name, array( 'My WordPress Website', 'Meine WordPress-Website', 'My WordPress Blog', 'My Blog' ), true ) ) {
		update_option( 'blogname', 'Friesen Hötting TurnVerein' );
	}
	if ( 'Just another WordPress site' === get_option( 'blogdescription' ) || '' === get_option( 'blogdescription' ) ) {
		update_option( 'blogdescription', 'Turnen ist mehr.' );
	}
	if ( ! get_option( 'timezone_string' ) ) {
		update_option( 'timezone_string', 'Europe/Vienna' );
		update_option( 'date_format', 'j. F Y' );
		update_option( 'time_format', 'H:i' );
	}
	if ( ! get_option( 'permalink_structure' ) ) {
		update_option( 'permalink_structure', '/%postname%/' );
		flush_rewrite_rules( false );
	}
	update_option( TVFH_SETUP_OPTION, TVFH_SETUP_VERSION );
}

// Automatisch einmal beim ersten Admin-Aufruf nach dem Aktivieren.
add_action( 'admin_init', function () {
	if ( get_option( TVFH_SETUP_OPTION ) === TVFH_SETUP_VERSION || ! current_user_can( 'manage_options' ) || wp_doing_ajax() ) {
		return;
	}
	tvfh_run_setup();
	set_transient( 'tvfh_setup_notice', 1, 60 );
}, 20 );

add_action( 'admin_notices', function () {
	if ( get_transient( 'tvfh_setup_notice' ) ) {
		delete_transient( 'tvfh_setup_notice' );
		echo '<div class="notice notice-success is-dismissible"><p>TVFH: Seiten und Hauptmenü wurden angelegt. Du kannst alles unter <a href="' . esc_url( admin_url( 'edit.php?post_type=page' ) ) . '">Seiten</a> und im <a href="' . esc_url( admin_url( 'site-editor.php' ) ) . '">Website-Editor</a> bearbeiten.</p></div>';
	}
} );

// Manuell erneut ausführen (legt nur fehlende Seiten an).
add_action( 'admin_menu', function () {
	add_theme_page( 'TVFH einrichten', 'TVFH einrichten', 'manage_options', 'tvfh-setup', function () {
		if ( isset( $_POST['tvfh_setup'] ) && check_admin_referer( 'tvfh_setup' ) ) {
			tvfh_run_setup();
			echo '<div class="notice notice-success"><p>Fehlende Seiten wurden angelegt. Seiten, die du schon bearbeitet hast, blieben unverändert.</p></div>';
		}
		echo '<div class="wrap"><h1>TVFH einrichten</h1><p>Legt alle Seiten der Website-Struktur und das Hauptmenü an, sofern sie noch fehlen. Seiten, die du schon bearbeitet hast, werden nicht verändert.</p><form method="post">';
		wp_nonce_field( 'tvfh_setup' );
		echo '<p><button class="button button-primary" name="tvfh_setup" value="1">Fehlende Seiten anlegen</button></p></form></div>';
	} );
} );

if ( defined( 'WP_CLI' ) && WP_CLI ) {
	WP_CLI::add_command( 'tvfh setup', function () {
		tvfh_run_setup();
		WP_CLI::success( 'Seiten und Hauptmenü angelegt.' );
	} );
}
