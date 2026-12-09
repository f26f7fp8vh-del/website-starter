<?php
/**
 * Formular: Ausgabe, Prüfung, Versand.
 */

defined( 'ABSPATH' ) || exit;

/**
 * Felder. Reihenfolge = Reihenfolge im Formular und in der Excel-Datei.
 * Mit dem Filter "sma_fields" pro Projekt anpassbar.
 */
function sma_fields() {
	$fields = array(
		'vorname'       => array( 'label' => 'Vorname', 'type' => 'text', 'required' => true, 'autocomplete' => 'given-name', 'half' => true ),
		'nachname'      => array( 'label' => 'Nachname', 'type' => 'text', 'required' => true, 'autocomplete' => 'family-name', 'half' => true ),
		'geburtsdatum'  => array( 'label' => 'Geburtsdatum', 'type' => 'dob', 'required' => true, 'half' => true ),
		'geschlecht'    => array( 'label' => 'Geschlecht', 'type' => 'select', 'options' => array( 'weiblich', 'männlich', 'divers', 'keine Angabe' ), 'half' => true ),
		'strasse'       => array( 'label' => 'Straße und Hausnummer', 'type' => 'text', 'required' => true, 'autocomplete' => 'street-address' ),
		'plz'           => array( 'label' => 'PLZ', 'type' => 'text', 'required' => true, 'autocomplete' => 'postal-code', 'third' => true, 'pattern' => '[0-9A-Za-z \-]{3,10}' ),
		'ort'           => array( 'label' => 'Ort', 'type' => 'text', 'required' => true, 'autocomplete' => 'address-level2', 'twothirds' => true ),
		'email'         => array( 'label' => 'E-Mail', 'type' => 'email', 'required' => true, 'autocomplete' => 'email', 'half' => true ),
		'telefon'       => array( 'label' => 'Telefon', 'type' => 'tel', 'required' => true, 'autocomplete' => 'tel', 'half' => true ),
		'angebot'       => array( 'label' => 'Gewünschtes Angebot', 'type' => 'select', 'required' => true, 'options' => sma_groups() ),
		'erz_vorname'   => array( 'label' => 'Vorname', 'export' => 'Erziehungsberechtigte:r Vorname', 'heading' => 'Erziehungsberechtigte Person', 'hint' => 'Weil das Mitglied noch nicht 18 ist.', 'type' => 'text', 'minor' => true, 'half' => true ),
		'erz_nachname'  => array( 'label' => 'Nachname', 'export' => 'Erziehungsberechtigte:r Nachname', 'type' => 'text', 'minor' => true, 'half' => true ),
		'anmerkung'     => array( 'label' => 'Anmerkungen (z. B. gesundheitliche Hinweise)', 'type' => 'textarea' ),
		'foto'          => array( 'label' => 'Fotos dürfen auf Website und Social Media veröffentlicht werden', 'type' => 'radio', 'options' => array( 'ja', 'nein' ), 'required' => true ),
		'datenschutz'   => array( 'label' => 'Ich habe die Datenschutzerklärung gelesen und bin mit der Verarbeitung meiner Daten zur Mitgliederverwaltung einverstanden.', 'type' => 'checkbox', 'required' => true ),
	);
	return apply_filters( 'sma_fields', $fields );
}

add_shortcode( 'mitgliedsanmeldung', 'sma_render_form' );

add_action( 'wp_enqueue_scripts', function () {
	wp_register_style( 'sma', SMA_URL . 'assets/form.css', array(), SMA_VERSION );
	wp_register_script( 'sma', SMA_URL . 'assets/form.js', array(), SMA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
} );

/** Zustand der aktuellen Anfrage (Fehler und eingegebene Werte). */
function sma_state( $set = null ) {
	static $state = array( 'errors' => array(), 'values' => array() );
	if ( null !== $set ) {
		$state = $set;
	}
	return $state;
}

function sma_render_form() {
	wp_enqueue_style( 'sma' );
	wp_enqueue_script( 'sma' );

	if ( isset( $_GET['anmeldung'] ) && 'danke' === $_GET['anmeldung'] ) {
		return '<div class="sma-success" role="status" tabindex="-1" id="sma-anmeldung"><h3>Vielen Dank für deine Anmeldung!</h3><p>Wir haben deine Daten erhalten und melden uns in Kürze bei dir.</p></div>';
	}

	$state  = sma_state();
	$errors = $state['errors'];
	$values = $state['values'];
	$time   = time();

	ob_start();
	?>
	<form class="sma-form" id="sma-anmeldung" method="post" action="<?php echo esc_url( get_permalink() . '#sma-anmeldung' ); ?>" novalidate>
		<?php if ( $errors ) : ?>
			<div class="sma-errors" role="alert" tabindex="-1">
				<p><strong>Bitte prüfe deine Angaben:</strong></p>
				<ul><?php foreach ( $errors as $key => $msg ) : ?><li><a href="#sma-<?php echo esc_attr( $key ); ?>"><?php echo esc_html( $msg ); ?></a></li><?php endforeach; ?></ul>
			</div>
		<?php endif; ?>

		<input type="hidden" name="sma_submit" value="1">
		<input type="hidden" name="sma_t" value="<?php echo esc_attr( $time . '.' . wp_hash( 'sma' . $time ) ); ?>">
		<div class="sma-hp" aria-hidden="true"><label>Website <input type="text" name="sma_website" tabindex="-1" autocomplete="off"></label></div>

		<div class="sma-grid">
		<?php
		foreach ( sma_fields() as $key => $f ) {
			$id    = 'sma-' . $key;
			$name  = 'sma[' . $key . ']';
			$value = $values[ $key ] ?? '';
			$req   = ! empty( $f['required'] );
			$class = 'sma-field';
			if ( ! empty( $f['half'] ) ) {
				$class .= ' sma-half';
			} elseif ( ! empty( $f['third'] ) ) {
				$class .= ' sma-third';
			} elseif ( ! empty( $f['twothirds'] ) ) {
				$class .= ' sma-twothirds';
			}
			if ( ! empty( $f['minor'] ) ) {
				$class .= ' sma-minor';
			}
			if ( isset( $errors[ $key ] ) ) {
				$class .= ' has-error';
			}
			$aria = isset( $errors[ $key ] ) ? ' aria-invalid="true" aria-describedby="' . esc_attr( $id ) . '-err"' : '';
			$star = $req ? ' <span class="sma-req" aria-hidden="true">*</span>' : '';

			if ( ! empty( $f['heading'] ) ) {
				echo '<div class="sma-field sma-subhead' . ( ! empty( $f['minor'] ) ? ' sma-minor' : '' ) . '"><p class="sma-subhead__title">' . esc_html( $f['heading'] ) . '</p>'
					. ( ! empty( $f['hint'] ) ? '<p class="sma-subhead__hint">' . esc_html( $f['hint'] ) . '</p>' : '' ) . '</div>';
			}
			echo '<div class="' . esc_attr( $class ) . '">';
			switch ( $f['type'] ) {
				case 'select':
					echo '<label for="' . esc_attr( $id ) . '">' . esc_html( $f['label'] ) . $star . '</label>';
					echo '<select id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '"' . ( $req ? ' required' : '' ) . $aria . '><option value="">Bitte wählen</option>';
					foreach ( $f['options'] as $opt ) {
						echo '<option' . selected( $value, $opt, false ) . '>' . esc_html( $opt ) . '</option>';
					}
					echo '</select>';
					break;
				case 'dob':
					// Drei einfache Felder statt Kalender: schneller und auf jedem Gerät gleich.
					$parts = array_pad( explode( '-', (string) $value ), 3, '' );
					list( $y, $m, $d ) = $parts;
					$months = array( 'Jänner', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember' );
					echo '<fieldset id="' . esc_attr( $id ) . '" class="sma-dob"' . $aria . '><legend>' . esc_html( $f['label'] ) . $star . '</legend><div class="sma-dob__row">';
					echo '<label class="sma-dob__day"><span>Tag</span><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" placeholder="TT" autocomplete="bday-day" name="' . esc_attr( $name ) . '[t]" value="' . esc_attr( $d === '' ? '' : (int) $d ) . '"' . ( $req ? ' required' : '' ) . '></label>';
					echo '<label class="sma-dob__month"><span>Monat</span><select autocomplete="bday-month" name="' . esc_attr( $name ) . '[m]"' . ( $req ? ' required' : '' ) . '><option value="">Monat</option>';
					foreach ( $months as $i => $mn ) {
						echo '<option value="' . ( $i + 1 ) . '"' . selected( (int) $m, $i + 1, false ) . '>' . esc_html( $mn ) . '</option>';
					}
					echo '</select></label>';
					echo '<label class="sma-dob__year"><span>Jahr</span><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="JJJJ" autocomplete="bday-year" name="' . esc_attr( $name ) . '[j]" value="' . esc_attr( $y ) . '"' . ( $req ? ' required' : '' ) . '></label>';
					echo '</div><p class="sma-dob__age" aria-live="polite"></p></fieldset>';
					break;
				case 'textarea':
					echo '<label for="' . esc_attr( $id ) . '">' . esc_html( $f['label'] ) . $star . '</label>';
					echo '<textarea id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" rows="4"' . $aria . '>' . esc_textarea( $value ) . '</textarea>';
					break;
				case 'radio':
					echo '<fieldset id="' . esc_attr( $id ) . '"' . $aria . '><legend>' . esc_html( $f['label'] ) . $star . '</legend><div class="sma-options">';
					foreach ( $f['options'] as $opt ) {
						echo '<label class="sma-inline"><input type="radio" name="' . esc_attr( $name ) . '" value="' . esc_attr( $opt ) . '"' . checked( $value, $opt, false ) . ( $req ? ' required' : '' ) . '> ' . esc_html( ucfirst( $opt ) ) . '</label>';
					}
					echo '</div></fieldset>';
					break;
				case 'checkbox':
					$label = esc_html( $f['label'] );
					if ( 'datenschutz' === $key && get_privacy_policy_url() ) {
						$label = str_replace( 'Datenschutzerklärung', '<a href="' . esc_url( get_privacy_policy_url() ) . '" target="_blank">Datenschutzerklärung</a>', $label );
					}
					echo '<label class="sma-inline sma-check"><input id="' . esc_attr( $id ) . '" type="checkbox" name="' . esc_attr( $name ) . '" value="ja"' . checked( $value, 'ja', false ) . ( $req ? ' required' : '' ) . $aria . '> <span>' . $label . $star . '</span></label>';
					break;
				default:
					echo '<label for="' . esc_attr( $id ) . '">' . esc_html( $f['label'] ) . $star . '</label>';
					echo '<input id="' . esc_attr( $id ) . '" type="' . esc_attr( $f['type'] ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $value ) . '"'
						. ( $req ? ' required' : '' )
						. ( ! empty( $f['autocomplete'] ) ? ' autocomplete="' . esc_attr( $f['autocomplete'] ) . '"' : '' )
						. ( ! empty( $f['pattern'] ) ? ' pattern="' . esc_attr( $f['pattern'] ) . '"' : '' )
						. $aria . '>';
			}
			if ( isset( $errors[ $key ] ) ) {
				echo '<p class="sma-error" id="' . esc_attr( $id ) . '-err">' . esc_html( $errors[ $key ] ) . '</p>';
			}
			echo '</div>';
		}
		?>
		</div>
		<p class="sma-note"><span aria-hidden="true">*</span> Pflichtfeld</p>
		<div class="wp-block-buttons"><div class="wp-block-button"><button type="submit" class="wp-block-button__link wp-element-button">Anmeldung absenden</button></div></div>
	</form>
	<?php
	return ob_get_clean();
}

/**
 * Alter in Jahren aus Y-m-d.
 */
function sma_age( $date ) {
	$d = DateTime::createFromFormat( '!Y-m-d', $date );
	if ( ! $d ) {
		return null;
	}
	return (int) $d->diff( new DateTime( 'today' ) )->y;
}

/**
 * Tag/Monat/Jahr aus drei Feldern zu Y-m-d. Unvollständige Eingaben bleiben erhalten,
 * damit das Formular sie nach einem Fehler wieder anzeigt.
 */
function sma_dob_value( array $p ) {
	$d = preg_replace( '/\D/', '', (string) ( $p['t'] ?? '' ) );
	$m = preg_replace( '/\D/', '', (string) ( $p['m'] ?? '' ) );
	$y = preg_replace( '/\D/', '', (string) ( $p['j'] ?? '' ) );
	if ( '' === $d && '' === $m && '' === $y ) {
		return '';
	}
	if ( strlen( $y ) === 2 ) { // "15" → 2015, "85" → 1985
		$y = ( (int) $y > (int) gmdate( 'y' ) ? '19' : '20' ) . $y;
	}
	return sprintf( '%s-%s-%s', $y, '' === $m ? '' : str_pad( $m, 2, '0', STR_PAD_LEFT ), '' === $d ? '' : str_pad( $d, 2, '0', STR_PAD_LEFT ) );
}

function sma_valid_date( $date ) {
	$d = DateTime::createFromFormat( '!Y-m-d', (string) $date );
	return $d && $d->format( 'Y-m-d' ) === $date;
}

function sma_format_date( $date ) {
	$d = DateTime::createFromFormat( '!Y-m-d', (string) $date );
	return $d ? $d->format( 'd.m.Y' ) : (string) $date;
}

/**
 * Verarbeitung vor der Ausgabe der Seite (Post/Redirect/Get).
 */
add_action( 'template_redirect', function () {
	if ( 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) || empty( $_POST['sma_submit'] ) ) {
		return;
	}

	$fields = sma_fields();
	$raw    = isset( $_POST['sma'] ) && is_array( $_POST['sma'] ) ? wp_unslash( $_POST['sma'] ) : array();
	$values = array();
	$errors = array();

	// Spam-Schutz: Honeypot, Mindest-Ausfülldauer, signierter Zeitstempel, Begrenzung pro IP.
	$spam = ! empty( $_POST['sma_website'] );
	$t    = explode( '.', (string) ( $_POST['sma_t'] ?? '' ), 2 );
	if ( count( $t ) !== 2 || ! hash_equals( wp_hash( 'sma' . $t[0] ), $t[1] ) || time() - (int) $t[0] < 4 ) {
		$spam = true;
	}
	$ip_key = 'sma_rate_' . md5( (string) ( $_SERVER['REMOTE_ADDR'] ?? '' ) . wp_salt() );
	$count  = (int) get_transient( $ip_key );
	if ( $count >= 5 ) {
		$errors['_rate'] = 'Zu viele Anmeldungen in kurzer Zeit. Bitte versuche es später noch einmal.';
	}

	foreach ( $fields as $key => $f ) {
		$v = $raw[ $key ] ?? '';
		if ( 'dob' === $f['type'] ) {
			$v = sma_dob_value( is_array( $v ) ? $v : array() );
		} elseif ( is_array( $v ) ) {
			$v = '';
		}
		$v = 'textarea' === $f['type'] ? sanitize_textarea_field( $v ) : sanitize_text_field( $v );
		$values[ $key ] = mb_substr( $v, 0, 2000 );

		if ( ! empty( $f['required'] ) && '' === $values[ $key ] ) {
			$errors[ $key ] = $f['label'] . ': Bitte ausfüllen.';
			if ( 'datenschutz' === $key ) {
				$errors[ $key ] = 'Bitte bestätige die Datenschutzerklärung.';
			}
			continue;
		}
		if ( '' === $values[ $key ] ) {
			continue;
		}
		if ( 'email' === $f['type'] && ! is_email( $values[ $key ] ) ) {
			$errors[ $key ] = 'Bitte gib eine gültige E-Mail-Adresse an.';
		}
		if ( in_array( $f['type'], array( 'date', 'dob' ), true ) && ! sma_valid_date( $values[ $key ] ) ) {
			$errors[ $key ] = $f['label'] . ': Bitte ein gültiges Datum angeben.';
		}
		if ( in_array( $f['type'], array( 'select', 'radio' ), true ) && ! in_array( $values[ $key ], $f['options'], true ) ) {
			$errors[ $key ] = $f['label'] . ': Bitte eine gültige Auswahl treffen.';
		}
	}

	if ( empty( $errors['geburtsdatum'] ) && isset( $fields['geburtsdatum'] ) ) {
		$age = sma_age( $values['geburtsdatum'] );
		if ( null === $age || $age > 120 || strtotime( $values['geburtsdatum'] ) > time() ) {
			$errors['geburtsdatum'] = 'Bitte prüfe das Geburtsdatum.';
		} elseif ( $age < 18 ) {
			foreach ( $fields as $key => $f ) {
				if ( ! empty( $f['minor'] ) && '' === $values[ $key ] ) {
					$errors[ $key ] = ( $f['export'] ?? $f['label'] ) . ': Bei unter 18 Jahren bitte ausfüllen.';
				}
			}
		}
	}

	if ( $spam ) {
		// Stillschweigend "erfolgreich", damit Bots nichts lernen.
		wp_safe_redirect( add_query_arg( 'anmeldung', 'danke', get_permalink() ) . '#sma-anmeldung', 303 );
		exit;
	}

	if ( $errors ) {
		sma_state( array( 'errors' => $errors, 'values' => $values ) );
		return;
	}

	if ( ! sma_send( $values ) ) {
		sma_state( array(
			'errors' => array( '_mail' => 'Die Anmeldung konnte gerade nicht verschickt werden. Bitte versuche es später erneut oder schreib uns eine E-Mail.' ),
			'values' => $values,
		) );
		return;
	}

	set_transient( $ip_key, $count + 1, HOUR_IN_SECONDS );
	wp_safe_redirect( add_query_arg( 'anmeldung', 'danke', get_permalink() ) . '#sma-anmeldung', 303 );
	exit;
} );

/**
 * Baut die Excel-Datei und verschickt sie.
 */
function sma_send( array $values ) {
	$settings = sma_settings();
	$fields   = sma_fields();

	$header = array( 'Eingang' );
	$row    = array( wp_date( 'd.m.Y H:i' ) );
	foreach ( $fields as $key => $f ) {
		$header[] = 'datenschutz' === $key ? 'Datenschutz bestätigt' : ( 'foto' === $key ? 'Foto-Einwilligung' : ( $f['export'] ?? $f['label'] ) );
		$row[]    = in_array( $f['type'], array( 'date', 'dob' ), true ) ? sma_format_date( $values[ $key ] ) : $values[ $key ];
	}

	$base = sanitize_file_name( 'Mitgliedsanmeldung_' . remove_accents( $values['nachname'] . '_' . $values['vorname'] ) . '_' . wp_date( 'Y-m-d' ) );
	$dir  = trailingslashit( get_temp_dir() ) . 'sma-' . wp_generate_password( 12, false );
	wp_mkdir_p( $dir );

	$file = $dir . '/' . $base . '.xlsx';
	if ( ! SMA_Xlsx::write( $file, $header, array( $row ) ) ) {
		// Ersatz: CSV (Excel-kompatibel, Semikolon, UTF-8 mit BOM).
		$file = $dir . '/' . $base . '.csv';
		$fh   = fopen( $file, 'w' );
		fwrite( $fh, "\xEF\xBB\xBF" );
		fputcsv( $fh, $header, ';' );
		fputcsv( $fh, array_map( fn( $v ) => preg_match( '/^[=+\-@]/', (string) $v ) ? "'" . $v : $v, $row ), ';' );
		fclose( $fh );
	}

	$club    = $settings['club'] ?: get_option( 'blogname' );
	$name    = $values['vorname'] . ' ' . $values['nachname'];
	$lines   = array();
	foreach ( $header as $i => $label ) {
		$lines[] = $label . ': ' . $row[ $i ];
	}
	$body    = "Neue Mitgliedsanmeldung über die Website.\n\n" . implode( "\n", $lines ) . "\n\nDie Daten liegen zusätzlich als Excel-Datei im Anhang.";
	$headers = array( 'Content-Type: text/plain; charset=UTF-8', 'Reply-To: ' . $name . ' <' . $values['email'] . '>' );

	$recipients = array_filter( array_map( 'trim', explode( ',', $settings['recipient'] ) ) );
	$sent       = wp_mail( $recipients, 'Neue Mitgliedsanmeldung: ' . $name . ' (' . $values['angebot'] . ')', $body, $headers, array( $file ) );

	if ( $sent && ! empty( $settings['confirmation'] ) ) {
		wp_mail(
			$values['email'],
			'Deine Anmeldung beim ' . $club,
			"Hallo " . $values['vorname'] . ",\n\nvielen Dank für deine Anmeldung beim " . $club . " für das Angebot „" . $values['angebot'] . "“. Wir haben deine Daten erhalten und melden uns in Kürze mit allen weiteren Informationen.\n\nSportliche Grüße\n" . $club,
			array( 'Content-Type: text/plain; charset=UTF-8' )
		);
	}

	// Datei sofort wieder löschen: es bleibt nichts auf dem Server liegen.
	wp_delete_file( $file );
	@rmdir( $dir ); // phpcs:ignore WordPress.PHP.NoSilencedErrors

	do_action( 'sma_after_send', $values, $sent );
	return $sent;
}
