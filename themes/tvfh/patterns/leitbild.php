<?php
/**
 * Title: Leitbild – Werte
 * Slug: tvfh/leitbild
 * Categories: starter-sections
 */
$tvfh_values = array(
	array( '01', 'Bewegung für alle', 'Turnen ist für jedes Alter und jedes Können da. Bei uns zählt Freude an der Bewegung mehr als Leistung.' ),
	array( '02', 'Gemeinschaft', 'Wir sind ein Verein, in dem man sich kennt, hilft und gemeinsam feiert.' ),
	array( '03', 'Tradition mit Zukunft', 'Wir pflegen unsere Geschichte und entwickeln unser Angebot weiter.' ),
	array( '04', 'Ehrenamt', 'Unsere Trainer:innen engagieren sich mit Herz und Fachwissen, meist ehrenamtlich.' ),
	array( '05', 'Sicherheit und Respekt', 'Kinderschutz, faire Regeln und ein respektvoller Umgang sind für uns selbstverständlich.' ),
	array( '06', 'Verwurzelt in Hötting', 'Wir sind Teil des Stadtteils und gestalten das Vereinsleben in Innsbruck mit.' ),
);
?>
<!-- wp:group {"align":"wide","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide"><!-- wp:quote {"className":"starter-reveal"} -->
<blockquote class="wp-block-quote starter-reveal"><!-- wp:paragraph -->
<p>Hier steht euer Leitsatz, zum Beispiel: Wir bringen Hötting in Bewegung, mit Freude, Respekt und Gemeinschaft.</p>
<!-- /wp:paragraph --></blockquote>
<!-- /wp:quote -->

<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|30","margin":{"top":"var:preset|spacing|50"}}},"layout":{"type":"grid","minimumColumnWidth":"17rem"}} -->
<div class="wp-block-group" style="margin-top:var(--wp--preset--spacing--50)"><?php foreach ( $tvfh_values as $tvfh_value ) : ?><!-- wp:group {"className":"is-style-ticket starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group is-style-ticket starter-reveal"><!-- wp:paragraph {"textColor":"accent","fontSize":"x-large","fontFamily":"heading"} -->
<p class="has-accent-color has-text-color has-heading-font-family has-x-large-font-size"><?php echo esc_html( $tvfh_value[0] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php echo esc_html( $tvfh_value[1] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $tvfh_value[2] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
