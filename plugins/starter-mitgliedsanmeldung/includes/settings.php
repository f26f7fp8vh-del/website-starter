<?php
/**
 * Einstellungen → Mitgliedsanmeldung
 */

defined( 'ABSPATH' ) || exit;

function sma_defaults() {
	return array(
		'recipient'    => get_option( 'admin_email' ),
		'groups'       => "Kinder\nJugend\nErwachsene\nSenioren\nLeistungszentrum",
		'confirmation' => 1,
		'club'         => get_option( 'blogname' ),
	);
}

function sma_settings() {
	return wp_parse_args( (array) get_option( 'sma_settings', array() ), sma_defaults() );
}

function sma_groups() {
	$lines = preg_split( '/\r\n|\r|\n/', (string) sma_settings()['groups'] );
	return array_values( array_filter( array_map( 'trim', $lines ) ) );
}

add_action( 'admin_init', function () {
	register_setting(
		'sma',
		'sma_settings',
		array(
			'type'              => 'array',
			'sanitize_callback' => function ( $input ) {
				$input = (array) $input;
				$recipients = array_filter( array_map( 'sanitize_email', array_map( 'trim', explode( ',', (string) ( $input['recipient'] ?? '' ) ) ) ) );
				return array(
					'recipient'    => implode( ', ', $recipients ),
					'groups'       => sanitize_textarea_field( $input['groups'] ?? '' ),
					'confirmation' => empty( $input['confirmation'] ) ? 0 : 1,
					'club'         => sanitize_text_field( $input['club'] ?? '' ),
				);
			},
		)
	);
} );

add_action( 'admin_menu', function () {
	add_options_page( 'Mitgliedsanmeldung', 'Mitgliedsanmeldung', 'manage_options', 'sma', 'sma_settings_page' );
} );

function sma_settings_page() {
	$s = sma_settings();
	?>
	<div class="wrap">
		<h1>Mitgliedsanmeldung</h1>
		<p>Das Formular fügst du mit dem Shortcode <code>[mitgliedsanmeldung]</code> auf einer beliebigen Seite ein. Jede Anmeldung wird als Excel-Datei an die Empfänger-Adresse geschickt und <strong>nicht</strong> auf der Website gespeichert.</p>
		<?php if ( ! class_exists( 'ZipArchive' ) ) : ?>
			<div class="notice notice-warning inline"><p>Auf diesem Server fehlt die PHP-Erweiterung „zip“. Anmeldungen werden deshalb als CSV-Datei verschickt, die sich ebenfalls in Excel öffnen lässt.</p></div>
		<?php endif; ?>
		<form method="post" action="options.php">
			<?php settings_fields( 'sma' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="sma-recipient">Empfänger-E-Mail</label></th>
					<td><input id="sma-recipient" class="regular-text" name="sma_settings[recipient]" value="<?php echo esc_attr( $s['recipient'] ); ?>">
					<p class="description">Mehrere Adressen mit Komma trennen.</p></td>
				</tr>
				<tr>
					<th scope="row"><label for="sma-club">Vereinsname</label></th>
					<td><input id="sma-club" class="regular-text" name="sma_settings[club]" value="<?php echo esc_attr( $s['club'] ); ?>"></td>
				</tr>
				<tr>
					<th scope="row"><label for="sma-groups">Angebote zur Auswahl</label></th>
					<td><textarea id="sma-groups" class="large-text" rows="6" name="sma_settings[groups]"><?php echo esc_textarea( $s['groups'] ); ?></textarea>
					<p class="description">Ein Angebot pro Zeile.</p></td>
				</tr>
				<tr>
					<th scope="row">Bestätigung</th>
					<td><label><input type="checkbox" name="sma_settings[confirmation]" value="1" <?php checked( $s['confirmation'] ); ?>> Bestätigungs-E-Mail an das neue Mitglied senden</label></td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
		<p><strong>Tipp:</strong> Damit E-Mails zuverlässig ankommen, empfiehlt sich ein SMTP-Plugin (z. B. „WP Mail SMTP“) mit dem E-Mail-Konto des Vereins.</p>
	</div>
	<?php
}
